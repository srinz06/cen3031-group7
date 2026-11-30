
# Goal Sync

Goal Sync is a web application that helps users organize projects, manage tasks, track progress, and stay accountable through friendships and collaboration.

Developed by Task Forge, Group 07, for CEN3031 at the University of Florida.

## Team Members

Steven Rinzler (Scrum Master): Authentication, administration, integration, and testing  
Jaden Lanning (Developer): Project creation and management  
Jonathan Betancourt (Development Team): Tasks, editing, task status, and project progress  
Nicolas Salazar (Product Manager): Friends, friend progress, and project collaboration  

## Project Description

Managing projects and personal goals can become difficult when tasks, deadlines, and progress are spread across different applications. Goal Sync provides one place for users to organize their work, monitor progress, and connect with others for accountability.

Users can create projects with goals and target dates, add tasks, track completion, and collaborate with friends. The application also supports administrator accounts for user management.

## Features

**User Accounts**
- User registration, login, and logout
- Secure password storage and authenticated sessions
- Regular user and administrator roles

**Project Management**
- Create, view, edit, and delete projects
- Set project descriptions, goals, and target dates
- View projects from the Home dashboard

**Task Management**
- Create and edit tasks within projects
- Assign due dates and priorities
- Mark tasks as complete or move them back to To do
- Track project completion percentages

**Friends and Collaboration**
- Send, accept, and decline friend requests
- Search and manage friends
- View friends' projects and progress
- Add friends as project collaborators
- Allow collaborators to manage their own tasks within shared projects

**Administration**
- View and search registered users
- Manage user roles through a protected Admin Dashboard

## Technologies Used

Frontend: React, TypeScript, Vite, Tailwind CSS

Backend: Node.js, Express, TypeScript

Database: PostgreSQL with Prisma ORM

Authentication: Express sessions and bcrypt

Version Control: Git and GitHub

## Installation and Setup

### Requirements

- Node.js and npm
- PostgreSQL 15 or newer, or access to the team's hosted database
- A valid PostgreSQL connection string

### 1. Clone the Repository

```powershell
git clone https://github.com/srinz06/cen3031-group7.git
cd cen3031-group7
```

### 2. Configure the Database

Copy the example environment file:

```powershell
Copy-Item backend\.env.example backend\.env
```

Open `backend/.env` and replace the placeholder `DATABASE_URL` with a valid PostgreSQL connection string.

The application uses a shared, hosted PostgreSQL database for development and demonstration. Database access information is provided separately for evaluation and is not included in this public repository.

For a new, empty database, the Prisma schema can be initialized using:

```powershell
cd backend
npx.cmd prisma db push
cd ..
```

Run this database initialization command only after installing the backend dependencies. It is not needed when connecting to the existing configured database. A new database will not contain the demonstration accounts or sample projects.

### 3. Install Dependencies

From the repository root:

```powershell
npm.cmd ci

cd backend
npm.cmd ci

cd ..\frontend
npm.cmd ci

cd ..
```

### 4. Run the Application

From the repository root:

```powershell
npm.cmd run dev
```

This starts both the frontend and backend.

Open http://localhost:5173 in your browser.

The backend runs at http://localhost:3001.

## Testing

Backend tests:

```powershell
cd backend
npx.cmd tsc --noEmit
node --import tsx --test tests/*.test.mjs
```

Frontend production build:

```powershell
cd frontend
npm.cmd run build
```

The final feature branch passed 133 automated backend tests with zero failures, and the frontend production build completed successfully.

## Project Status

Goal Sync implements the planned account management, project management, task management, progress tracking, friendship, collaboration, and administration features.

The application is configured for local development with a hosted PostgreSQL database. Future improvements could include production deployment, notifications, and expanded automated frontend testing.
