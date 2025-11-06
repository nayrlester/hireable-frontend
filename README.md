# Task Management Platform - Frontend

React frontend application for the Task Management Platform.

## Features

- Role-based UI (Admin, Task Creator, Task Taker)
- Task management with creation, assignment, and completion
- User authentication and authorization
- Team notification system (Admin only)
- Responsive design

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file (optional):
```env
VITE_API_URL=http://localhost:3333/api
```

3. Start development server:
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## Architecture

Follows React best practices:
- **Components**: Reusable UI components
- **Pages**: Page-level components
- **Services**: API communication layer
- **Contexts**: Global state management (Auth)
- **Hooks**: Custom React hooks
- **Utils**: Helper functions and constants

## Project Structure

```
src/
├── components/        # Reusable UI components
├── pages/             # Page-level components
├── services/          # API services
├── contexts/          # React contexts
├── hooks/             # Custom hooks
└── utils/             # Helper functions
```

## Role Permissions

### Admin
- View and manage all tasks
- View and manage all users
- Send team notifications
- Create and assign tasks

### Task Creator
- Create and assign tasks
- View tasks they created
- Update tasks they created

### Task Taker
- View tasks assigned to them
- Complete tasks assigned to them

