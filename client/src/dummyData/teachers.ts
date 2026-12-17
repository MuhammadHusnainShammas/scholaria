// it has dummy data for making teacher's profile

import type { Teacher } from "../types/teacher";

export const teachers: Teacher[] = [
  {
    _id: "1",
    name: "Ali Ahmed",
    designation: "Associate Professor",
    department: "Software Engineering",
    specialization: ["Artificial Intelligence", "Machine Learning", "Python"],
    maxFypSlots: 5,
    usedFypSlots: 3,
    profilePicture:
      "https://tse3.mm.bing.net/th/id/OIP.i4YH9hPP_yM3nXMIQDDkQwHaLL?r=0&rs=1&pid=ImgDetMain&o=7&rm=3",
    bio: "Dr. Ali Ahmed leads the Applied Intelligence Lab in the Software Engineering department. His work focuses on educational data mining, early-warning predictive modeling, and deploying reliable machine learning systems in resource-constrained campus environments.",
    email: "ali.ahmed@scholaria.edu.pk",
    office: "SE-Block, Room 204",
    officeHours: "Mon & Wed, 11:00 AM – 1:00 PM",
    researchInterests: [
      "Educational Data Mining",
      "Multi-Modal Learning",
      "Explainable AI",
      "Applied NLP",
    ],
    publications: [
      {
        _id: "pub-1",
        title:
          "Multi-Modal Student Engagement Forecasting Using LMS Telemetry",
        venue: "IEEE Transactions on Learning Technologies",
        year: 2025,
        summary:
          "Combines clickstream, attendance, and assessment signals to flag at-risk undergraduates six weeks before finals.",
        coAuthors: "A. Ahmed, S. Tariq",
        url: "https://scholar.google.com",
      },
      {
        _id: "pub-2",
        title:
          "Lightweight Transformer Distillation for Low-Resource Urdu Text Classification",
        venue: "ACM Computing Surveys",
        year: 2024,
        summary:
          "Demonstrates 3.2x inference speedup with under 1.5% accuracy drop on academic feedback corpora.",
        coAuthors: "A. Ahmed, M. Bilal",
      },
    ],
    featuredProjects: [
      {
        _id: "fp-1",
        title: "CampusPulse Early Intervention Engine",
        description:
          "Real-time analytics dashboard helping academic advisors identify struggling students early in the semester.",
        tags: ["Python", "PyTorch", "FastAPI", "React"],
        year: 2025,
        status: "Past FYP",
      },
      {
        _id: "fp-2",
        title: "Urdu Handwritten Exam Digitizer",
        description:
          "OCR pipeline converting scanned handwritten answer sheets into searchable structured text.",
        tags: ["Computer Vision", "TensorFlow", "OpenCV"],
        year: 2024,
        status: "Completed",
      },
    ],
    links: {
      googleScholar: "https://scholar.google.com",
      github: "https://github.com",
      linkedin: "https://linkedin.com",
    },
  },
  {
    _id: "2",
    name: "Sara Khan",
    designation: "Assistant Professor",
    department: "Computer Science",
    specialization: ["Web Development", "MERN Stack", "React"],
    maxFypSlots: 4,
    usedFypSlots: 4,
    bio: "Sara Khan specializes in modern full-stack web architectures, real-time collaborative systems, and developer tooling.",
    email: "sara.khan@scholaria.edu.pk",
    office: "CS-Block, Room 112",
    officeHours: "Tue & Thu, 2:00 PM – 4:00 PM",
    researchInterests: ["Collaborative Web Apps", "WebAssembly", "UX Systems"],
    featuredProjects: [
      {
        _id: "fp-3",
        title: "LiveLab Code Review Workspace",
        description:
          "Browser-based collaborative code review tool tailored for undergraduate programming labs.",
        tags: ["React", "TypeScript", "WebSockets", "Node.js"],
        year: 2025,
        status: "Ongoing",
      },
    ],
  },
  {
    _id: "3",
    name: "Usman Tariq",
    designation: "Lecturer",
    department: "Software Engineering",
    specialization: ["Game Development", "Unity", "C#"],
    maxFypSlots: 5,
    usedFypSlots: 2,
    email: "usman.tariq@scholaria.edu.pk",
    office: "SE-Block, Room 108",
  },
  {
    _id: "4",
    name: "Ayesha Malik",
    designation: "Associate Professor",
    department: "Computer Science",
    specialization: ["Data Science", "Deep Learning", "Python"],
    maxFypSlots: 3,
    usedFypSlots: 0,
    bio: "Dr. Ayesha Malik researches medical imaging diagnostics, self-supervised representation learning, and scalable data pipelines.",
    email: "ayesha.malik@scholaria.edu.pk",
    office: "CS-Block, Room 305",
    officeHours: "Mon & Fri, 10:00 AM – 12:00 PM",
    researchInterests: [
      "Medical Image Analysis",
      "Self-Supervised Learning",
      "Data Engineering",
    ],
    publications: [
      {
        _id: "pub-3",
        title: "Self-Supervised Chest X-Ray Screening in Low-Label Regimes",
        venue: "MICCAI Workshop",
        year: 2025,
        summary:
          "Pretraining strategy reducing labeled radiology requirements by 60% while preserving sensitivity.",
        coAuthors: "A. Malik, H. Raza",
        url: "https://scholar.google.com",
      },
    ],
    featuredProjects: [
      {
        _id: "fp-4",
        title: "MedAssist Triage Assistant",
        description:
          "Clinical decision-support prototype prioritizing urgent radiology scans.",
        tags: ["Python", "PyTorch", "MONAI"],
        year: 2025,
        status: "Past FYP",
      },
    ],
    links: {
      googleScholar: "https://scholar.google.com",
      linkedin: "https://linkedin.com",
    },
  },
  {
    _id: "5",
    name: "Hamza Raza",
    designation: "Assistant Professor",
    department: "Information Technology",
    specialization: ["Cybersecurity", "Network Security"],
    maxFypSlots: 4,
    usedFypSlots: 4,
    email: "hamza.raza@scholaria.edu.pk",
    office: "IT-Block, Room 210",
  },
  {
    _id: "6",
    name: "Fatima Noor",
    designation: "Assistant Professor",
    department: "Software Engineering",
    specialization: ["Mobile Development", "Flutter", "Dart"],
    maxFypSlots: 5,
    usedFypSlots: 1,
    bio: "Fatima Noor focuses on cross-platform mobile engineering, offline-first architectures, and accessible mobile interfaces.",
    email: "fatima.noor@scholaria.edu.pk",
    office: "SE-Block, Room 119",
    officeHours: "Wed & Thu, 1:00 PM – 3:00 PM",
    researchInterests: [
      "Mobile Accessibility",
      "Offline-First Sync",
      "Human-Computer Interaction",
    ],
  },
];
