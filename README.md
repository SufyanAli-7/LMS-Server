# Slidex LMS — Backend API Server

A powerful, secure, and production-ready backend API built using **Node.js**, **Express**, and **Mongoose** (MongoDB). Slidex Backend runs as a highly scalable RESTful API supporting multi-role authentication, stateful JSON Web Token (JWT) sessions, and serverless deployment structures.

---

## 🌟 Core Features

- **Multi-Role Authentication:** Highly secure role-based access controls supporting roles like `Admin`, `Instructor`, and `Student`.
- **JWT & Cookie-Based Sessions:** Stateless JWT token exchanges passed via secure HTTP-only cookies to mitigate CSRF/XSS vectors.
- **RESTful Endpoints:** Comprehensive CRUD APIs mapping platform accounts, course libraries, curriculum lectures, and student enrollments.
- **Database Architecture:** Optimized MongoDB collections modeled via Mongoose schemas with robust relationship maps and query pipelines.
- **Cross-Origin Security:** Fully configured CORS middle-layer adapting dynamic origin checks from platform client domains.
- **Serverless Ready:** Pre-configured Vercel build rules enabling smooth runtime execution inside Vercel's global CDN framework.

---

## 🛠️ Technology Stack

- **Runtime:** [Node.js](https://nodejs.org/) (ES Modules, `"type": "module"`)
- **API Framework:** [Express.js](https://expressjs.com/)
- **Database ODM:** [Mongoose (MongoDB)](https://mongoosejs.com/)
- **Authentication:** [JSON Web Token (JWT)](https://jwt.io/) & [bcryptjs](https://github.com/dcodeIO/bcrypt.js)
- **Middleware:** [Cookie Parser](https://github.com/expressjs/cookie-parser), [CORS](https://github.com/expressjs/cors), [Morgan](https://github.com/expressjs/morgan)

---

## 🔌 API Endpoint Reference

### 1. Authentication (`/api/auth`)
- `POST /api/auth/register` — Register a new account.
- `POST /api/auth/login` — Authenticate credentials and establish session cookie.
- `POST /api/auth/logout` — Invalidate token cookie.
- `GET /api/auth/me` — Fetch currently authenticated user details.

### 2. User Directory Management (`/api/user`)
- `GET /api/user/admin-all-users` — Fetch all registered user accounts (Admin only).
- `POST /api/user/admin-add-instructor` — Register an instructor account (Admin only).
- `DELETE /api/user/admin-delete-users/:id` — Delete a user account (Admin only).

### 3. Course Library (`/api/course`)
- `GET /api/course` — Fetch all active courses.
- `GET /api/course/:id` — Fetch single course details.
- `POST /api/course` — Publish a new course (Instructor/Admin only).
- `DELETE /api/course/:id` — Delete a course and all associated lectures (Instructor/Admin only).

### 4. Curriculum Lectures (`/api/lesson`)
- `GET /api/lesson/course/:courseId` — Fetch all lessons belonging to a specific course.
- `POST /api/lesson` — Upload/create a new lesson inside a course (Instructor only).
- `DELETE /api/lesson/:id` — Delete a lecture (Instructor/Admin only).

### 5. Enrollments (`/api/enrollment`)
- `POST /api/enrollment/enroll` — Enroll a student into a course.
- `GET /api/enrollment/my-enrollments` — Fetch enrollments for the logged-in student.
- `GET /api/enrollment/status/:courseId` — Check current student's enrollment status for a course.

---

## 📁 Directory Structure

```text
Server/
├── src/
│   ├── config/             # Database connection and environment loads
│   ├── controllers/        # Request handling and business logic
│   ├── middlewares/        # Authentication checks and CORS configurations
│   ├── models/             # Mongoose schemas (User, Course, Lesson, Enrollment)
│   ├── routes/             # Express routing namespaces
│   └── app.js              # Express app definition and routing mounting
├── .env                    # Secrets and environment configs (git-ignored)
├── server.js               # Entry point (initializes DB connection & local listener)
├── vercel.json             # Vercel Serverless routing & execution rules
└── package.json            # Dependencies and npm script hooks
```

---

## ⚙️ Getting Started

### 1. Prerequisites

Ensure you have [Node.js](https://nodejs.org/) (v18+) and [MongoDB](https://www.mongodb.com/) (local or MongoDB Atlas cluster) configured.

### 2. Installation

Clone this directory or repository, navigate to the server folder, and run:

```bash
npm install
```

### 3. Environment Variables Configuration

Create a `.env` file in the root of the `Server` directory and populate your keys:

```env
PORT=3000
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/dbname
JWT_SECRET=your_jwt_secret_key_here
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

### 4. Running Locally

Start the local server using `nodemon` for hot-reloads during development:

```bash
npm run dev
```

Alternatively, to start normally:

```bash
npm start
```

The API server will listen by default at `http://localhost:3000`.

---

## 🚀 Deployment (Vercel Serverless)

This backend repository is configured for serverless deployment on Vercel as defined inside [vercel.json](file:///c:/Users/user/Desktop/Web%20Dev/SMIT-WAMD/MERN-LMS/Server/vercel.json) and [server.js](file:///c:/Users/user/Desktop/Web%20Dev/SMIT-WAMD/MERN-LMS/Server/server.js).

To deploy:
1. Ensure the Express `app` instance is exported at the end of the entrypoint file (`export default app;`).
2. Deploy using the Vercel CLI:
   ```bash
   npm install -g vercel
   vercel
   ```
3. Set your production environment variables (`MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, `NODE_ENV=production`) inside the Vercel Dashboard under **Project Settings > Environment Variables**.

---

## 📄 License

This software is licensed under the [ISC License](https://opensource.org/licenses/ISC).
