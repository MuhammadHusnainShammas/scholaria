# Database Schema Specification — SmartUni Portal (MongoDB + Mongoose)

All collections automatically include MongoDB `_id` (`ObjectId`) and Mongoose `timestamps: true` (`createdAt`, `updatedAt`).

---

## 1. Core Identity & Organization

### 1.1 `users` (`User`)
Stores authentication credentials and role assignment for every portal user.
| Field | Type | Constraints / Notes |
| :--- | :--- | :--- |
| `name` | `String` | Required, trimmed |
| `email` | `String` | Required, unique, lowercase |
| `password` | `String` | Required, hashed via `bcryptjs` (`select: false`) |
| `role` | `String` | Enum: `'ADMIN' \| 'TEACHER' \| 'STUDENT'`, required |
| `isActive` | `Boolean` | Default: `true` |

### 1.2 `departments` (`Department`)
Academic departments managed by Admins.
| Field | Type | Constraints / Notes |
| :--- | :--- | :--- |
| `name` | `String` | Required, unique (e.g., `"Computer Science"`) |
| `code` | `String` | Required, unique, uppercase (e.g., `"CS"`) |
| `headOfDepartment` | `String` | Optional |
| `description` | `String` | Optional |

### 1.3 `studentprofiles` (`StudentProfile`)
Extended academic profile linked 1-to-1 with a `STUDENT` user.
| Field | Type | Constraints / Notes |
| :--- | :--- | :--- |
| `user` | `ObjectId` | Ref: `'User'`, required, unique |
| `rollNumber` | `String` | Required, unique (e.g., `"2023-CS-101"`) |
| `department` | `ObjectId` | Ref: `'Department'`, required |
| `batch` | `String` | Required (e.g., `"Fall 2023"`) |
| `currentSemester` | `Number` | Default: `1` (1 to 8) |
| `cgpa` | `Number` | Default: `0.00` (auto-updated from `SemesterRecord`) |

### 1.4 `teacherprofiles` (`TeacherProfile`)
Extended faculty profile linked 1-to-1 with a `TEACHER` user.
| Field | Type | Constraints / Notes |
| :--- | :--- | :--- |
| `user` | `ObjectId` | Ref: `'User'`, required, unique |
| `employeeId` | `String` | Required, unique (e.g., `"FAC-204"`) |
| `department` | `ObjectId` | Ref: `'Department'`, required |
| `designation` | `String` | Required (e.g., `"Assistant Professor"`) |
| `specialization` | `[String]` | Research domains (used for FYP matching) |
| `maxFypSlots` | `Number` | Default: `5` |
| `usedFypSlots` | `Number` | Default: `0` |

---

## 2. Academics, LMS & CGPA Engine

### 2.1 `courses` (`Course`)
Courses offered by a department and taught by an assigned teacher.
| Field | Type | Constraints / Notes |
| :--- | :--- | :--- |
| `code` | `String` | Required, unique (e.g., `"CS-301"`) |
| `title` | `String` | Required (e.g., `"Database Systems"`) |
| `creditHours` | `Number` | Required (e.g., `3` or `4`) |
| `department` | `ObjectId` | Ref: `'Department'`, required |
| `teacher` | `ObjectId` | Ref: `'User'`, required |
| `semester` | `Number` | Required (1 to 8) |
| `materials` | `[Object]` | Embedded array: `{ title, type ('PDF'\|'LINK'\|'VIDEO'), url, uploadedAt }` |

### 2.2 `enrollments` (`Enrollment`)
Tracks which students are enrolled in which courses.
| Field | Type | Constraints / Notes |
| :--- | :--- | :--- |
| `student` | `ObjectId` | Ref: `'User'`, required |
| `course` | `ObjectId` | Ref: `'Course'`, required |
| `status` | `String` | Enum: `'ENROLLED' \| 'COMPLETED' \| 'DROPPED'`, default: `'ENROLLED'` |

### 2.3 `semesterrecords` (`SemesterRecord`)
Stores saved semester results for the Multi-Semester CGPA Tracker & Official Transcript.
| Field | Type | Constraints / Notes |
| :--- | :--- | :--- |
| `student` | `ObjectId` | Ref: `'User'`, required |
| `semesterNumber` | `Number` | Required (e.g., `1`, `2`, `3`) |
| `semesterLabel` | `String` | Required (e.g., `"Fall 2024"`) |
| `courses` | `[Object]` | Embedded array: `{ courseCode, courseTitle, creditHours, letterGrade, gradePoint }` |
| `totalCredits` | `Number` | Calculated sum of semester credit hours |
| `sgpa` | `Number` | Calculated Semester GPA (`0.00` – `4.00`) |

---

## 3. FYP Supervision, Campus Operations & Alumni

### 3.1 `fypproposals` (`FypProposal`)
Final Year Project proposals submitted by students and reviewed by teachers.
| Field | Type | Constraints / Notes |
| :--- | :--- | :--- |
| `student` | `ObjectId` | Ref: `'User'`, required |
| `supervisor` | `ObjectId` | Ref: `'User'`, required |
| `title` | `String` | Required |
| `domain` | `String` | Required (e.g., `"AI / Machine Learning"`, `"Web Systems"`) |
| `abstract` | `String` | Required |
| `status` | `String` | Enum: `'PENDING' \| 'APPROVED' \| 'REJECTED' \| 'REVISION'`, default: `'PENDING'` |
| `teacherFeedback` | `String` | Optional remarks from supervisor |

### 3.2 `calendarevents` (`CalendarEvent`)
University-wide holidays, exam schedules, and academic deadlines.
| Field | Type | Constraints / Notes |
| :--- | :--- | :--- |
| `title` | `String` | Required |
| `description` | `String` | Optional |
| `eventType` | `String` | Enum: `'EXAM' \| 'HOLIDAY' \| 'DEADLINE' \| 'SEMINAR'` |
| `startDate` | `Date` | Required |
| `endDate` | `Date` | Required |
| `createdBy` | `ObjectId` | Ref: `'User'`, required |

### 3.3 `helpdesktickets` (`HelpdeskTicket`)
Support requests raised by students and resolved by admins.
| Field | Type | Constraints / Notes |
| :--- | :--- | :--- |
| `student` | `ObjectId` | Ref: `'User'`, required |
| `category` | `String` | Enum: `'ACADEMIC' \| 'TRANSCRIPT' \| 'PORTAL' \| 'FINANCE' \| 'OTHER'` |
| `subject` | `String` | Required |
| `description` | `String` | Required |
| `status` | `String` | Enum: `'OPEN' \| 'IN_PROGRESS' \| 'RESOLVED'`, default: `'OPEN'` |
| `adminReply` | `String` | Optional resolution response |

### 3.4 `alumniprofiles` (`AlumniProfile`)
Graduated student network directory and career showcase.
| Field | Type | Constraints / Notes |
| :--- | :--- | :--- |
| `fullName` | `String` | Required |
| `graduationYear` | `Number` | Required |
| `department` | `ObjectId` | Ref: `'Department'`, required |
| `currentCompany` | `String` | Required |
| `jobTitle` | `String` | Required |
| `linkedinUrl` | `String` | Optional |
| `isVerified` | `Boolean` | Default: `true` |