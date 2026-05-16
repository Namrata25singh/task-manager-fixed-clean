const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const prisma = require('../config/database');
const { auth } = require('../middleware/auth');
const validate = require('../middleware/validation');

// Get all projects for user
router.get('/', auth, async (req, res) => {
  try {
    const projects = await prisma.project.findMany({
      where: {
        OR: [
          { createdById: req.user.id },
          { teamMembers: { some: { userId: req.user.id } } }
        ]
      },
      include: {
        createdBy: { select: { id: true, name: true, email: true } },
        tasks: true,
        teamMembers: {
          include: { user: { select: { id: true, name: true, email: true } } }
        },
        _count: { select: { tasks: true } }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(projects);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get single project
router.get('/:id', auth, async (req, res) => {
  try {
    const project = await prisma.project.findUnique({
      where: { id: req.params.id },
      include: {
        createdBy: { select: { id: true, name: true, email: true } },
        tasks: {
          include: { assignee: { select: { id: true, name: true, email: true } } }
        },
        teamMembers: {
          include: { user: { select: { id: true, name: true, email: true } } }
        }
      }
    });

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    // Check access
    const hasAccess = project.createdById === req.user.id || 
                     project.teamMembers.some(m => m.userId === req.user.id);
    
    if (!hasAccess) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json(project);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Create project
router.post('/', [
  auth,
  body('name').notEmpty().withMessage('Project name is required'),
  validate
], async (req, res) => {
  try {
    const { name, description } = req.body;

    const project = await prisma.project.create({
      data: {
        name,
        description,
        createdById: req.user.id
      },
      include: {
        createdBy: { select: { id: true, name: true, email: true } }
      }
    });

    res.status(201).json(project);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Update project
router.put('/:id', [
  auth,
  body('name').optional().notEmpty().withMessage('Project name cannot be empty'),
  validate
], async (req, res) => {
  try {
    const project = await prisma.project.findUnique({
      where: { id: req.params.id }
    });

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    if (project.createdById !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const updated = await prisma.project.update({
      where: { id: req.params.id },
      data: req.body,
      include: {
        createdBy: { select: { id: true, name: true, email: true } }
      }
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete project
router.delete('/:id', auth, async (req, res) => {
  try {
    const project = await prisma.project.findUnique({
      where: { id: req.params.id }
    });

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    if (project.createdById !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Access denied' });
    }

    await prisma.project.delete({ where: { id: req.params.id } });

    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Add team member to project
router.post('/:id/members', [
  auth,
  body('userId').notEmpty().withMessage('User ID is required'),
  body('role').optional().isIn(['ADMIN', 'MEMBER']).withMessage('Invalid role'),
  validate
], async (req, res) => {
  try {
    const project = await prisma.project.findUnique({
      where: { id: req.params.id }
    });

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    if (project.createdById !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const { userId, role = 'MEMBER' } = req.body;

    const teamMember = await prisma.teamMember.create({
      data: {
        projectId: req.params.id,
        userId,
        role
      },
      include: { user: { select: { id: true, name: true, email: true } } }
    });

    res.status(201).json(teamMember);
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(400).json({ error: 'User is already a team member' });
    }
    res.status(500).json({ error: 'Server error' });
  }
});

// Remove team member from project
router.delete('/:id/members/:userId', auth, async (req, res) => {
  try {
    const project = await prisma.project.findUnique({
      where: { id: req.params.id }
    });

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    if (project.createdById !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Access denied' });
    }

    await prisma.teamMember.deleteMany({
      where: {
        projectId: req.params.id,
        userId: req.params.userId
      }
    });

    res.json({ message: 'Team member removed successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
