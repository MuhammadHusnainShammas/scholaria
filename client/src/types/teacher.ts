export interface Teacher {
  _id: string;
  name: string;
  department: string;
  specialization: string[];
  maxFypSlots: number;
  usedFypSlots: number;
  profilePicture?: string;
}
