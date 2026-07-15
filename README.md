# Taskie - Full-Stack Task Manager

## Current Prototype: Google GIS + Firestore Realtime Board

The root Vite app now uses Google Identity Services for sign-in and Firebase Firestore for realtime per-user tasks.

### Environment Setup

Create `.env` in the project root:

```env
VITE_GOOGLE_CLIENT_ID="your-google-oauth-client-id.apps.googleusercontent.com"
VITE_FIREBASE_API_KEY="your-firebase-api-key"
VITE_FIREBASE_AUTH_DOMAIN="your-project.firebaseapp.com"
VITE_FIREBASE_PROJECT_ID="your-project-id"
VITE_FIREBASE_STORAGE_BUCKET="your-project.appspot.com"
VITE_FIREBASE_MESSAGING_SENDER_ID="your-sender-id"
VITE_FIREBASE_APP_ID="your-firebase-app-id"
```

Google Client ID:

- Google Cloud Console > APIs & Services > Credentials.
- Open your OAuth 2.0 Web Client.
- Add this app origin under **Authorized JavaScript origins**:

```text
http://localhost:5173
```

- If Google asks for redirect URIs for your client type, add:

```text
http://localhost:5173
```

Firebase config:

- Firebase Console > Project settings > General.
- Create/select a Web app.
- Copy the SDK config values into the `VITE_FIREBASE_*` variables.

### Firestore Setup

Create a Firestore database in Firebase Console:

1. Firebase Console > Firestore Database.
2. Create database.
3. Choose a region.
4. Use test mode only for local prototypes.

The app stores tasks at:

```text
users/{googleSub}/tasks/{taskId}
```

Important security note: this prototype uses Google Identity Services client-side JWT decoding only. Firestore security rules cannot safely trust `request.auth` because Firebase Auth is not being used. For production, verify the GIS ID token server-side and access Firestore through a trusted backend or Cloud Function. This client-only GIS flow is fine for prototypes, but it is not a substitute for verified sessions.

For local prototype testing, use temporary restrictive time-limited rules or a backend proxy. Do not deploy public write rules to production.

### Run

```bash
npm install
npm run dev
```

Open:

```text
http://localhost:5173
```

A production-ready, full-stack task management application with real-time updates, OAuth authentication, and role-based access control.

## Features

### Authentication & Security
- OAuth2/OIDC authentication via Auth0 (Google/Microsoft sign-in)
- JWT-based session management with httpOnly secure cookies
- Role-based access control (Admin/Employee)
- Rate limiting and Helmet.js security headers
- Input validation with Zod schemas

### Admin Portal
- **Dashboard**: Overview of tasks, employees, and groups with analytics
- **Employees**: Manage employee accounts and invitations
- **Tasks**: Full CRUD operations with priority and status management
- **Groups**: Create and manage teams with color coding
- **Reports**: Analytics and task distribution insights
- **Settings**: Profile and application configuration

### Employee Portal
- **Dashboard**: Personal task overview and statistics
- **My Tasks**: View and track assigned tasks
- **My Group**: View group information and team tasks
- **Notifications**: Real-time updates and alerts
- **Profile**: Personal information and preferences

### Real-Time Features
- WebSocket-based live updates via Socket.io
- Instant task status changes across all connected clients
- Real-time employee and group updates
- Automatic cache invalidation with React Query

## Tech Stack

### Backend
- **Runtime**: Node.js + Express + TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: Auth0 OAuth2/OIDC + JWT
- **Real-time**: Socket.io
- **Security**: Helmet.js, express-rate-limit, CORS
- **Validation**: Zod schemas

### Frontend
- **Framework**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS + shadcn/ui components
- **State Management**: TanStack Query (React Query)
- **Routing**: React Router v7
- **Real-time**: Socket.io-client
- **Forms**: React Hook Form + Zod validation
- **Icons**: Lucide React

### Infrastructure
- **Containerization**: Docker Compose
- **Database**: PostgreSQL 16
- **Process Management**: PM2 (production)

## Project Structure

```
task-manager/
├── docker-compose.yml
├── README.md
├── backend/
│   ├── package.json
│   ├── tsconfig.json
│   ├── .env.example
│   └── src/
│       ├── index.ts                 # Express server entry
│       ├── middleware/
│       │   ├── auth.middleware.ts   # JWT auth & RBAC
│       │   └── errorHandler.ts      # Global error handler
│       ├── routes/
│       │   ├── auth.ts              # OAuth callback, refresh, logout
│       │   ├── users.ts             # Employee management
│       │   ├── tasks.ts             # Task CRUD
│       │   └── groups.ts            # Group management
│       ├── services/
│       │   └── socket.service.ts    # Socket.io setup
│       └── prisma/
│           └── schema.prisma        # Database schema
└── frontend/
    ├── package.json
    ├── tsconfig.json
    ├── vite.config.ts
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── .env.example
    └── src/
        ├── main.tsx                 # React entry
        ├── App.tsx                  # Router & providers
        ├── index.css                # Tailwind + CSS variables
        ├── types/
        │   └── index.ts             # TypeScript interfaces
        ├── services/
        │   ├── api.ts               # Axios API client
        │   └── socket.ts            # Socket.io client
        ├── contexts/
        │   ├── AuthContext.tsx       # Auth state management
        │   └── SocketContext.tsx     # Socket connection
        ├── components/
        │   ├── ui/                  # shadcn/ui components
        │   ├── layout/              # Admin/Employee layouts
        │   └── ProtectedRoute.tsx   # Route guard
        ├── pages/
        │   ├── Login.tsx
        │   ├── admin/               # Admin pages
        │   └── employee/            # Employee pages
        └── lib/
            └── utils.ts             # Utility functions
```

## Database Schema

### Core Models
- **User**: Employee accounts with OAuth integration
- **Group**: Teams with members and tasks
- **Task**: Tasks with assignees, priority, status, and completion tracking
- **GroupMember**: Many-to-many relationship between users and groups
- **TaskAssignee**: Many-to-many relationship between tasks and users
- **AuditLog**: Track admin actions for compliance

## Getting Started

### Prerequisites
- Node.js 18+ and npm
- Docker and Docker Compose
- Auth0 account (for OAuth)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd task-manager
   ```

2. **Set up environment variables**

   Backend (`backend/.env`):
   ```env
   DATABASE_URL="postgresql://taskie:taskie123@localhost:5432/taskie"
   JWT_SECRET="your-super-secret-jwt-key-change-in-production"
   JWT_ACCESS_EXPIRY="15m"
   JWT_REFRESH_EXPIRY="7d"
   AUTH0_DOMAIN="your-tenant.auth0.com"
   AUTH0_AUDIENCE="your-api-identifier"
   AUTH0_CLIENT_ID="your-auth0-client-id"
   AUTH0_CLIENT_SECRET="your-auth0-client-secret"
   PORT=5000
   NODE_ENV="development"
   FRONTEND_URL="http://localhost:5173"
   ```

   Frontend (`frontend/.env`):
   ```env
   VITE_API_URL=http://localhost:5000
   VITE_AUTH0_DOMAIN=your-tenant.auth0.com
   VITE_AUTH0_CLIENT_ID=your-auth0-client-id
   VITE_AUTH0_AUDIENCE=your-api-identifier
   VITE_APP_NAME=Taskie
   ```

3. **Start PostgreSQL with Docker**
   ```bash
   docker-compose up -d postgres
   ```

4. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   ```

5. **Set up Prisma and database**
   ```bash
   # Generate Prisma client
   npx prisma generate

   # Run migrations
   npx prisma migrate dev --name init

   # (Optional) Seed database with sample data
   npx prisma db seed
   ```

6. **Install frontend dependencies**
   ```bash
   cd ../frontend
   npm install
   ```

7. **Configure Auth0**

   Create an Auth0 application:
   - Application Type: Regular Web Application
   - Allowed Callback URLs: `http://localhost:5173`
   - Allowed Logout URLs: `http://localhost:5173`
   - Allowed Web Origins: `http://localhost:5173`

   Note down:
   - Domain (e.g., `your-tenant.auth0.com`)
   - Client ID
   - Client Secret
   - API Identifier (Audience)

8. **Run the application**

   Terminal 1 - Backend:
   ```bash
   cd backend
   npm run dev
   ```

   Terminal 2 - Frontend:
   ```bash
   cd frontend
   npm run dev
   ```

9. **Access the application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:5000
   - API Docs: http://localhost:5000/api-docs

## API Endpoints

### Authentication
- `POST /api/auth/callback` - Exchange OAuth token for JWT
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - Logout and clear cookies
- `GET /api/auth/me` - Get current user profile

### Users (Admin only)
- `GET /api/users` - List all employees
- `POST /api/users` - Invite new employee
- `PATCH /api/users/:id` - Update employee
- `DELETE /api/users/:id` - Deactivate employee

### Tasks
- `GET /api/tasks` - List tasks (scoped by role)
- `POST /api/tasks` - Create task (Admin only)
- `PATCH /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task (Admin only)

### Groups
- `GET /api/groups` - List all groups
- `POST /api/groups` - Create group (Admin only)
- `PATCH /api/groups/:id` - Update group (Admin only)
- `DELETE /api/groups/:id` - Delete group (Admin only)

## WebSocket Events

### Client → Server
- `join:group` - Join a group room
- `leave:group` - Leave a group room

### Server → Client
- `task:created` - New task created
- `task:updated` - Task updated
- `task:deleted` - Task deleted
- `task:statusChanged` - Task status changed
- `employee:added` - New employee added (Admin)
- `employee:updated` - Employee updated (Admin)
- `employee:removed` - Employee removed (Admin)
- `group:updated` - Group updated
- `group:deleted` - Group deleted

## Security Features

1. **OAuth Integration**: No passwords stored; authentication via trusted OAuth providers
2. **JWT Tokens**: Short-lived access tokens (15 min) + refresh tokens (7 days)
3. **HttpOnly Cookies**: Tokens stored in secure, httpOnly cookies
4. **RBAC**: Role-based access control on all routes
5. **Rate Limiting**: Auth routes limited to 5 attempts per 15 minutes
6. **Input Validation**: All endpoints validated with Zod schemas
7. **CORS**: Locked to configured frontend origin
8. **Helmet.js**: Secure HTTP headers
9. **Audit Logging**: All admin actions logged with actor and timestamp

## Development

### Backend Scripts
```bash
npm run dev          # Start development server with hot reload
npm run build        # Build for production
npm run start        # Start production server
npm run db:generate  # Generate Prisma migrations
npm run db:push      # Push schema changes
npm run db:seed      # Seed database
npm run db:studio    # Open Prisma Studio
```

### Frontend Scripts
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run lint         # Run ESLint
npm run preview      # Preview production build
```

## Production Deployment

1. **Build the application**
   ```bash
   # Backend
   cd backend
   npm run build

   # Frontend
   cd frontend
   npm run build
   ```

2. **Run with Docker Compose**
   ```bash
   docker-compose up -d
   ```

3. **Environment Variables**
   - Set `NODE_ENV=production`
   - Use strong `JWT_SECRET` (256-bit random string)
   - Enable HTTPS and set `secure: true` for cookies
   - Configure production database URL
   - Set correct `FRONTEND_URL`

## License

MIT

## Support

For issues and questions, please open an issue on GitHub.
