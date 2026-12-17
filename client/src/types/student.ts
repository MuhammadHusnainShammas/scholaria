export type InvitationStatus = "PENDING" | "ACCEPTED" | "REJECTED";

export interface Student {
  _id: string;
  name: string;
  rollNumber: string;
  program: string;
  semester: number;
  section: string;
  profilePicture?: string;
  isFypEligible: boolean;
  hasExistingGroup: boolean;
  hasAcceptedFyp: boolean;
}

export interface GroupMember {
  student: Student;
  role: "LEADER" | "MEMBER";
  invitationStatus: InvitationStatus;
}

export interface ProposalGroup {
  leader: Student;
  members: GroupMember[];
}
