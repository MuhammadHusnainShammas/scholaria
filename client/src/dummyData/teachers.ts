// it has dummy data for making teacher's profile

import type { Teacher } from "../types/teacher";

export const teachers: Teacher[] = [
  {
    _id: "1",
    name: "Ali Ahmed",
    department: "Software Engineering",
    specialization: ["Artificial Intelligence", "Machine Learning", "Python"],
    maxFypSlots: 5,
    usedFypSlots: 3,
    profilePicture:
      "https://tse3.mm.bing.net/th/id/OIP.i4YH9hPP_yM3nXMIQDDkQwHaLL?r=0&rs=1&pid=ImgDetMain&o=7&rm=3",
  },
  {
    _id: "2",
    name: "Sara Khan",
    department: "Computer Science",
    specialization: ["Web Development", "MERN Stack", "React"],
    maxFypSlots: 4,
    usedFypSlots: 4,
  },
  {
    _id: "3",
    name: "Usman Tariq",
    department: "Software Engineering",
    specialization: ["Game Development", "Unity", "C#"],
    maxFypSlots: 5,
    usedFypSlots: 2,
  },
  {
    _id: "4",
    name: "Ayesha Malik",
    department: "Computer Science",
    specialization: ["Data Science", "Deep Learning", "Python"],
    maxFypSlots: 3,
    usedFypSlots: 0,
  },
  {
    _id: "5",
    name: "Hamza Raza",
    department: "Information Technology",
    specialization: ["Cybersecurity", "Network Security"],
    maxFypSlots: 4,
    usedFypSlots: 4,
  },
  {
    _id: "6",
    name: "Fatima Noor",
    department: "Software Engineering",
    specialization: ["Mobile Development", "Flutter", "Dart"],
    maxFypSlots: 5,
    usedFypSlots: 1,
  },
];
