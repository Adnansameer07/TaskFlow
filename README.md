# TaskFlow - MERN Task Management Application

## Project Overview

TaskFlow is a full-stack task management application built with MongoDB, Express.js, React.js, and Node.js. It allows users to create, view, edit, filter, and delete tasks from a responsive dashboard.

Many learners need a simple way to organize work by priority, status, and due date. TaskFlow addresses this problem by providing a single workspace for creating tasks, monitoring progress, reviewing upcoming deadlines, and viewing completion analytics.

## Features

- Create tasks with a title, description, priority, status, and due date
- Edit existing task information
- Delete tasks with confirmation
- Manage task status: Pending, In Progress, or Completed
- Manage task priority: Low, Medium, or High
- Add and review due dates
- Search tasks by title or description
- Filter tasks by status
- View dashboard statistics
- View scheduled tasks and overdue tasks
- View task analytics and status distribution

## Technologies Used

| Area | Technology |
| --- | --- |
| Frontend | React.js, Vite |
| Styling | CSS |
| Icons | Lucide React |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Development tooling | Nodemon, npm |

## Architecture

### Frontend

The React frontend uses Vite and is located in `frontend/`. `frontend/src/App.jsx` manages the user interface and application state. `frontend/src/services/taskService.js` performs HTTP requests with the browser Fetch API.

The frontend uses `VITE_API_URL` when configured. If it is not configured, it falls back to `http://localhost:5000/api/tasks`.

### Backend

The Express backend is located in `backend/`. `backend/server.js` loads environment variables, enables configured CORS behavior, parses JSON request bodies, mounts task routes, connects to MongoDB, and starts the server.

`backend/routes/taskRoutes.js` implements the REST API. `backend/models/Task.js` defines the Mongoose Task schema.

### Database

MongoDB stores Task documents containing:

- `title`
- `description`
- `status`
- `priority`
- `dueDate`
- `createdAt`
- `updatedAt`

### Request Flow

```text
React UI
  -> taskService.js
  -> Express route
  -> Mongoose model
  -> MongoDB Task collection
  <- JSON response
  <- React state update
```

For example, creating a task sends `POST /api/tasks` from React, Express validates and creates the Mongoose document, MongoDB stores it, and Express returns the created task for the frontend to display.

## Windows Installation and Setup

### Prerequisites

Install:

- Node.js
- npm, included with Node.js
- MongoDB Atlas or a local MongoDB instance
- Git

Confirm Node.js and npm are available in PowerShell:

```powershell
node --version
npm --version
```

### 1. Clone the project

```powershell
git clone https://github.com/Adnansameer07/TaskFlow.git
cd TaskFlow
```

### 2. Configure the backend

```powershell
cd backend
npm install
Copy-Item .env.example .env
```

Open `backend/.env` and replace the placeholders with your own values. Do not commit this file.

```env
PORT=5000
MONGO_URI=your-mongodb-atlas-or-local-connection-string
FRONTEND_URL=http://localhost:5173
```

Start the backend:

```powershell
npm run dev
```

The API will normally run at `http://localhost:5000`.

### 3. Configure the frontend

Open a second PowerShell window:

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

The Vite development server will normally run at `http://localhost:5173`.

The example frontend environment file contains:

```env
VITE_API_URL=http://localhost:5000/api/tasks
```

## Configure MongoDB Atlas

1. Create a MongoDB Atlas account and organization.
2. Create a free or paid cluster.
3. Create a database user under **Database Access**.
4. Add your IP address under **Network Access**, or temporarily allow access for testing if appropriate.
5. Open the cluster and choose **Connect** > **Drivers**.
6. Copy the connection string.
7. Replace `<username>` and `<password>` with the database credentials you created.
8. Set the result as `MONGO_URI` in `backend/.env`.

Example format:

```text
mongodb+srv://<username>:<password>@<cluster-host>/<database-name>?retryWrites=true&w=majority
```

Keep the username and password private. Never commit a real connection string.

## REST API

The base URL is:

```text
http://localhost:5000/api/tasks
```

### 1. Create a task

```http
POST /api/tasks
Content-Type: application/json
```

Example body:

```json
{
  "title": "Prepare project documentation",
  "description": "Update README and environment examples",
  "status": "Pending",
  "priority": "High",
  "dueDate": "2026-12-31"
}
```

Returns `201` on success.

### 2. Get all tasks

```http
GET /api/tasks
```

Returns `200` with `tasks` ordered by newest first.

### 3. Get one task

```http
GET /api/tasks/:id
```

Returns `200` when found or `404` when the task does not exist. Invalid task IDs return `400`.

### 4. Update a task

```http
PUT /api/tasks/:id
Content-Type: application/json
```

Supported fields:

- `title`
- `description`
- `status`
- `priority`
- `dueDate`

Unsupported fields are rejected. A supplied title must not be empty. Omitted fields remain unchanged. Mongoose validators run for update operations.

Example partial update:

```json
{
  "status": "Completed"
}
```

Returns `200` on success, `400` for invalid input, `404` when not found, or `500` for unexpected server failures.

### 5. Delete a task

```http
DELETE /api/tasks/:id
```

Returns `200` on success or `404` when the task does not exist.

## Available Scripts

### Backend

Run from `backend/`:

```powershell
npm run start
npm run dev
```

- `npm run start`: starts `server.js` with Node.js
- `npm run dev`: starts `server.js` with Nodemon

### Frontend

Run from `frontend/`:

```powershell
npm run dev
npm run build
npm run preview
npm run lint
```

- `npm run dev`: starts the Vite development server
- `npm run build`: creates a production build
- `npm run preview`: previews the production build locally
- `npm run lint`: runs ESLint

## Testing and Validation

The following areas were tested during development and assessment preparation:

- Created tasks with valid titles and optional fields
- Viewed the full task list
- Viewed an individual task by ID
- Edited complete task documents
- Performed partial updates, including status-only updates
- Verified omitted fields retain their existing values
- Deleted tasks and confirmed the task count changed
- Rejected empty titles
- Rejected unsupported PUT fields
- Tested invalid and missing task IDs
- Verified Mongoose status and priority validation
- Tested local frontend CORS through `http://localhost:5173`
- Tested requests without an `Origin` header
- Tested browser requests from unapproved origins
- Checked the Vite frontend production build with `npm run build`

The frontend should be independently exercised in a browser after configuration. The backend should be tested with a REST client or tools such as curl, PowerShell `Invoke-RestMethod`, or Postman.

## Production Build

Build the frontend from `frontend/`:

```powershell
npm run build
```

For a production frontend, set `VITE_API_URL` to the deployed backend task API before building. For example:

```env
VITE_API_URL=https://api.example.com/api/tasks
```

Set `FRONTEND_URL` to the deployed frontend origin in the backend environment, for example:

```env
FRONTEND_URL=https://taskflow.example.com
```

## Known Limitations

- Authentication and authorization are not implemented
- Tasks are not associated with individual users
- All API users can read and modify the shared task collection
- Task list responses are not paginated
- Fetching and filtering currently use the complete task collection
- No automated backend or frontend test suite is included
- Notifications and profile controls are currently display-only
- Environment-specific production infrastructure is not included
- The README should be updated with real deployment URLs before an external demo

## Screenshots

Add dashboard screenshots here:

![TaskFlow dashboard screenshot](screenshots/dashboard.png)

Add task management screenshots here:

![TaskFlow task management screenshot](screenshots/tasks.png)

Add analytics screenshots here:

![TaskFlow analytics screenshot](screenshots/analytics.png)

## Demo

- Live demo: `[Add deployed application URL here]`
- Demo video: `[Add demo video URL here]`
- Repository: `[Add repository URL here]`

## CodeZero Usage

CodeZero was used to perform and document the following activities:

1. **Architecture review:** The complete MERN structure was inspected, including React pages and components, Express routes, MongoDB connection configuration, the Task model, frontend API integration, validation, and error handling.
2. **Backend update validation improvements:** The PUT task endpoint was updated to allow only supported fields, reject unsupported fields, validate supplied titles, preserve omitted fields, and retain Mongoose `runValidators`.
3. **CORS configuration:** Restricted CORS was configured for the local Vite origin and a configurable production frontend origin, while requests without an Origin header remain usable for local API testing.
4. **Frontend API configuration:** The frontend task service was changed to use `VITE_API_URL` with the `http://localhost:5000/api/tasks` fallback.

The project owner independently tested the resulting changes in their local environment.
