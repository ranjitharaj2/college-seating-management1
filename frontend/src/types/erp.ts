export interface Department {
  id: string;
  code: string;
  name: string;
}

export interface FacultyMember {
  id: string;
  facultyId: string;
  name: string;
  department: string;
  email: string;
  phone: string;
  username: string;
  password: string;
  status: 'Active' | 'Inactive';
  requiresPasswordChange: boolean;
}

export interface StudentRecord {
  id: string;
  prn: string;
  name: string;
  department: string;
  admissionYear: string;
  semester: 'S1' | 'S2' | 'S3' | 'S4' | 'S5' | 'S6';
  studentClass: string;
  password: string;
}

export interface ExaminationItem {
  id: string;
  category: 'Series' | 'Main';
  seriesType?: 'First Series Examination' | 'Second Series Examination';
  scheme?: string; // e.g., '2015 Scheme', '2020 Scheme'
  examName: string;
  date: string;
  time: string;
  subject: string;
  subjectCode: string;
  semester: 'S1' | 'S2' | 'S3' | 'S4' | 'S5' | 'S6';
  department: string;
  timetablePdfName?: string;
  timetablePdfUrl?: string;
  published: boolean;
}

export interface Classroom {
  id: string;
  roomNumber: string;
  block: string;
  rows: number;
  benchesPerRow: number;
  seatsPerBench: number;
  capacity: number;
}

export interface SeatAllocation {
  id: string;
  examId: string;
  classroomId: string;
  roomNumber: string;
  row: number;
  column: number; // bench column across row
  benchNumber: number;
  seatNumber: number;
  studentPrn: string;
  studentName: string;
  department: string;
  semester: string;
  studentClass: string;
}

export interface QuestionPaper {
  id: string;
  department: string;
  semester: 'S1' | 'S2' | 'S3' | 'S4' | 'S5' | 'S6';
  examType: string;
  subjectName: string;
  subjectCode: string;
  scheme: string;
  examDate: string;
  uploadDate: string;
  uploadedBy: string;
  fileName: string;
  fileUrl?: string;
  publishedToStudents: boolean;
}

export interface ActivityLog {
  id: string;
  action: string;
  actor: string;
  timestamp: string;
  category: 'Faculty' | 'Student' | 'Exam' | 'Seating' | 'Paper';
}