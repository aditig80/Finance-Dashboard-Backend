# 💰 Finance Dashboard Backend

A robust, role-based REST API for managing financial records, built with **Node.js**, **Express**, and **MongoDB**. Designed for a multi-user finance dashboard where different roles have different levels of access and control.

---

## 📌 Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [API Documentation](#api-documentation)
  - [Auth Routes](#auth-routes)
  - [User Routes](#user-routes)
  - [Transaction Routes](#transaction-routes)
  - [Dashboard Routes](#dashboard-routes)
- [Role & Access Control](#role--access-control)
- [Data Models](#data-models)
- [Validation & Error Handling](#validation--error-handling)
- [Assumptions & Design Decisions](#assumptions--design-decisions)
- [Optional Enhancements Implemented](#optional-enhancements-implemented)

---

## Overview

This backend powers a **Finance Dashboard System** where users interact with financial data based on their assigned role. The system supports:

- Secure **JWT-based authentication**
- **Role-based access control** (Viewer, Analyst, Admin)
- Full **CRUD operations** on financial transactions
- **Dashboard summary APIs** with aggregated analytics and monthly trends
- Input **validation**, structured **error responses**, and **soft delete** support

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js |
| Framework | Express.js |
| Database | MongoDB (via Mongoose) |
| Authentication | JSON Web Tokens (JWT) |
| Password Hashing | bcryptjs |
| Validation | express-validator |
| Environment Config | dotenv |
| Dev Tool | Nodemon |

---

## Project Structure

```
finance-dashboard-backend/
├── src/
│   ├── config/
│   │   └── db.js                  # MongoDB connection
│   ├── models/
│   │   ├── User.js                # User schema
│   │   └── Transaction.js         # Transaction schema
│   ├── middleware/
│   │   ├── auth.js                # JWT verification
│   │   └── roleCheck.js           # Role-based guard
│   ├── controllers/
│   │   ├── authController.js      # Register & Login
│   │   ├── userController.js      # User management
│   │   ├── transactionController.js # Financial records CRUD
│   │   └── dashboardController.js # Summary & trends
│   ├── routes/
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── transactions.js
│   │   └── dashboard.js
│   └── app.js                     # Express app setup
├── .env                           # Environment variables (not committed)
├── .env.example                   # Sample env file
├── .gitignore
├── server.js                      # Entry point
└── package.json
```

---

## Getting Started

### Prerequisites

- Node.js v18+
- MongoDB running locally or a MongoDB Atlas URI

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/your-username/finance-dashboard-backend.git
cd finance-dashboard-backend

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env
# Edit .env with your values

# 4. Start the development server
npm run dev
```

The server will start at `http://localhost:5000`

---

## Environment Variables

Create a `.env` file in the root directory:

```env
MONGO_URI=mongodb://localhost:27017/finance_dashboard
JWT_SECRET=your_super_secret_key_here
PORT=5000
```

| Variable | Description |
|---|---|
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret key for signing JWT tokens |
| `PORT` | Port the server runs on |

---

## API Documentation

All protected routes require the `Authorization` header:

```
Authorization: Bearer <your_jwt_token>
```

---

### Auth Routes

#### Register a new user
```
POST /api/auth/register
```
**Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "secret123",
  "role": "analyst"
}
```
**Response `201`:**
```json
{
  "message": "User created",
  "userId": "64abc123..."
}
```

---

#### Login
```
POST /api/auth/login
```
**Body:**
```json
{
  "email": "john@example.com",
  "password": "secret123"
}
```
**Response `200`:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "role": "analyst"
}
```

---

### User Routes

> All user management routes are **Admin only**, except `/me`

| Method | Endpoint | Role | Description |
|---|---|---|---|
| GET | `/api/users/me` | Any | Get your own profile |
| GET | `/api/users` | Admin | Get all users |
| GET | `/api/users/:id` | Admin | Get user by ID |
| PUT | `/api/users/:id` | Admin | Update role or status |
| DELETE | `/api/users/:id` | Admin | Delete a user |

#### Update user role or status
```
PUT /api/users/:id
```
**Body:**
```json
{
  "role": "analyst",
  "isActive": true
}
```

---

### Transaction Routes

| Method | Endpoint | Role | Description |
|---|---|---|---|
| GET | `/api/transactions` | All roles | Get all transactions (with filters + pagination) |
| POST | `/api/transactions` | Admin | Create a new transaction |
| PUT | `/api/transactions/:id` | Admin | Update a transaction |
| DELETE | `/api/transactions/:id` | Admin | Soft delete a transaction |

#### Create a transaction
```
POST /api/transactions
```
**Body:**
```json
{
  "amount": 5000,
  "type": "income",
  "category": "Salary",
  "date": "2024-03-01",
  "description": "Monthly salary"
}
```

#### Filter transactions (query params)
```
GET /api/transactions?type=expense&category=Food&startDate=2024-01-01&endDate=2024-03-31&page=1&limit=10
```

| Query Param | Type | Description |
|---|---|---|
| `type` | string | `income` or `expense` |
| `category` | string | Filter by category name |
| `startDate` | date | Filter from this date |
| `endDate` | date | Filter to this date |
| `page` | number | Page number (default: 1) |
| `limit` | number | Results per page (default: 10) |

**Response:**
```json
{
  "total": 45,
  "page": 1,
  "totalPages": 5,
  "transactions": [...]
}
```

---

### Dashboard Routes

> Accessible by **Analyst** and **Admin** roles only

| Method | Endpoint | Role | Description |
|---|---|---|---|
| GET | `/api/dashboard/summary` | Analyst, Admin | Overall financial summary |
| GET | `/api/dashboard/trends` | Analyst, Admin | Monthly income/expense trends |

#### Dashboard Summary
```
GET /api/dashboard/summary
```
**Response:**
```json
{
  "totalIncome": 120000,
  "totalExpense": 45000,
  "netBalance": 75000,
  "categoryTotals": {
    "Salary": 100000,
    "Freelance": 20000,
    "Food": 15000,
    "Rent": 30000
  },
  "recent": [...]
}
```

#### Monthly Trends
```
GET /api/dashboard/trends
```
**Response:**
```json
[
  { "_id": { "year": 2024, "month": 1, "type": "income" }, "total": 40000 },
  { "_id": { "year": 2024, "month": 1, "type": "expense" }, "total": 15000 },
  { "_id": { "year": 2024, "month": 2, "type": "income" }, "total": 42000 }
]
```

---

## Role & Access Control

| Action | Viewer | Analyst | Admin |
|---|---|---|---|
| View transactions | ✅ | ✅ | ✅ |
| View dashboard summary | ❌ | ✅ | ✅ |
| View monthly trends | ❌ | ✅ | ✅ |
| Create transactions | ❌ | ❌ | ✅ |
| Update transactions | ❌ | ❌ | ✅ |
| Delete transactions | ❌ | ❌ | ✅ |
| Manage users | ❌ | ❌ | ✅ |
| View own profile | ✅ | ✅ | ✅ |

Access control is enforced via two middleware layers:
1. **`auth.js`** — Verifies JWT token on every protected route
2. **`roleCheck.js`** — Checks if the user's role is permitted for that specific route

---

## Data Models

### User

| Field | Type | Description |
|---|---|---|
| `name` | String | Full name |
| `email` | String | Unique email address |
| `password` | String | Hashed with bcryptjs |
| `role` | Enum | `viewer`, `analyst`, `admin` |
| `isActive` | Boolean | Account status (default: true) |
| `createdAt` | Date | Auto-generated timestamp |

### Transaction

| Field | Type | Description |
|---|---|---|
| `amount` | Number | Transaction amount |
| `type` | Enum | `income` or `expense` |
| `category` | String | Category label |
| `date` | Date | Transaction date |
| `description` | String | Optional notes |
| `createdBy` | ObjectId | Reference to User |
| `isDeleted` | Boolean | Soft delete flag (default: false) |
| `createdAt` | Date | Auto-generated timestamp |

---

## Validation & Error Handling

All inputs are validated using `express-validator`. Invalid requests return structured error responses:

```json
{
  "errors": [
    {
      "msg": "Valid email is required",
      "param": "email",
      "location": "body"
    }
  ]
}
```

### Validation Rules

**Register:**
- `name` — required
- `email` — must be valid email format
- `password` — minimum 6 characters
- `role` — must be one of `viewer`, `analyst`, `admin`

**Create Transaction:**
- `amount` — must be a number
- `type` — must be `income` or `expense`
- `category` — required
- `date` — must be valid ISO8601 date (optional)

### HTTP Status Codes Used

| Code | Meaning |
|---|---|
| `200` | Success |
| `201` | Resource created |
| `400` | Bad request / validation error |
| `401` | Unauthorized (missing or invalid token) |
| `403` | Forbidden (insufficient role) |
| `404` | Resource not found |
| `500` | Internal server error |

---

## Assumptions & Design Decisions

| Decision | Reasoning |
|---|---|
| **Soft delete for transactions** | Financial data should not be permanently erased for audit trail purposes. Records are marked `isDeleted: true` instead of being removed from the database. |
| **Passwords hashed with bcryptjs** | Plain text passwords are never stored. bcryptjs with salt rounds of 10 is used. |
| **JWT stored client-side** | Token-based stateless auth is used. Tokens expire in 1 day. |
| **Role assigned at registration** | For simplicity, role is passed during registration. In production, a default role would be assigned and changed only by admins. |
| **Pagination defaults** | Default page size is 10 records. Consumers can override using `page` and `limit` query params. |
| **MongoDB chosen over SQL** | Financial records with flexible descriptions and categories map naturally to documents. MongoDB's aggregation pipeline also makes trend calculations clean and efficient. |
| **Viewers cannot access dashboard** | Dashboard contains analytical summaries. Viewers are assumed to only need raw record visibility, not aggregated insights. |

---

## Optional Enhancements Implemented

- ✅ **JWT Authentication** — Secure token-based auth with expiry
- ✅ **Pagination** — Page and limit support on transaction listing
- ✅ **Soft Delete** — Transactions are never permanently removed
- ✅ **Input Validation** — express-validator on auth and transaction routes
- ✅ **Monthly Trends API** — Aggregated income/expense by month using MongoDB aggregation pipeline
- ✅ **Filtering** — Filter transactions by type, category, and date range
- ✅ **User Status Management** — Admins can activate or deactivate users

---

## Author

Aditi Gupta
