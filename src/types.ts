export interface Message {
  id: string;
  text: string;
  author: string;
  timestamp: number;
  likes: number;
  likedBy: string[];
  userId: string;
  photoURL?: string;
}

export interface ScheduleItem {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD format
  type: "exam" | "event" | "holiday" | "other";
}

export interface Timetable {
  [day: string]: string[]; // Array of 7 elements corresponding to 1st to 7th periods
}

export interface Meal {
  menu: string[];
  calories: string;
  date: string;
}

export interface Notice {
  id: string;
  title: string;
  content: string;
  role: string; // e.g. "회장", "영어부장", "국어부장", "학급임원" 등
  author: string;
  timestamp: number;
  userId: string;
  important?: boolean;
}
