import { SundaySchoolClass } from './constants';

export interface Student {
  id: string;
  roll_number: number;
  full_name: string;
  school_class: string;
  sunday_school_class: SundaySchoolClass;
  parent_name: string;
  phone_number: string;
  created_at: string;
  updated_at: string;
}

export interface Attendance {
  id: string;
  student_id: string;
  attendance_date: string;
  is_present: boolean;
  created_at: string;
}

export interface Activity {
  id: string;
  student_id: string;
  term: number;
  score: number;
  created_at: string;
  updated_at: string;
}

export interface Exam {
  id: string;
  student_id: string;
  term: number;
  score: number;
  created_at: string;
  updated_at: string;
}

export interface UserRole {
  id: string;
  user_id: string;
  role: 'super_admin' | 'class_admin';
  assigned_class: SundaySchoolClass | null;
  created_at: string;
}

export interface StudentWithScores extends Student {
  attendance: Attendance[];
  activities: Activity[];
  exams: Exam[];
}

export interface TermScore {
  attendance: number;
  activities: number;
  exam: number;
  total: number;
}

export interface StudentReport {
  student: Student;
  term1: TermScore;
  term2: TermScore;
  term3: TermScore;
  grandTotal: number;
  percentage: number;
  grade: string;
  gradeLabel: string;
}
