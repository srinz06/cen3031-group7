# Goal Sync

**CEN3031, Group 07, Team Task Forge**

Goal Sync is a web application for organizing projects, tracking tasks, and staying accountable with friends. It combines personal task management, project progress tracking, and controlled collaboration in one workspace.

## Team

| Team member : Primary responsibility |
| --- | --- |
| Steven Rinzler | Scrum Master; authentication, administration, integration, and testing |
| Jaden Lanning | Project creation and management |
| Jonathan Betancourt | Tasks, editing, task status, and project progress |
| Nicolas Salazar | Friends, friend progress, and project collaboration |

## Project Overview

People often manage their projects, tasks, and social accountability in separate tools. Goal Sync keeps related work inside projects, lets users track completion, and supports friendships and project collaboration while enforcing permissions on the server.

## Features

### Accounts and Authentication
- Register and log in to a personal account.
- Log out securely.
- Maintain authenticated sessions.
- Protect user information with password hashing.

### Project Management
- Create projects with names, descriptions, goals, and target dates.
- View and manage existing projects.
- Edit project details.
- Delete projects when authorized.

### Task Management
- Create tasks within projects.
- Set task titles, descriptions, due dates, and priorities.
- Edit existing tasks.
- Mark tasks as complete or move them back to To do.
- View upcoming tasks from the Home dashboard.

### Project Progress
- Track completed tasks within each project.
- Display the number of completed tasks and total tasks.
- Calculate and display project completion percentages.
- Include tasks created by project collaborators.

### Friends and Social Accountability
- Send, accept, and decline friend requests.
- View and search accepted friends.
- Remove friends.
- View projects owned by accepted friends and their task completion progress.
- Prevent unauthorized users from viewing friend progress.

### Project Collaboration
- Add accepted friends as project collaborators.
- Allow collaborators to access shared projects.
- Allow collaborators to create tasks and manage their own tasks.
- Restrict project management actions to authorized owners.
- Allow collaborators to leave shared projects.

### Administration
- View registered users through a protected Admin Dashboard.
- Search user accounts.
- Promote and demote user roles.
- Restrict administrative operations to authorized administrators.

Friendship and project collaboration are separate relationships. Being someone's friend does not automatically grant permission to modify their projects or tasks.

## Technology Stack

| Component | Technology |
| --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind CSS |
| Backend | Node.js, Express, TypeScript |
| Authentication | Express sessions, bcrypt |
| ORM | Prisma |
| Database | PostgreSQL |
| Testing | Node.js test runner, TypeScript, Vite |

## Requirements

Before running Goal Sync, ensure the following are available:

1. Node.js and npm compatible with the project's dependencies.
2. PostgreSQL 15 or newer, or access to an existing hosted PostgreSQL database.
3. A valid PostgreSQL connection string.

Goal Sync is currently configured for local development.

## Installation and Setup

The following instructions use Windows PowerShell.

### 1. Clone the Repository

```powershell
git clone https://github.com/srinz06/cen3031-group7.git
cd cen3031-group7
```

### 2. Configure the Database Connection

Create the backend environment file:

```powershell
Copy-Item backend\.env.example backend\.env
notepad backend\.env
```

Replace the example `DATABASE_URL` with a valid PostgreSQL connection string.

Example configuration:

```dotenv
DATABASE_URL="postgresql://USERNAME:PASSWORD@HOST:5432/DATABASE"
SESSION_SECRET="replace-with-a-long-random-secret"
```

The values above are placeholders and are not working credentials.

Do not commit the `.env` file or any real database credentials to GitHub.

### 3. Install Dependencies

From the repository root, run:

```powershell
npm.cmd ci

cd backend
npm.cmd ci

cd ..\frontend
npm.cmd ci

cd ..
```

The backend installation automatically generates the Prisma client through its `postinstall` script.

### 4. Initialize a New Database

Skip this step when using the team's existing configured database.

For a new, empty PostgreSQL database, run:

```powershell
cd backend

npx.cmd prisma db push
npx.cmd prisma generate

cd ..
```

These commands initialize the database schema but do not populate sample accounts or projects.

Do not run database schema changes against the shared development database without coordinating with the team.

### 5. Start Goal Sync

From the repository root, run:

```powershell
npm.cmd run dev
```

This command starts the backend and frontend development servers simultaneously.

Open the application at:

**http://localhost:5173**

Additional local endpoints:

| Service | Address |
| --- | --- |
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:3001 |
| Health endpoint | http://localhost:3001/api/health |

Keep the terminal running while using the application.

Press `Ctrl+C` to stop the development servers.

## Demonstration Accounts

Goal Sync uses a hosted PostgreSQL database containing sample accounts, projects, tasks, friendships, and collaborators.

The following accounts are available in the configured demonstration database:

| Account | Email |
| --- | --- |
| Regular grader | `grader@goalsync.test` |
| Administrator | `admin@goalsync.test` |
| Example collaborator | `user001@goalsync.test` |

Passwords and the hosted database connection string are provided privately to the course evaluator.

These accounts are intended for testing and demonstration purposes only.

When using a new empty database, regular user accounts can be created through the registration interface. Sample projects, friendships, and administrator accounts are not automatically generated.

## Testing

Goal Sync includes automated backend tests covering authentication, authorization, projects, tasks, friendships, collaboration, administration, and progress tracking.

### Backend Tests

From the repository root:

```powershell
cd backend

npx.cmd tsc --noEmit
node --import tsx --test tests/*.test.mjs

cd ..
```

### Frontend Build

From the repository root:

```powershell
cd frontend

npm.cmd run build

cd ..
```

### Latest Verified Results

The final friend progress feature branch was tested with the following results:

| Verification | Result |
| --- | --- |
| Backend automated tests | 133 passed |
| Failed backend tests | 0 |
| Frontend production build | Passed |
| TypeScript validation | Passed |

Run these commands on the final merged `main` branch to verify the submitted version.

## Repository Structure

```text
cen3031-group7/
    README.md
    package.json
    backend/
        server.ts
        prisma.config.ts
        src/
            prisma/
                schema.prisma
        tests/
        .env.example
    frontend/
        src/
            components/
            pages/
        package.json
```

### Backend

The backend contains the Express server, REST API endpoints, authentication and authorization logic, Prisma database integration, and automated tests.

### Frontend

The frontend contains the React application, pages, reusable components, forms, dashboards, and user interfaces for project management, tasks, friends, and administration.

## Security and Access Control

Goal Sync implements several security measures:

- Passwords are hashed using bcrypt.
- Authenticated sessions are managed by the backend.
- Protected endpoints require authentication.
- Project actions enforce ownership and collaborator permissions.
- Users can modify only tasks they are authorized to manage.
- Friend progress information is restricted to accepted friendships.
- Administrative actions require the appropriate database role.
- Sensitive database credentials are stored outside source control.

## Known Limitations and Future Improvements

Goal Sync is a working academic software project but is not configured for public production deployment.

Areas for future development include:

1. Production deployment with HTTPS and hardened session configuration.
2. Automated frontend and end-to-end testing.
3. Additional project collaboration roles and permissions.
4. Deadline reminders and notifications.
5. Expanded progress analytics and reporting.
6. A repeatable database seed process for creating demonstration data.

## Project Documentation

The complete final project report and presentation are submitted separately as part of the CEN3031 final project requirements.
