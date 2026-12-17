export interface TeacherPublication {
  _id: string;
  title: string;
  venue: string;
  year: number;
  summary?: string;
  coAuthors?: string;
  url?: string;
}

export interface TeacherFeaturedProject {
  _id: string;
  title: string;
  description: string;
  tags: string[];
  year: number;
  status: "Completed" | "Ongoing" | "Past FYP";
}

export interface TeacherLinks {
  googleScholar?: string;
  github?: string;
  linkedin?: string;
}

export interface Teacher {
  _id: string;
  name: string;
  department: string;
  specialization: string[];
  maxFypSlots: number;
  usedFypSlots: number;
  profilePicture?: string;
  designation?: string;
  bio?: string;
  email?: string;
  office?: string;
  officeHours?: string;
  researchInterests?: string[];
  publications?: TeacherPublication[];
  featuredProjects?: TeacherFeaturedProject[];
  links?: TeacherLinks;
}
