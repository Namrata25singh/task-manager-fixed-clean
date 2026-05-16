const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const prisma = require('../config/database');
const { auth } = require('../middleware/auth');
const validate = require('../middleware/validation');

// Get all tasks for user
router.get('/', auth, async (req, res) => {
  try {
    const { projectId, status } = req.query;
    
    const where = {
      OR: [
        { assignedTo: req.user.id },
        { project: { createdById: req.user.id } },
        { project: { teamMembers: { some: { userId: req.user.id } } } }
      ]
    };

    if (projectId) {
      where.projectId = projectId;
    }

    if (status) {
      where.status = status;
    }

    const tasks = await prisma.task.findMany({
      where,
      include: {
        project: { select: { id: true, name: true } },
        assignee: { select: { id: true, name: true, email: true } }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get single task
router.get('/:id', auth, async (req, res) => {
  try {
    const task = await prisma.task.findUnique({
      where: { id: req.params.id },
      include: {
        project: { select: { id: true, name: true, createdById: true } },
        assignee: { select: { id: true, name: true, email: true } }
      }
    });

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    // Check access
    const hasAccess = task.assignedTo === req.user.id || 
                     task.project.createdById === req.user.id ||
                     req.user.role === 'ADMIN';
    
    if (!hasAccess) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json(task);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Create task
router.post('/', [
  auth,
  body('title').notEmpty().withMessage('Task title is required'),
  body('projectId').notEmpty().withMessage('Project ID is required'),
  validate
], async (req, res) => {
  try {
    const { title, description, projectId, assignedTo, priority, dueDate } = req.body;

    // Check project access
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: { teamMembers: true }
    });

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    const hasAccess = project.createdById === req.user.id || 
                     project.teamMembers.some(m => m.userId === req.user.id) ||
                     req.user.role === 'ADMIN';
    
    if (!hasAccess) {
      return res.status(403).json({ error: 'Access denied to project' });
    }

    const task = await prisma.task.create({
      data: {
        title,
        description,
        projectId,
        assignedTo,
        priority: priority || 'MEDIUM',
        dueDate: dueDate ? new Date(dueDate) : null
      },
      include: {
        project: { select: { id: true, name: true } },
        assignee: { select: { id: true, name: true, email: true } }
      }
    });

    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Update task
router.put('/:id', [
  auth,
  body('title').optional().notEmpty().withMessage('Task title cannot be empty'),
  validate
], async (req, res) => {
  try {
    const task = await prisma.task.findUnique({
      where: { id: req.params.id },
      include: { project: true }
    });

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const hasAccess = task.assignedTo === req.user.id || 
                     task.project.createdById === req.user.id ||
                     req.user.role === 'ADMIN';
    
    if (!hasAccess) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const updated = await prisma.task.update({
      where: { id: req.params.id },
      data: {
        ...req.body,
        dueDate: req.body.dueDate ? new Date(req.body.dueDate) : undefined
      },
      include: {
        project: { select: { id: true, name: true } },
        assignee: { select: { id: true, name: true, email: true } }
      }
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete task
router.delete('/:id', auth, async (req, res) => {
  try {
    const task = await prisma.task.findUnique({
      where: { id: req.params.id },
      include: { project: true }
    });

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const hasAccess = task.project.createdById === req.user.id || 
                     req.user.role === 'ADMIN';
    
    if (!hasAccess) {
      return res.status(403).json({ error: 'Access denied' });
    }

    await prisma.task.delete({ where: { id: req.params.id } });

    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get dashboard stats
router.get('/stats/dashboard', auth, async (req, res) => {
  try {
    const tasks = await prisma.task.findMany({
      where: {
        OR: [
          { assignedTo: req.user.id },
          { project: { createdById: req.user.id } },
          { project: { teamMembers: { some: { userId: req.user.id } } } }
        ]
      }
    });

    const now = new Date();
    
    const stats = {
      total: tasks.length,
      todo: tasks.filter(t => t.status === 'TODO').length,
      inProgress: tasks.filter(t => t.status === 'IN_PROGRESS').length,
      review: tasks.filter(t => t.status === 'REVIEW').length,
      done: tasks.filter(t => t.status === 'DONE').length,
      overdue: tasks.filter(t => t.dueDate && new Date(t.dueDate) < now && t.status !== 'DONE').length
    };

    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
