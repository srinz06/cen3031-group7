# Goal Sync

Developed by Task Forge, Group 07, for CEN3031

Goal Sync is a web application designed to help users organize projects, manage tasks, track progress, and stay accountable through friendships and collaboration.

## Team Members

Steven Rinzler (Scrum Master): Authentication, administration, integration, and testing  
Jaden Lanning (Developer): Project creation and management  
Jonathan Betancourt (Development Team): Tasks, editing, task status, and project progress  
Nicolas Salazar (Product Manager): Friends, friend progress, and project collaboration

## Project Description

Managing projects and personal goals can become difficult when tasks, deadlines, and progress are spread across different applications. Goal Sync gives you a centralized workspace where users can organize projects, track their progress, and connect with others for accountability. Users can create projects with goals and target dates, manage tasks, monitor completion, add friends, and collaborate on shared projects.

## Features

**User Accounts**

* User registration, login, and logout
* Authenticated sessions and secure password storage
* Regular user and administrator roles

**Project Management**

* Create, view, edit, and delete projects
* Set project descriptions, goals, and target dates
* View projects from the Home dashboard

**Task Management**

* Create and edit tasks within projects
* Set task descriptions, due dates, and priorities
* Mark tasks as complete or move them back to To do
* View project completion percentages

**Friends and Collaboration**

* Send, accept, and decline friend requests
* Search and manage friends
* View projects owned by accepted friends and their completion progress
* Add friends as project collaborators
* Allow collaborators to create and manage their own tasks

**Administration**

* View and search registered users
* Manage user roles through a protected Admin Dashboard

## Technologies Used

Frontend: React, TypeScript, Vite, Tailwind CSS

Backend: Node.js, Express, TypeScript

Database: PostgreSQL with Prisma ORM

Authentication: Express sessions and bcrypt

Version Control: Git and GitHub

## Installation and Setup

### Requirements

* Node.js and npm
* PostgreSQL 15 or newer, or access to the development database
* A valid PostgreSQL connection string

The following commands are intended for Windows PowerShell.

### 1. Clone the Repository

- `git clone https://github.com/srinz06/cen3031-group7.git`
- `cd cen3031-group7`


### 2. Configure the Database

Goal Sync uses PostgreSQL database. The project has an existing hosted PostgreSQL database containing demonstration accounts, projects, tasks, friendships, and collaborators. Here's 2 options:

**Option 1: Use the Existing Hosted Database (Recommended)**

Create the backend environment file:

- `Copy-Item backend\.env.example backend\.env`

Replace the placeholder `DATABASE_URL` in `backend/.env` with the connection string provided in the final project report that was submitted on Canvas. This allows the application to use the existing database without creating a new one.

**Option 2: Configure a New PostgreSQL Database**

As a note, a new database won't have the demo accounts or sample data. Users can register accounts through the application. To start off, make a PostgreSQL database and configure the `DATABASE_URL` in `backend/.env`:

- `DATABASE_URL="postgresql://USERNAME:PASSWORD@HOST:5432/DATABASE`

After installing the backend dependencies (Step 3), initialize the database schema:

- `cd backend`
- `npx.cmd prisma db push`
- `cd ..`

### 3. Install Dependencies

From the repo root run these commands:

- `npm.cmd ci`
- `cd backend`
- `npm.cmd ci`
- `cd ..\frontend`
- `npm.cmd ci`
- `cd ..`

### 4. Run the Application

From the repo root run these commands:

- `npm.cmd run dev`

This starts the frontend and backend development servers.

Open the app at:
http://localhost:5173

The Backend API is at this link:
http://localhost:3001


## Testing

Goal Sync includes automated backend tests covering authentication, projects, tasks, friends, collaboration, administration, and access control.

**Backend Tests**

To run the backend tests you can run these commands from the repo root:

- `cd backend`
- `npx.cmd tsc --noEmit`
- `node --import tsx --test tests/*.test.mjs`

**Frontend Build**

To build the front end go to the repo root and run these commands:

- `cd frontend`
- `npm.cmd run build`


Our final branch's results:

* 133 automated backend tests passed
* 0 backend test failures
* Backend TypeScript validation passed
* Frontend production build passed

## Project Status

Goal Sync implements the planned account management, project management, task management, progress tracking, friendship, collaboration, and administration features. The application is configured for local development with a hosted PostgreSQL database. For future improvements we could include production deployment, notifications, and expanded frontend testing.