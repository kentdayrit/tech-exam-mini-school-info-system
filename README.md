# School Information System

A mini School Information System with authentication and an admin dashboard to manage students, courses, subjects, enrollments/reservations, and grading.

## Tech Stack

- **Frontend**: Next.js (React), Tailwind CSS
- **Backend**: Next.js API Routes (Route Handlers)
- **Database**: PostgreSQL with Prisma ORM
- **Auth**: JWT (session stored in httpOnly cookie)

## Getting Started

### Prerequisites

- Node.js 20+
- PostgreSQL (or use Docker)

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Variables

Create a `.env` file in the project root:

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/DB_NAME"
JWT_SECRET="your-secret-key"
```

- **Running on host**: Use `postgresql://sis_user:sis_password@localhost:5432/sis_db`
- **Running in Docker**: The `app` service gets `postgresql://sis_user:sis_password@db:5432/sis_db` automatically

### 3. Database Setup

Start PostgreSQL (e.g. with Docker):

```bash
docker compose up -d db
```

Run migrations:

```bash
npx prisma migrate dev --name init
```

### 4. Seed Data

```bash
npm run db:seed
# or
npx prisma db seed
```

**Seed credentials:**
- **Email:** `admin@school.local`
- **Password:** `changeme`

### 5. Run the App

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Sign in with the seed credentials.

## Features

- **Auth**: Login, logout, protected routes
- **Students**: CRUD, search, filter by course, inline edit, bulk delete
- **Courses**: CRUD, search, inline edit, bulk delete
- **Subjects**: CRUD, filter by course, inline edit, bulk delete
- **Reservations**: Reserve subjects for students, cancel reservations
- **Grades**: Add/update grades (prelim, midterm, finals, final grade)

## API Routes

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/logout` | Logout |
| GET | `/api/auth/me` | Current user |
| GET/POST | `/api/students` | List/create students |
| GET/PATCH/DELETE | `/api/students/:id` | Student CRUD |
| POST | `/api/students/:id/reservations` | Reserve subject |
| DELETE | `/api/students/:id/reservations/:rid` | Cancel reservation |
| GET/POST | `/api/courses` | List/create courses |
| GET/PATCH/DELETE | `/api/courses/:id` | Course CRUD |
| GET/POST | `/api/subjects` | List/create subjects |
| GET/PATCH/DELETE | `/api/subjects/:id` | Subject CRUD |
| GET | `/api/grades` | List grades (filter by courseId, subjectId, studentId) |
| POST | `/api/grades` | Create/upsert grade |
| PATCH | `/api/grades/:id` | Update grade |

## Docker

```bash
docker compose up
```

This starts PostgreSQL and the Next.js app. The app runs at http://localhost:3000.
