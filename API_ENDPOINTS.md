# REST API Endpoints Specification — SmartUni Portal

**Base URL:** `http://localhost:5000/api`  
**Authentication Header:** `Authorization: Bearer <JWT_TOKEN>` (required on all protected routes)

---

## 1. Authentication & Profile (`/api/auth`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new user (`STUDENT`, `TEACHER`, or `ADMIN`) |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT token + user profile |
| `GET` | `/api/auth/me` | Protected (All) | Fetch current logged-in user & role-specific profile |

---

## 2. Organization & User Management (`/api/admin`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/stats` | `ADMIN` | Get dashboard analytics (total students, teachers, departments, open tickets) |
| `POST` | `/api/admin/departments` | `ADMIN` | Create a new academic department |
| `GET` | `/api/admin/departments` | Protected (All) | List all departments |
| `PUT` | `/api/admin/departments/:id` | `ADMIN` | Update department details |
| `DELETE` | `/api/admin/departments/:id` | `ADMIN` | Delete a department |
| `GET` | `/api/admin/users` | `ADMIN` | List all users with role & department filters |
| `PATCH` | `/api/admin/users/:id/status` | `ADMIN` | Activate or deactivate a user account |

---

## 3. Courses & LMS (`/api/courses`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/courses` | `ADMIN` | Create a course and assign a Teacher & Department |
| `GET` | `/api/courses` | Protected (All) | Get all courses (filterable by department/semester) |
| `GET` | `/api/courses/my-courses` | `TEACHER` / `STUDENT` | Get courses taught by teacher or enrolled by student |
| `POST` | `/api/courses/:id/enroll` | `STUDENT` | Enroll logged-in student into a course |
| `POST` | `/api/courses/:id/materials` | `TEACHER` | Upload/attach lecture notes, PDF link, or video resource |

---

## 4. Multi-Semester CGPA Tracker & Transcript (`/api/grades`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/grades/semester` | `STUDENT` | Save or update a semester result (courses, letter/custom decimal points, SGPA) and auto-recalculate cumulative CGPA |
| `GET` | `/api/grades/transcript` | `STUDENT` | Fetch all saved semesters, cumulative CGPA, total credits, and official transcript metadata |
| `DELETE` | `/api/grades/semester/:semesterNumber` | `STUDENT` | Delete a saved semester record and recalculate CGPA |
| `POST` | `/api/grades/assign` | `TEACHER` | Teacher submits official course grade for an enrolled student |

---

## 5. FYP Supervision & Matching (`/api/fyp`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/fyp/supervisors` | `STUDENT` | List teachers with specializations & remaining FYP slots |
| `POST` | `/api/fyp/proposals` | `STUDENT` | Submit a new FYP proposal to a chosen supervisor |
| `GET` | `/api/fyp/proposals/my` | `STUDENT` | View status and feedback of student's submitted proposal |
| `GET` | `/api/fyp/proposals/assigned` | `TEACHER` | View all FYP proposals assigned to the logged-in teacher |
| `PATCH` | `/api/fyp/proposals/:id/review` | `TEACHER` | Approve, reject, or request revision on a proposal (updates `usedFypSlots`) |

---

## 6. Academic Calendar (`/api/calendar`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/calendar` | Protected (All) | Fetch upcoming exams, holidays, and academic deadlines |
| `POST` | `/api/calendar` | `ADMIN` | Create a new academic calendar event |
| `DELETE` | `/api/calendar/:id` | `ADMIN` | Delete a calendar event |

---

## 7. Student Helpdesk (`/api/helpdesk`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/helpdesk` | `STUDENT` | Create a new support ticket |
| `GET` | `/api/helpdesk/my` | `STUDENT` | View logged-in student's support tickets and admin replies |
| `GET` | `/api/helpdesk` | `ADMIN` | View all student tickets across the university |
| `PATCH` | `/api/helpdesk/:id/resolve` | `ADMIN` | Update ticket status (`IN_PROGRESS` / `RESOLVED`) and add reply |

---

## 8. Alumni Directory (`/api/alumni`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/alumni` | Protected (All) | Browse verified university alumni directory |
| `POST` | `/api/alumni` | `ADMIN` | Add a new verified alumni profile |