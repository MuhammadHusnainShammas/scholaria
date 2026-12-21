import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Department from '../models/Department';
import ForumComment from '../models/ForumComment';
import ForumPost from '../models/ForumPost';
import FypProposal from '../models/FypProposal';
import SemesterRecord, { ICourseGrade } from '../models/SemesterRecord';
import StudentProfile from '../models/StudentProfile';
import TeacherProfile from '../models/TeacherProfile';
import User, { UserRole } from '../models/User';

dotenv.config();

const DEFAULT_PASSWORD = 'Password123!';

interface SeedUserInput {
    name: string;
    email: string;
    role: UserRole;
    displayPreference?: 'name' | 'rollNumber' | 'both';
}

const findOrCreateUser = async (input: SeedUserInput) => {
    const existing = await User.findOne({ email: input.email.toLowerCase() });
    if (existing) {
        return { user: existing, created: false };
    }
    const created = await User.create({
        name: input.name,
        email: input.email.toLowerCase(),
        password: DEFAULT_PASSWORD,
        role: input.role,
        isActive: true,
        displayPreference: input.displayPreference ?? 'both',
    });
    return { user: created, created: true };
};

const computeSemesterStats = (courses: ICourseGrade[]) => {
    const totalCredits = courses.reduce((sum, c) => sum + c.creditHours, 0);
    const weighted = courses.reduce(
        (sum, c) => sum + c.gradePoint * c.creditHours,
        0
    );
    const sgpa = totalCredits > 0 ? Number((weighted / totalCredits).toFixed(2)) : 0;
    return { totalCredits, sgpa };
};

const seed = async (): Promise<void> => {
    const mongoURI = process.env.MONGO_URI;
    if (!mongoURI) {
        throw new Error('MONGO_URI is not defined in server/.env');
    }

    await mongoose.connect(mongoURI);
    console.log(`Connected to MongoDB: ${mongoose.connection.host}`);

    // 1. Seed 3 Departments (CS, SE, AI)
    const departmentSeeds = [
        {
            name: 'Computer Science',
            code: 'CS',
            headOfDepartment: 'Dr. Ayesha Siddiqui',
            description: 'Core computing, algorithms, systems, and distributed architectures.',
        },
        {
            name: 'Software Engineering',
            code: 'SE',
            headOfDepartment: 'Dr. Tariq Mahmood',
            description: 'Software design, scalable web/mobile engineering, and DevOps.',
        },
        {
            name: 'Artificial Intelligence',
            code: 'AI',
            headOfDepartment: 'Dr. Sanaullah Khan',
            description: 'Machine learning, computer vision, NLP, and intelligent systems.',
        },
    ];

    const deptMap = new Map<string, mongoose.Types.ObjectId>();
    for (const d of departmentSeeds) {
        let doc = await Department.findOne({ code: d.code });
        if (!doc) {
            doc = await Department.create(d);
        }
        deptMap.set(d.code, doc._id as mongoose.Types.ObjectId);
    }

    // 2. Seed 1 Admin User
    await findOrCreateUser({
        name: 'System Admin',
        email: 'admin@smartuni.edu',
        role: 'ADMIN',
    });

    // 3. Seed 3 Teachers + TeacherProfiles
    const teacherSeeds = [
        {
            name: 'Dr. Ayesha Siddiqui',
            email: 'ayesha.siddiqui@smartuni.edu',
            employeeId: 'FAC-101',
            deptCode: 'CS',
            designation: 'Associate Professor',
            specialization: ['Distributed Systems', 'Cloud Computing', 'Web Systems'],
            maxFypSlots: 5,
            usedFypSlots: 1,
            bio: 'Focuses on resilient distributed architectures, cloud-native microservices, and full-stack systems.',
            office: 'CS Block, Room 204',
            officeHours: 'Mon & Wed, 11:00 AM - 1:00 PM',
            researchInterests: ['Microservices', 'Fault Tolerance', 'Edge Computing'],
            publications: [
                {
                    title: 'Adaptive Load Shedding in Multi-Tenant Academic Portals',
                    venue: 'IEEE CloudCom',
                    year: 2025,
                    summary: 'Introduces latency-aware queue shedding for university portals.',
                    coAuthors: 'A. Siddiqui, T. Mahmood',
                },
            ],
            featuredProjects: [
                {
                    title: 'CampusMesh Telemetry Platform',
                    description: 'Real-time service health and log aggregation suite for university infrastructure.',
                    tags: ['TypeScript', 'Node.js', 'Docker'],
                    year: 2025,
                    status: 'Completed' as const,
                },
            ],
            links: {
                googleScholar: 'https://scholar.google.com/',
                github: 'https://github.com/',
                linkedin: 'https://linkedin.com/',
            },
        },
        {
            name: 'Dr. Tariq Mahmood',
            email: 'tariq.mahmood@smartuni.edu',
            employeeId: 'FAC-102',
            deptCode: 'SE',
            designation: 'Assistant Professor',
            specialization: ['Software Architecture', 'DevOps', 'Mobile Applications'],
            maxFypSlots: 4,
            usedFypSlots: 0,
            bio: 'Specializes in clean software architecture, automated testing pipelines, and cross-platform engineering.',
            office: 'SE Wing, Room 112',
            officeHours: 'Tue & Thu, 2:00 PM - 4:00 PM',
            researchInterests: ['CI/CD Automation', 'Software Quality', 'Mobile UX'],
            publications: [
                {
                    title: 'Automated Contract Testing for MERN Monorepos',
                    venue: 'ACM ESEC/FSE',
                    year: 2024,
                    summary: 'Schema-driven contract verification between React and Express APIs.',
                },
            ],
            featuredProjects: [
                {
                    title: 'SmartEval Grading Workbench',
                    description: 'Rubric-driven automated assignment evaluation platform.',
                    tags: ['React', 'Express', 'MongoDB'],
                    year: 2024,
                    status: 'Past FYP' as const,
                },
            ],
            links: {
                github: 'https://github.com/',
                linkedin: 'https://linkedin.com/',
            },
        },
        {
            name: 'Dr. Sanaullah Khan',
            email: 'sanaullah.khan@smartuni.edu',
            employeeId: 'FAC-103',
            deptCode: 'AI',
            designation: 'Professor',
            specialization: ['Machine Learning', 'NLP', 'Computer Vision'],
            maxFypSlots: 6,
            usedFypSlots: 2,
            bio: 'Leads the Applied Intelligence Lab focusing on educational NLP and medical imaging.',
            office: 'AI Research Center, Room 305',
            officeHours: 'Mon & Thu, 10:00 AM - 12:00 PM',
            researchInterests: ['Large Language Models', 'Document Understanding', 'Computer Vision'],
            publications: [
                {
                    title: 'Domain-Specific Retrieval for Academic Advising',
                    venue: 'ACL Findings',
                    year: 2025,
                    summary: 'Evaluates lightweight RAG models on university curriculum queries.',
                },
            ],
            featuredProjects: [
                {
                    title: 'LectureLens AI Summarizer',
                    description: 'Multimodal lecture transcription and concept-graph extraction tool.',
                    tags: ['Python', 'PyTorch', 'FastAPI'],
                    year: 2025,
                    status: 'Ongoing' as const,
                },
            ],
            links: {
                googleScholar: 'https://scholar.google.com/',
                linkedin: 'https://linkedin.com/',
            },
        },
    ];

    const teacherUsers: Array<{ userId: mongoose.Types.ObjectId; name: string; email: string }> = [];
    for (const t of teacherSeeds) {
        const { user } = await findOrCreateUser({
            name: t.name,
            email: t.email,
            role: 'TEACHER',
        });
        teacherUsers.push({
            userId: user._id as mongoose.Types.ObjectId,
            name: user.name,
            email: user.email,
        });

        const existingProfile = await TeacherProfile.findOne({ user: user._id });
        if (!existingProfile) {
            await TeacherProfile.create({
                user: user._id,
                employeeId: t.employeeId,
                department: deptMap.get(t.deptCode),
                designation: t.designation,
                specialization: t.specialization,
                maxFypSlots: t.maxFypSlots,
                usedFypSlots: t.usedFypSlots,
                bio: t.bio,
                office: t.office,
                officeHours: t.officeHours,
                researchInterests: t.researchInterests,
                publications: t.publications,
                featuredProjects: t.featuredProjects,
                links: t.links,
            });
        }
    }

    // 4. Seed 5 Students + StudentProfiles
    const studentSeeds = [
        {
            name: 'Ali Hamza',
            email: 'ali.hamza@smartuni.edu',
            rollNumber: '27101',
            deptCode: 'CS',
            batch: 'Fall 2023',
            program: 'BSCS',
            section: 'A',
            currentSemester: 7,
            isFypEligible: true,
            hasExistingGroup: true,
            hasAcceptedFyp: false,
        },
        {
            name: 'Zainab Fatima',
            email: 'zainab.fatima@smartuni.edu',
            rollNumber: '27102',
            deptCode: 'CS',
            batch: 'Fall 2023',
            program: 'BSCS',
            section: 'A',
            currentSemester: 7,
            isFypEligible: true,
            hasExistingGroup: true,
            hasAcceptedFyp: false,
        },
        {
            name: 'Bilal Ahmed',
            email: 'bilal.ahmed@smartuni.edu',
            rollNumber: '27103',
            deptCode: 'SE',
            batch: 'Fall 2023',
            program: 'BSSE',
            section: 'A',
            currentSemester: 7,
            isFypEligible: true,
            hasExistingGroup: false,
            hasAcceptedFyp: false,
        },
        {
            name: 'Hira Noor',
            email: 'hira.noor@smartuni.edu',
            rollNumber: '27104',
            deptCode: 'AI',
            batch: 'Fall 2023',
            program: 'BSAI',
            section: 'B',
            currentSemester: 7,
            isFypEligible: true,
            hasExistingGroup: false,
            hasAcceptedFyp: false,
        },
        {
            name: 'Usman Farooq',
            email: 'usman.farooq@smartuni.edu',
            rollNumber: '27105',
            deptCode: 'SE',
            batch: 'Fall 2024',
            program: 'BSSE',
            section: 'B',
            currentSemester: 5,
            isFypEligible: false,
            hasExistingGroup: false,
            hasAcceptedFyp: false,
        },
    ];

    const studentUsers: Array<{ userId: mongoose.Types.ObjectId; name: string; email: string }> = [];
    for (const s of studentSeeds) {
        const { user } = await findOrCreateUser({
            name: s.name,
            email: s.email,
            role: 'STUDENT',
            displayPreference: 'both',
        });
        studentUsers.push({
            userId: user._id as mongoose.Types.ObjectId,
            name: user.name,
            email: user.email,
        });

        const existingProfile = await StudentProfile.findOne({ user: user._id });
        if (!existingProfile) {
            await StudentProfile.create({
                user: user._id,
                rollNumber: s.rollNumber,
                department: deptMap.get(s.deptCode),
                batch: s.batch,
                program: s.program,
                section: s.section,
                currentSemester: s.currentSemester,
                cgpa: 0,
                isFypEligible: s.isFypEligible,
                hasExistingGroup: s.hasExistingGroup,
                hasAcceptedFyp: s.hasAcceptedFyp,
            });
        }
    }

    // 5. Seed Sample SemesterRecords (so CGPA endpoints return real stats)
    const semesterSeeds: Array<{
        studentId: mongoose.Types.ObjectId;
        semesterNumber: number;
        semesterLabel: string;
        courses: ICourseGrade[];
    }> = [
        {
            studentId: studentUsers[0].userId,
            semesterNumber: 1,
            semesterLabel: 'Fall 2023',
            courses: [
                {
                    courseCode: 'CS-101',
                    courseTitle: 'Programming Fundamentals',
                    creditHours: 4,
                    marks: 88,
                    letterGrade: 'A',
                    gradePoint: 4.0,
                },
                {
                    courseCode: 'MT-101',
                    courseTitle: 'Calculus & Analytical Geometry',
                    creditHours: 3,
                    marks: 81,
                    letterGrade: 'A-',
                    gradePoint: 3.67,
                },
                {
                    courseCode: 'CS-102',
                    courseTitle: 'Discrete Structures',
                    creditHours: 3,
                    marks: 77,
                    letterGrade: 'B+',
                    gradePoint: 3.33,
                },
            ],
        },
        {
            studentId: studentUsers[0].userId,
            semesterNumber: 2,
            semesterLabel: 'Spring 2024',
            courses: [
                {
                    courseCode: 'CS-201',
                    courseTitle: 'Object-Oriented Programming',
                    creditHours: 4,
                    marks: 91,
                    letterGrade: 'A',
                    gradePoint: 4.0,
                },
                {
                    courseCode: 'CS-202',
                    courseTitle: 'Data Structures & Algorithms',
                    creditHours: 4,
                    marks: 83,
                    letterGrade: 'A-',
                    gradePoint: 3.67,
                },
                {
                    courseCode: 'SE-201',
                    courseTitle: 'Software Engineering',
                    creditHours: 3,
                    marks: 74,
                    letterGrade: 'B',
                    gradePoint: 3.0,
                },
            ],
        },
        {
            studentId: studentUsers[1].userId,
            semesterNumber: 1,
            semesterLabel: 'Fall 2023',
            courses: [
                {
                    courseCode: 'CS-101',
                    courseTitle: 'Programming Fundamentals',
                    creditHours: 4,
                    marks: 86,
                    letterGrade: 'A',
                    gradePoint: 4.0,
                },
                {
                    courseCode: 'CS-102',
                    courseTitle: 'Discrete Structures',
                    creditHours: 3,
                    marks: 82,
                    letterGrade: 'A-',
                    gradePoint: 3.67,
                },
            ],
        },
    ];

    for (const sem of semesterSeeds) {
        const existing = await SemesterRecord.findOne({
            student: sem.studentId,
            semesterNumber: sem.semesterNumber,
        });
        if (!existing) {
            const { totalCredits, sgpa } = computeSemesterStats(sem.courses);
            await SemesterRecord.create({
                student: sem.studentId,
                semesterNumber: sem.semesterNumber,
                semesterLabel: sem.semesterLabel,
                courses: sem.courses,
                totalCredits,
                sgpa,
            });
        }
    }

    // Sync cumulative CGPA onto StudentProfile for seeded students
    for (const s of [studentUsers[0], studentUsers[1]]) {
        const records = await SemesterRecord.find({ student: s.userId });
        let totalCredits = 0;
        let totalWeighted = 0;
        for (const r of records) {
            for (const c of r.courses) {
                totalCredits += c.creditHours;
                totalWeighted += c.gradePoint * c.creditHours;
            }
        }
        const cgpa =
            totalCredits > 0 ? Number((totalWeighted / totalCredits).toFixed(2)) : 0;
        await StudentProfile.findOneAndUpdate({ user: s.userId }, { cgpa });
    }

    // 6. Seed 2 Sample FypProposal Records
    const proposalSeeds = [
        {
            proposalId: 'PROP-2026-001',
            student: studentUsers[0].userId,
            supervisor: teacherUsers[0].userId,
            preferredSupervisor: teacherUsers[0].name,
            title: 'SmartUni Intelligent FYP Matching & Academic Portal',
            category: 'Web Engineering',
            projectType: 'Web Application' as const,
            fypCycle: 'Spring 2026',
            status: 'UNDER_REVIEW' as const,
            currentStep: 6,
            submittedAt: new Date(),
            details: {
                summary:
                    'A unified university management portal combining FYP supervision matching, CGPA tracking, and a student-faculty forum.',
                introduction:
                    'Universities rely on fragmented spreadsheets and email threads for FYP allocation and student advising.',
                problemStatement:
                    'Students struggle to discover supervisor availability and track proposal revisions transparently.',
                proposedSolution:
                    'A role-based MERN + TypeScript web application with real-time slot tracking and structured proposal workflows.',
                objectives: [
                    'Automate supervisor slot discovery and proposal review lifecycle',
                    'Provide live multi-semester CGPA tracking and analytics',
                    'Enable moderated academic discussions via a campus forum',
                ],
                scopeIncluded:
                    'Authentication, teacher directory, FYP wizard, CGPA tracker, and community forum.',
                scopeExcluded: 'Tuition fee payment gateway and hostel management.',
                technologies: {
                    languages: ['TypeScript'],
                    frameworks: ['React', 'Express.js', 'Tailwind CSS'],
                    databases: ['MongoDB'],
                    devTools: ['Vite', 'Git', 'Zod'],
                    aiMl: [],
                },
                methodology: 'Agile Scrum',
                expectedOutcomes:
                    'Faster FYP supervisor allocation and transparent student progress tracking.',
                additionalInfo: 'Team of 2 final-year BSCS students.',
            },
            invitedMembers: [
                {
                    student: studentUsers[1].userId,
                    role: 'MEMBER' as const,
                    invitationStatus: 'ACCEPTED' as const,
                },
            ],
        },
        {
            proposalId: 'PROP-2026-002',
            student: studentUsers[2].userId,
            supervisor: teacherUsers[2].userId,
            preferredSupervisor: teacherUsers[2].name,
            title: 'Automated Lecture Summarizer & Concept Graph Builder',
            category: 'Natural Language Processing',
            projectType: 'AI / ML System' as const,
            fypCycle: 'Spring 2026',
            status: 'DRAFT' as const,
            currentStep: 3,
            details: {
                summary:
                    'Extracts structured study notes and interactive topic graphs from recorded university lectures.',
                introduction:
                    'Students spend hours reviewing long recorded lectures before exams.',
                problemStatement:
                    'Manual note-taking misses cross-lecture concept dependencies.',
                proposedSolution:
                    'Combine speech-to-text with domain-tuned summarization and knowledge graph extraction.',
                objectives: [
                    'Transcribe technical lectures accurately',
                    'Generate chapter-level summaries and prerequisite concept graphs',
                ],
                scopeIncluded: 'English technical lectures up to 90 minutes.',
                scopeExcluded: 'Real-time live classroom captioning.',
                technologies: {
                    languages: ['Python', 'TypeScript'],
                    frameworks: ['FastAPI', 'React'],
                    databases: ['MongoDB'],
                    devTools: ['Docker'],
                    aiMl: ['PyTorch', 'Whisper'],
                },
                methodology: 'Iterative Prototyping',
                expectedOutcomes:
                    'Reduces student exam revision time with verifiable timestamped summaries.',
                additionalInfo: 'Draft in progress.',
            },
            invitedMembers: [],
        },
    ];

    for (const p of proposalSeeds) {
        const existing = await FypProposal.findOne({ proposalId: p.proposalId });
        if (!existing) {
            await FypProposal.create(p);
        }
    }

    // 7. Seed 2 Sample ForumPosts + Nested Comments
    const postSeeds = [
        {
            title: 'Tips for selecting an FYP supervisor in Semester 7?',
            content:
                'Hey everyone! We are finalizing our FYP group and shortlisting supervisors in Web Systems and AI. What should we prepare before approaching a faculty member?',
            flair: 'FYP Discussion' as const,
            author: studentUsers[0].userId,
            comments: [
                {
                    author: teacherUsers[0].userId,
                    content:
                        'Prepare a concise 1-page problem statement, your core tech stack, and check remaining FYP slots on the Teachers directory first.',
                    replies: [
                        {
                            author: studentUsers[0].userId,
                            content:
                                'Thank you Dr. Ayesha! We will finalize our problem statement draft and submit it this week.',
                        },
                    ],
                },
            ],
        },
        {
            title: 'Recommended resources for Data Structures & Algorithms midterm',
            content:
                'Sharing a thread for everyone preparing for DSA midterms — feel free to drop your favorite tree, graph, and dynamic programming practice sheets here.',
            flair: 'Resources' as const,
            author: studentUsers[1].userId,
            comments: [
                {
                    author: studentUsers[2].userId,
                    content:
                        'Focus heavily on BFS/DFS edge cases, AVL rotations, and recursion tree complexity proofs — those show up almost every semester.',
                    replies: [
                        {
                            author: studentUsers[3].userId,
                            content:
                                'Seconding this! Visualizing AVL double rotations made a huge difference for me.',
                        },
                    ],
                },
            ],
        },
    ];

    for (const pSeed of postSeeds) {
        let post = await ForumPost.findOne({
            title: pSeed.title,
            author: pSeed.author,
        });
        if (!post) {
            post = await ForumPost.create({
                title: pSeed.title,
                content: pSeed.content,
                flair: pSeed.flair,
                author: pSeed.author,
            });
        }

        for (const cSeed of pSeed.comments) {
            let parentComment = await ForumComment.findOne({
                post: post._id,
                author: cSeed.author,
                content: cSeed.content,
                parentComment: null,
            });
            if (!parentComment) {
                parentComment = await ForumComment.create({
                    post: post._id,
                    parentComment: null,
                    author: cSeed.author,
                    content: cSeed.content,
                });
            }

            for (const rSeed of cSeed.replies) {
                const existingReply = await ForumComment.findOne({
                    post: post._id,
                    parentComment: parentComment._id,
                    author: rSeed.author,
                    content: rSeed.content,
                });
                if (!existingReply) {
                    await ForumComment.create({
                        post: post._id,
                        parentComment: parentComment._id,
                        author: rSeed.author,
                        content: rSeed.content,
                    });
                }
            }
        }

        const totalComments = await ForumComment.countDocuments({ post: post._id });
        if (post.commentCount !== totalComments) {
            post.commentCount = totalComments;
            await post.save();
        }
    }

    console.log('\n=== SmartUni Seed Complete (Idempotent) ===');
    console.log(`Departments: 3 (CS, SE, AI)`);
    console.log(`Users:       1 Admin, 3 Teachers, 5 Students`);
    console.log(`Semesters:   3 sample SemesterRecords`);
    console.log(`Proposals:   2 sample FypProposals (PROP-2026-001, PROP-2026-002)`);
    console.log(`Forum:       2 sample ForumPosts with nested comments`);
    console.log('\n--- Local Dev Test Credentials (Password: Password123!) ---');
    console.log(`ADMIN:    admin@smartuni.edu`);
    for (const t of teacherUsers) {
        console.log(`TEACHER:  ${t.email}`);
    }
    for (const s of studentUsers) {
        console.log(`STUDENT:  ${s.email}`);
    }
    console.log('-----------------------------------------------------------\n');
};

seed()
    .then(async () => {
        await mongoose.disconnect();
        process.exit(0);
    })
    .catch(async (error) => {
        console.error('Seed failed:', error);
        await mongoose.disconnect();
        process.exit(1);
    });
