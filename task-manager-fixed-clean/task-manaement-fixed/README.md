# Team Task Manager (Full-Stack)

A full-stack web application for team project and task management with role-based access control.

## 🚀 Features

- **Authentication**: User signup and login with JWT-based authentication
- **Project Management**: Create, view, update, and delete projects
- **Team Collaboration**: Add/remove team members to projects
- **Task Management**: Create tasks, assign to team members, track status
- **Dashboard**: Overview of task statistics and progress
- **Role-Based Access Control**: Admin and Member roles with different permissions
- **Task Status Tracking**: TODO, IN_PROGRESS, REVIEW, DONE
- **Priority Levels**: LOW, MEDIUM, HIGH
- **Due Date Tracking**: Visual indicators for overdue tasks

## 🛠️ Tech Stack

### Backend
- **Node.js** with Express.js
- **MongoDB Atlas** database
- **Prisma ORM** for database management
- **JWT** for authentication
- **bcryptjs** for password hashing
- **express-validator** for input validation

### Frontend
- **React** with Vite
- **React Router** for navigation
- **TailwindCSS** for styling
- **Axios** for API calls
- **Lucide React** for icons

## 📋 Prerequisites

- Node.js (v16 or higher)
- MongoDB Atlas database
- npm or yarn

## 🚀 Installation & Setup

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd task-manaement
```

### 2. Backend Setup

```bash
cd backend
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the `backend` directory:

```env
PORT=5001
DATABASE_URL="mongodb+srv://YOUR_USERNAME:YOUR_PASSWORD@cluster.mongodb.net/taskmanager?retryWrites=true&w=majority"
JWT_SECRET=your_jwt_secret_key_here
NODE_ENV=development
```

### 4. Set Up Database

```bash
# Generate Prisma client
npx prisma generate

# Push Prisma schema to MongoDB
npx prisma db push

# (Optional) Open Prisma Studio to view database
npx prisma studio
```

### 5. Start Backend Server

```bash
npm run dev
```

The backend will run on `http://localhost:5001`

### 6. Frontend Setup

Open a new terminal:

```bash
cd frontend
npm install
```

### 7. Start Frontend Development Server

```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

## 📁 Project Structure

```
task-manaement/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma          # Database schema
│   ├── src/
│   │   ├── config/
│   │   │   └── database.js        # Database connection
│   │   ├── middleware/
│   │   │   ├── auth.js            # Authentication middleware
│   │   │   └── validation.js      # Input validation
│   │   ├── routes/
│   │   │   ├── auth.js            # Authentication routes
│   │   │   ├── projects.js        # Project routes
│   │   │   ├── tasks.js           # Task routes
│   │   │   └── users.js           # User routes
│   │   └── server.js              # Express server
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Layout.jsx         # Main layout component
    │   │   └── ProtectedRoute.jsx # Route protection
    │   ├── contexts/
    │   │   └── AuthContext.jsx    # Authentication context
    │   ├── pages/
    │   │   ├── Login.jsx          # Login page
    │   │   ├── Signup.jsx         # Signup page
    │   │   ├── Dashboard.jsx      # Dashboard page
    │   │   ├── Projects.jsx        # Projects list page
    │   │   ├── ProjectDetail.jsx  # Project detail page
    │   │   └── Tasks.jsx          # Tasks page
    │   ├── App.jsx                # Main app component
    │   ├── main.jsx               # Entry point
    │   └── index.css              # Global styles
    ├── package.json
    ├── vite.config.js
    └── tailwind.config.js
```

## 🔐 API Endpoints

### Authentication
- `POST /api/auth/signup` - Register a new user
- `POST /api/auth/login` - Login user

### Projects
- `GET /api/projects` - Get all user projects
- `GET /api/projects/:id` - Get single project
- `POST /api/projects` - Create new project
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project
- `POST /api/projects/:id/members` - Add team member
- `DELETE /api/projects/:id/members/:userId` - Remove team member

### Tasks
- `GET /api/tasks` - Get all user tasks
- `GET /api/tasks/:id` - Get single task
- `POST /api/tasks` - Create new task
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task
- `GET /api/tasks/stats/dashboard` - Get dashboard statistics

### Users
- `GET /api/users/me` - Get current user
- `GET /api/users/search?query=` - Search users
- `GET /api/users` - Get all users (Admin only)
- `PUT /api/users/:id/role` - Update user role (Admin only)

## 👥 User Roles

### Admin
- Full access to all projects and tasks
- Can manage all users
- Can update user roles
- Can delete any project or task

### Member
- Can create own projects
- Can manage projects they created
- Can be added to team projects
- Can update tasks assigned to them
- Cannot delete projects they don't own

## 🎨 Task Status Flow

```
TODO → IN_PROGRESS → REVIEW → DONE
```

## 🚀 Deployment (Railway)

### Backend Deployment

1. Push your code to GitHub
2. Go to [Railway](https://railway.app)
3. Click "New Project" → "Deploy from GitHub repo"
4. Select your repository
5. Configure environment variables in Railway:
   - `DATABASE_URL` (Railway will provide PostgreSQL)
   - `JWT_SECRET` (generate a secure random string)
   - `NODE_ENV=production`
6. Set root directory to `backend`
7. Click "Deploy"

### Frontend Deployment

1. In Railway, create a new service
2. Select "Static Site" or use Vercel/Netlify
3. Configure build command: `cd frontend && npm run build`
4. Set output directory: `frontend/dist`
5. Add environment variable: `VITE_API_URL` (your backend Railway URL)
6. Deploy

### Database Setup on Railway

1. Railway will automatically create a MongoDB Atlas database
2. Copy the DATABASE_URL from Railway
3. Run migrations: In Railway console, add a deploy script:
   ```bash
   npx prisma migrate deploy
   npx prisma generate
   ```

## 📝 Usage Guide

### Creating a Project
1. Login to the application
2. Navigate to "Projects" page
3. Click "New Project"
4. Enter project name and description
5. Click "Create"

### Adding Team Members
1. Open a project
2. Click "Add Member"
3. Search for users by name or email
4. Click "Add" next to the user

### Creating Tasks
1. Open a project
2. Click "Add Task"
3. Enter task details (title, description, priority, due date)
4. Click "Create"

### Updating Task Status
1. Navigate to "Tasks" page
2. Use the status dropdown to change task status
3. Changes are saved automatically

## 🧪 Testing

### Manual Testing Checklist
- [ ] User signup works
- [ ] User login works
- [ ] JWT authentication protects routes
- [ ] Projects can be created, viewed, updated, deleted
- [ ] Team members can be added/removed
- [ ] Tasks can be created, assigned, updated, deleted
- [ ] Dashboard shows correct statistics
- [ ] Role-based access control works
- [ ] Overdue tasks are highlighted

## 🐛 Troubleshooting

### Database Connection Issues
- Ensure PostgreSQL is running
- Check DATABASE_URL in .env file
- Verify database credentials

### CORS Errors
- Check that backend CORS allows frontend origin
- Verify API proxy configuration in vite.config.js

### Authentication Issues
- Clear browser localStorage
- Check JWT_SECRET in .env
- Verify token expiration

## 📄 License

This project is created for assessment purposes.

## 👨‍💻 Author

Built for Team Task Manager Assessment

## 🎯 Demo Video

A 2-5 minute demo video showcasing the application features will be provided with the submission.

---

**Note**: This application is built as per the assessment requirements and includes all mandatory features including authentication, project management, task tracking, role-based access control, and is ready for Railway deployment.
