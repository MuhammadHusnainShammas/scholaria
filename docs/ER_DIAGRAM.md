# Entity-Relationship (ER) Diagram & Learning Milestones

## 1. Database Entity-Relationship Diagram (Mermaid.js)

```mermaid
erDiagram
    USER ||--o| STUDENT_PROFILE : "has profile"
    USER ||--o| TEACHER_PROFILE : "has profile"
    DEPARTMENT ||--o{ STUDENT_PROFILE : "enrolls"
    DEPARTMENT ||--o{ TEACHER_PROFILE : "employs"
    DEPARTMENT ||--o{ COURSE : "offers"
    DEPARTMENT ||--o{ ALUMNI_PROFILE : "graduated from"

    USER ||--o{ COURSE : "teaches (TEACHER)"
    USER ||--o{ ENROLLMENT : "registers (STUDENT)"
    COURSE ||--o{ ENROLLMENT : "has students"

    USER ||--o{ SEMESTER_RECORD : "saves CGPA (STUDENT)"
    USER ||--o{ FYP_PROPOSAL : "submits (STUDENT)"
    USER ||--o{ FYP_PROPOSAL : "supervises (TEACHER)"
    USER ||--o{ HELPDESK_TICKET : "raises (STUDENT)"
    USER ||--o{ CALENDAR_EVENT : "creates (ADMIN)"

    USER {
        ObjectId _id PK
        string name
        string email
        string password
        string role
        boolean isActive
    }

    DEPARTMENT {
        ObjectId _id PK
        string name
        string code
        string headOfDepartment
    }

    STUDENT_PROFILE {
        ObjectId _id PK
        ObjectId user FK
        string rollNumber
        ObjectId department FK
        string batch
        number currentSemester
        number cgpa
    }

    TEACHER_PROFILE {
        ObjectId _id PK
        ObjectId user FK
        string employeeId
        ObjectId department FK
        string designation
        number maxFypSlots
        number usedFypSlots
    }

    COURSE {
        ObjectId _id PK
        string code
        string title
        number creditHours
        ObjectId department FK
        ObjectId teacher FK
        number semester
    }

    SEMESTER_RECORD {
        ObjectId _id PK
        ObjectId student FK
        number semesterNumber
        string semesterLabel
        number totalCredits
        number sgpa
    }

    FYP_PROPOSAL {
        ObjectId _id PK
        ObjectId student FK
        ObjectId supervisor FK
        string title
        string domain
        string status
    }