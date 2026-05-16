# Railway Deployment Guide

This guide will help you deploy the Team Task Manager application to Railway.

## Prerequisites

- GitHub account with the repository pushed
- Railway account (free tier available)
- Railway CLI (optional, but recommended)

## Step 1: Push Code to GitHub

```bash
git init
git add .
git commit -m "Initial commit: Team Task Manager"
git branch -M main
git remote add origin <your-github-repo-url>
git push -u origin main
```

## Step 2: Deploy Backend to Railway

### 2.1 Create Railway Project

1. Go to [Railway.app](https://railway.app)
2. Click "New Project"
3. Select "Deploy from GitHub repo"
4. Choose your repository
5. Railway will detect it as a Node.js project

### 2.2 Configure Backend Service

1. Click on the newly created service
2. Go to "Settings" tab
3. Set root directory to: `backend`
4. Set start command to: `npm start`
5. Add health check path: `/api/health`

### 2.3 Add PostgreSQL Database

1. In your Railway project, click "New Service"
2. Select "Database"
3. Choose "PostgreSQL"
4. Railway will create a PostgreSQL database

### 2.4 Configure Environment Variables

Go to the backend service "Variables" tab and add:

```env
PORT=5000
DATABASE_URL=<provided-by-railway-postgres-service>
JWT_SECRET=<generate-a-secure-random-string>
NODE_ENV=production
```

To get the DATABASE_URL:
1. Click on your PostgreSQL service
2. Go to "Variables" tab
3. Copy the DATABASE_URL value
4. Paste it in your backend service variables

### 2.5 Run Database Migrations

Add a deploy script to automatically run migrations:

1. Go to backend service "Settings"
2. Add a deploy script:
```bash
npx prisma generate && npx prisma migrate deploy
```

### 2.6 Deploy

1. Click "Deploy" button
2. Wait for deployment to complete
3. Railway will provide a URL for your backend (e.g., `https://your-backend.railway.app`)

## Step 3: Deploy Frontend to Railway

### 3.1 Create Frontend Service

1. In the same Railway project, click "New Service"
2. Select "Deploy from GitHub repo"
3. Choose the same repository
4. Set root directory to: `frontend`

### 3.2 Configure Frontend Service

1. Go to "Settings" tab
2. Set build command to: `npm run build`
3. Set start command to: `npm run preview`
4. Add health check path: `/`

### 3.3 Configure Environment Variables

Add to frontend service variables:

```env
VITE_API_URL=<your-backend-railway-url>
```

Replace `<your-backend-railway-url>` with your actual backend URL from Step 2.6.

### 3.4 Update Frontend API Configuration

The frontend is already configured to use the VITE_API_URL environment variable. The proxy in `vite.config.js` is for local development only.

### 3.5 Deploy

1. Click "Deploy" button
2. Wait for deployment to complete
3. Railway will provide a URL for your frontend

## Step 4: Verify Deployment

1. Visit your frontend Railway URL
2. Try to signup a new user
3. Login with the created user
4. Create a project
5. Add tasks
6. Verify all features work

## Step 5: Custom Domain (Optional)

1. Go to "Settings" of your frontend service
2. Click "Domains"
3. Add your custom domain
4. Update DNS records as instructed by Railway

## Troubleshooting

### Backend Deployment Issues

**Issue**: Database connection failed
- **Solution**: Verify DATABASE_URL is correctly copied from PostgreSQL service
- **Solution**: Check that migrations ran successfully in deploy logs

**Issue**: Build fails
- **Solution**: Check build logs for specific errors
- **Solution**: Ensure all dependencies are in package.json

### Frontend Deployment Issues

**Issue**: API calls failing
- **Solution**: Verify VITE_API_URL is set correctly
- **Solution**: Check backend is running and accessible
- **Solution**: Ensure CORS is configured in backend

**Issue**: Build fails
- **Solution**: Check that all dependencies are installed
- **Solution**: Verify build command works locally first

### Common Issues

**Issue**: Services not communicating
- **Solution**: Both services should be in the same Railway project
- **Solution**: Use Railway's internal networking (service names)

**Issue**: Migrations not running
- **Solution**: Check deploy script is correctly configured
- **Solution**: Manually run: `npx prisma migrate deploy` in Railway console

## Railway CLI Alternative

If you prefer using CLI:

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Initialize
railway init

# Add PostgreSQL
railway add postgresql

# Set environment variables
railway variables set PORT=5000
railway variables set JWT_SECRET=your-secret
railway variables set NODE_ENV=production

# Deploy backend
cd backend
railway up

# Deploy frontend
cd ../frontend
railway up
```

## Monitoring

- View logs in Railway dashboard for each service
- Set up alerts for failures
- Monitor resource usage in Railway dashboard

## Cost

- Railway free tier includes:
  - $5/month credit
  - 512MB RAM per service
  - 1GB storage for database
- This application should run within free tier limits

## Scaling

If you need to scale:
- Upgrade to paid Railway plan
- Add more services (e.g., Redis for caching)
- Use Railway's load balancer
- Add CDN for static assets

## Backup

Railway automatically backs up PostgreSQL databases. You can:
- Export database from Railway dashboard
- Set up automated backups to external storage
- Use Railway's snapshot feature

---

**Note**: This deployment guide assumes you're using Railway's free tier. Adjustments may be needed for production deployments with higher traffic.
