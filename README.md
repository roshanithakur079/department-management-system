
# Department Management System

## 1. Project Overview

The Department Management System is a backend application developed using Node.js, Express.js, and MongoDB.

It helps manage departments, department heads, and employees. The system also provides secure user registration, login, and role-based access using JWT authentication.

## 2. Features

- User Registration and Login
- JWT-based Authentication
- Secure Password Hashing using bcryptjs
- Role-Based Authorization (Admin, Faculty, Student)
- Create, Read, Update and Delete Departments
- Assign Faculty as Department Head
- Create, Read, Update and Delete Employees
- Assign Employees to Departments
- Input Validation
- Duplicate Data Prevention
- Global Error Handling
- Protected API Routes

## 3. Technologies Used

- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- JSON Web Token (JWT)
- bcryptjs
- Postman
- Git and GitHub

## 4. Project Structure

```text
department-management-system/
├── config/
│   └── db.js
├── controllers/
│   ├── authController.js
│   ├── departmentController.js
│   └── employeeController.js
├── middleware/
│   ├── authMiddleware.js
│   └── errorMiddleware.js
├── models/
│   ├── User.js
│   ├── Department.js
│   └── Employee.js
├── routes/
│   ├── authRoutes.js
│   ├── departmentRoutes.js
│   └── employeeRoutes.js
├── utils/
│   └── generateToken.js
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── server.js
└── README.md
```

## 5. User Roles

| Role | Permissions |
|---|---|
| Admin | Manage departments, employees and department heads |
| Faculty | View departments and employees |
| Student | View departments and employees |

Only Faculty users can be assigned as Department Heads.

## 6. Installation and Setup

### Step 1: Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### Step 2: Navigate to the project folder

```bash
cd department-management-system
```

### Step 3: Install dependencies

```bash
npm install
```

### Step 4: Create a .env file

Add the following environment variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_random_secret_key
```

### Step 5: Start the development server

```bash
npm run dev
```

The server will run at:

http://localhost:5000

## 7. API Endpoints

### Authentication APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/v1/auth/register | Register User |
| POST | /api/v1/auth/login | Login User |

### Department APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/v1/departments | Create Department |
| GET | /api/v1/departments | Get All Departments |
| PUT | /api/v1/departments/:id | Update Department |
| DELETE | /api/v1/departments/:id | Delete Department |
| PUT | /api/v1/departments/:id/head | Assign Department Head |

### Employee APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/v1/employees | Create Employee |
| GET | /api/v1/employees | Get All Employees |
| PUT | /api/v1/employees/:id | Update Employee |
| DELETE | /api/v1/employees/:id | Delete Employee |

Protected routes require a valid JWT Bearer Token.

## 8. Database Models

### User
- Name
- Email
- Password
- Role

### Department
- Name
- Description
- Department Head
- Created By

### Employee
- Name
- Email
- Phone
- Designation
- Department
- Created By

## 9. Security

- Passwords are hashed using bcryptjs.
- JWT tokens protect private routes.
- Role-based authorization restricts administrative operations.
- Environment variables store sensitive credentials.
- The .env file must never be uploaded to GitHub.

## 10. API Testing

All APIs can be tested using Postman.

Testing includes:
- Registration and Login
- Department CRUD operations
- Employee CRUD operations
- Department Head Assignment
- Duplicate email validation
- Invalid input validation
- Role-based access restrictions
- Department deletion protection

## 11. Team Members

- Roshani
- Preeti
- Rachna

## 12. Project Purpose

This project is developed as part of the Backend Development using Node.js academic assignment.
