export type StudyTask = {
  id: string;
  title: string;
  subject: string;
  time: string;
  done: boolean;
};

export type StudentProfile = {
  name: string;
  email: string;
  className: string;
  group: string;
  examDate: string;
  target: string;
  dailyHours: string;
};

export type CommunityPost = {
  id: string;
  author: string;
  initials: string;
  time: string;
  text: string;
  likes: number;
  comments: string[];
  reported: boolean;
};

export type TutorMessage = {
  id: string;
  role: "student" | "tutor";
  text: string;
  source?: string;
  fallback?: boolean;
};

export type AdminStudent = {
  id: string;
  name: string;
  email: string;
  plan: "Free" | "Standard" | "Premium";
};

export type BankQuestion = {
  id: string;
  subject: string;
  prompt: string;
  answer: string;
};
