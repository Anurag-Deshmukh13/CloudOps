# CloudOps – Incident & Service Management Platform

CloudOps is a MERN-stack web application designed to help teams manage IT incidents, track service issues, assign responsibilities, and monitor incident resolution through a centralized dashboard.

The platform provides role-based access for administrators, engineers, and reporters, along with incident tracking, filtering, comments, and activity history.

## Architecture
<img width="4524" height="9376" alt="Anurag-Deshmukh13-CloudOps-diagram (1)" src="https://github.com/user-attachments/assets/33f6b946-67d4-461c-b676-f14aed02455c" />

## Features

### Authentication & Authorization
- User registration and login.
- Secure password hashing.
- JWT-based authentication.
- Role-based access control.

### Incident Management
- Create and report incidents.
- Assign incidents to engineers.
- Update incident status and priority.
- Categorize incidents.
- View incident details.

### Dashboard & Tracking
- Centralized incident dashboard.
- Search and filter incidents.
- Pagination for incident listings.
- Role-based incident visibility.

### Collaboration
- Add comments to incidents.
- Maintain incident activity history.
- Track important incident updates.

### Administration
- Admin user management.
- Role-aware access to administrative functionality.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Tokens (JWT) |
| Password Security | bcryptjs |
| Validation | Zod |
| API Communication | Axios |
| Testing | Node.js test runner |

## Project Structure

```text
CloudOps/
├── client/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── layouts/
│       ├── pages/
│       └── services/
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   └── .env.example
│
├── .gitignore
└── README.md
```

## Application Architecture

The application follows a layered architecture.

- **Client:** React-based user interface.
- **Routes:** Define backend API endpoints.
- **Controllers:** Handle HTTP requests and responses.
- **Services:** Contain reusable business logic.
- **Models:** Define MongoDB schemas and database operations.
- **Middleware:** Handle authentication, authorization, and errors.
- **Utilities:** Provide reusable validation functionality.

## Getting Started

### Prerequisites

Install the following:

- Node.js and npm
- MongoDB Atlas account or a local MongoDB instance
- Git

### 1. Clone the repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd CloudOps
```

### 2. Configure the backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server/` directory using `.env.example` as a reference.

Configure:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Use your own MongoDB connection string and a strong, private JWT secret.

### 3. Start the backend

```bash
npm run dev
```

The backend runs on:

`http://localhost:5000`

### 4. Configure the frontend

Open another terminal:

```bash
cd client
npm install
npm run dev
```

The Vite development server will display the frontend URL in the terminal, typically:

`http://localhost:5173`

## Testing & Code Quality

### Backend tests

```bash
cd server
npm test
```

### Backend linting

```bash
npm run lint
```

### Frontend linting

```bash
cd client
npm run lint
```

### Frontend production build

```bash
cd client
npm run build
```

## Security Practices

- Environment variables are used for sensitive configuration.
- `.env` files are excluded from Git.
- Passwords are hashed before database storage.
- JWT authentication protects private routes.
- Role-based middleware restricts access to authorized operations.
- Input validation is used for supported API operations.

## AI-Assisted Development Experience (Code0)

Code0 was used as a development assistant to understand the repository, review backend security, and identify validation and testing improvements. All suggested changes were reviewed and independently tested.

### Activity 1: Repository Architecture Analysis
- **Code0 contribution:** Analyzed the React frontend, Express backend, MongoDB models, API routes, authentication flow, and error handling.
- **Independent verification:** Inspected `api.js`, `authMiddleware.js`, `Incident.js`, and `Activity.js`.
- **Outcome:** Developed a clear understanding of the application architecture and frontend-backend communication.

### Activity 2: Backend Security Audit
- **Code0 contribution:** Reviewed authentication, JWT handling, password validation, role-based access control, rate limiting, and environment configuration.
- **Independent verification:** Inspected the relevant middleware, services, validators, and database models.
- **Outcome:** Identified security and configuration improvements, including missing startup environment validation and password input limitations.

### Activity 3: Validation and Test Coverage Improvements
- **Code0 contribution:** Reviewed updated validation logic and identified additional edge cases involving password byte length, whitespace-only passwords, and environment configuration.
- **Implementation:** Added environment-variable validation, password validation improvements, and regression tests.
- **Independent verification:** Ran the backend test suite.
- **Outcome:** All 55 backend tests passed successfully.

Code0 supported code understanding and review. Implementation decisions, code changes, and test results were independently checked.

## Future Improvements

- Real-time incident notifications.
- Incident analytics and reporting.
- SLA monitoring and escalation workflows.
- Audit logs and enhanced administrative reporting.
- Cloud deployment and automated CI/CD pipelines.

## Project Purpose

CloudOps was developed as a practical MERN-stack application to demonstrate full-stack development, REST API design, database integration, authentication, authorization, modular architecture, and software testing.

---

**CloudOps – Centralized Incident Management for Modern Teams.**

## Application Screenshots

### Dashboard
<img width="960" height="540" alt="dashboard" src="https://github.com/user-attachments/assets/e40a0bf3-b150-4a12-8943-c7d0f8f4140d" />

### Incident Management
<img width="960" height="540" alt="incident" src="https://github.com/user-attachments/assets/30959324-6e31-4502-b15f-ad5a67ed4184" />

### Create Incident
<img width="960" height="540" alt="create-incidents" src="https://github.com/user-attachments/assets/f7e85bc5-c8db-47c7-b7be-612c7bff2714" />

### Admin Dashboard
<img width="960" height="540" alt="admin-dashboard" src="https://github.com/user-attachments/assets/41b5ea24-b14b-402f-ba6c-cbc4bd8c3d4e" />

### User Management
<img width="960" height="540" alt="user-management" src="https://github.com/user-attachments/assets/4a0f1255-eec9-44f1-bd33-a9b011be016a" />

