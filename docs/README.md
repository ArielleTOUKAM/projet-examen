# TaskGest - Collaborative Project Management Platform

## Description
A full-stack web application for managing collaborative projects and tasks within teams.

## Tech Stack
- **Frontend**: React.js, React Router, Context API
- **Backend**: Node.js, Express.js
- **Database**: MySQL

## Installation

### Prerequisites
- Node.js
- MySQL 8.0

### Backend Setup
```bash
cd server
npm install
npm run dev

### FRONTEND SETUP
cd client
npm install
npm start

### ENVIRONMENT VARIABLES
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=taskflow
JWT_SECRET=taskgest_secret_key_2024

# DATABASE SETUP
source database/schema.sql
source database/seed.sql

# TEST USERS
Email                          Password          Role
arielle@taskgest.com           password          Admin
arielletoukam6301@gmail.com    password          Admin
ellesnailedit@taskgest.com     password          Member
Jean@taskgest.com              password          Member


# API ENDPOINTS
Method                  Endpoint                    Description
POST                    /api/auth/register          Register user
POST                    /api/auth/login             Login user
GET                     /api/projects               Get all projects
POST                    /api/projects               Create project
GET                     /api/projects/:id           Get project
PUT                     /api/projects/:id           Update project
DELETE                  /api/projects/:id           Delete project
GET                     /api/projects/:id/tasks     Get tasks
POST                    /api/projects/:id/tasks     Create task
PUT                     /api/projects/:id/tasks/:id Update task
DELETE                  /api/projects/:id/tasks/:id Delete task



