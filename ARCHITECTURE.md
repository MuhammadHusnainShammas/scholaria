# System Architecture — SmartUni Portal

## 1. Architectural Pattern
SmartUni follows a **Decoupled Client-Server Monorepo Architecture** built on the **MERN + TypeScript** stack:
- **Client (`client/`):** Single-Page Application (SPA) built with React, Vite, TypeScript, Tailwind CSS, and Zustand.
- **Server (`server/`):** Layered RESTful JSON API following the **Route → Middleware → Validation → Controller → Model** pattern.

---

## 2. End-to-End Request & Data Flow

Every authenticated API action (e.g., saving a semester CGPA record or approving an FYP proposal) follows this exact lifecycle:

```text
[React UI Component (.tsx)]
        │  User submits form / triggers action
        ▼
[Zustand Store / Service Layer]
        │  Calls Axios helper
        ▼
[Axios HTTP Client + Auth Interceptor]
        │  Attaches `Authorization: Bearer <JWT_TOKEN>`
        ▼
══════════════════ HTTP / JSON ══════════════════
        │
        ▼
[Express Entry (server/src/index.ts)]
        │  Parses JSON (`express.json()`) & checks CORS
        ▼
[Express Router (server/src/routes/*.ts)]
        │  Matches endpoint URL & HTTP method
        ▼
[Auth & Role Middleware (server/src/middleware/auth.ts)]
        │  1. Verifies JWT signature & attaches `req.user`
        │  2. Checks role (`ADMIN`, `TEACHER`, or `STUDENT`)
        ▼
[Zod Validation Middleware (server/src/middleware/validate.ts)]
        │  Validates `req.body` / `req.params` types & rules
        ▼
[Controller (server/src/controllers/*.ts)]
        │  Executes business logic & calculations
        ▼
[Mongoose Model (server/src/models/*.ts)]
        │  Runs schema-typed queries against MongoDB
        ▼
[MongoDB Database]
        │  Returns persisted document
        ▼
[JSON Response] ──▶ Updates Zustand State ──▶ Re-renders React UI