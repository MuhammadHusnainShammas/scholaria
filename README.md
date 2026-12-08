# SmartUni — Enterprise University Management & Smart Learning Portal

A full-stack **MERN + TypeScript** academic portal featuring role-based access control (`ADMIN`, `TEACHER`, `STUDENT`), Learning Management System (LMS), Final Year Project (FYP) supervision workflow, live multi-semester CGPA tracking, print-ready academic transcripts, academic calendar, helpdesk ticketing, and alumni directory.

---

## Tech Stack

- **Backend (`server/`):** Node.js, Express.js, TypeScript, MongoDB, Mongoose, Zod, JWT (`jsonwebtoken`), `bcryptjs`
- **Frontend (`client/`):** React 18 (Vite), TypeScript, Tailwind CSS, Zustand, Axios, React Router DOM, Lucide Icons

---

## Monorepo Structure

```text
smartuni-portal/
├── client/                 # React + TypeScript + Tailwind frontend
│   ├── src/
│   │   ├── assets/         # Static images & branding assets
│   │   ├── components/     # Reusable UI & layout components
│   │   ├── pages/          # Role-based pages (Admin, Teacher, Student, Auth)
│   │   ├── services/       # Axios instance & API service modules
│   │   ├── store/          # Zustand global state stores
│   │   └── types/          # Shared TypeScript interfaces
│   └── .env.example
├── server/                 # Node + Express + TypeScript REST API
│   ├── src/
│   │   ├── config/         # MongoDB connection setup
│   │   ├── controllers/    # Route handlers & business logic
│   │   ├── middleware/     # JWT auth, role guards & Zod validation
│   │   ├── models/         # Mongoose schemas & TypeScript interfaces
│   │   ├── routes/         # Express modular API routes
│   │   ├── scripts/        # Database seeders & admin utilities
│   │   └── index.ts        # Express app entry point
│   └── .env.example
├── docs/                   # ER diagrams, flowcharts & learning milestones
├── ARCHITECTURE.md         # End-to-end request lifecycle & system design
├── DATABASE_SCHEMA.md      # MongoDB collections, fields & relationships
├── API_ENDPOINTS.md        # Complete REST API specification
└── .gitignore