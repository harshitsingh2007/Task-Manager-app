# Task Manager API

RESTful Task Management API built with Node.js and Express, featuring payload validation, priority & keyword filtering, pagination, summary statistics, and automated tests using Node's native test runner.

## Endpoints

| Method | Route | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | Service health check |
| `GET` | `/api/tasks` | List tasks (`?completed=`, `?priority=`, `?tag=`, `?q=`, `?sortBy=priority\|createdAt&order=asc\|desc`, `?page=&limit=`) |
| `GET` | `/api/tasks/stats` | Total, completed, pending, and priority counts |
| `GET` | `/api/tasks/:id` | Fetch a task by numeric ID |
| `POST` | `/api/tasks` | Create a task (`title`, `description`, optional `priority`, optional `tags`) |
| `POST` | `/api/tasks/bulk-complete` | Mark multiple tasks completed by ID array (`{ ids: number[] }`) |
| `PUT` | `/api/tasks/:id` | Update a task partially or fully |
| `PATCH` | `/api/tasks/:id/toggle` | Toggle completion status |
| `DELETE` | `/api/tasks/:id` | Delete a task |

## Scripts

```bash
npm start   # Start API server on PORT (default 3000)
npm test    # Run unit & router integration tests via node --test
```
