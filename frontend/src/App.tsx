import { useState } from 'react';
import type { AuthSession, UserRole } from './types/auth';
import type {
  ActivityLog,
  Classroom,
  Department,
  ExaminationItem,
  FacultyMember,
  QuestionPaper,
  SeatAllocation,
  StudentRecord,
} from './types/erp';
import {
  INITIAL_ACTIVITIES,
  INITIAL_CLASSROOMS,
  INITIAL_DEPARTMENTS,
  INITIAL_EXAMINATIONS,
  INITIAL_FACULTY,
  INITIAL_QUESTION_PAPERS,
  INITIAL_STUDENTS,
} from './data/initialErpData';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { AdminDashboard } from './pages/AdminDashboard';
import { FacultyDashboard } from './pages/FacultyDashboard';
import { StudentDashboard } from './pages/StudentDashboard';

export function App() {
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [session, setSession] = useState<AuthSession | null>(null);

  // Centralized college ERP state shared across portals
  const [departments] = useState<Department[]>(INITIAL_DEPARTMENTS);
  const [faculty, setFaculty] = useState<FacultyMember[]>(INITIAL_FACULTY);
  const [students, setStudents] = useState<StudentRecord[]>(INITIAL_STUDENTS);
  const [examinations, setExaminations] = useState<ExaminationItem[]>(INITIAL_EXAMINATIONS);
  const [classrooms, setClassrooms] = useState<Classroom[]>(INITIAL_CLASSROOMS);
  const [seatAllocations, setSeatAllocations] = useState<SeatAllocation[]>([]);
  const [questionPapers, setQuestionPapers] = useState<QuestionPaper[]>(INITIAL_QUESTION_PAPERS);
  const [activities, setActivities] = useState<ActivityLog[]>(INITIAL_ACTIVITIES);

  const recordActivity = (
    action: string,
    actor: string,
    category: ActivityLog['category']
  ) => {
    setActivities((prev) => [
      {
        id: `ACT-${Date.now()}`,
        action,
        actor,
        timestamp: 'Just now',
        category,
      },
      ...prev,
    ]);
  };

  // Faculty handlers
  const handleAddFaculty = (member: Omit<FacultyMember, 'id'>) => {
    const id = `FAC-${Date.now().toString().slice(-4)}`;
    setFaculty((prev) => [...prev, { ...member, id }]);
    recordActivity(
      `Added faculty ${member.name} (${member.department})`,
      session?.name || 'Admin',
      'Faculty'
    );
  };

  const handleUpdateFaculty = (updated: FacultyMember) => {
    setFaculty((prev) => prev.map((f) => (f.id === updated.id ? updated : f)));
    recordActivity(
      `Updated faculty record for ${updated.name}`,
      session?.name || 'Faculty',
      'Faculty'
    );
  };

  const handleDeleteFaculty = (id: string) => {
    const target = faculty.find((f) => f.id === id);
    setFaculty((prev) => prev.filter((f) => f.id !== id));
    if (target) {
      recordActivity(
        `Removed faculty ${target.name}`,
        session?.name || 'Admin',
        'Faculty'
      );
    }
  };

  // Student handlers
  const handleAddStudent = (student: Omit<StudentRecord, 'id'>) => {
    const id = `STU-${Date.now().toString().slice(-4)}`;
    setStudents((prev) => [...prev, { ...student, id }]);
    recordActivity(
      `Added student ${student.name} (${student.prn})`,
      session?.name || 'System',
      'Student'
    );
  };

  const handleBulkAddStudents = (records: Omit<StudentRecord, 'id'>[]) => {
    const withIds: StudentRecord[] = records.map((rec, idx) => ({
      ...rec,
      id: `STU-${Date.now()}-${idx}`,
    }));
    setStudents((prev) => [...prev, ...withIds]);
    recordActivity(
      `Imported ${withIds.length} students via CSV`,
      session?.name || 'Admin',
      'Student'
    );
  };

  const handleUpdateStudent = (updated: StudentRecord) => {
    setStudents((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
    recordActivity(
      `Updated student ${updated.name} (${updated.prn})`,
      session?.name || 'System',
      'Student'
    );
  };

  const handleDeleteStudent = (id: string) => {
    const target = students.find((s) => s.id === id);
    setStudents((prev) => prev.filter((s) => s.id !== id));
    if (target) {
      recordActivity(
        `Removed student ${target.name} (${target.prn})`,
        session?.name || 'Admin',
        'Student'
      );
    }
  };

  // Examination handlers
  const handleAddExamination = (exam: Omit<ExaminationItem, 'id'>) => {
    const id = `EXM-${Date.now().toString().slice(-4)}`;
    setExaminations((prev) => [{ ...exam, id }, ...prev]);
    recordActivity(
      `Scheduled ${exam.category} exam: ${exam.subject} (${exam.semester})`,
      session?.name || 'Admin',
      'Exam'
    );
  };

  const handleAttachTimetable = (examId: string, fileName: string) => {
    setExaminations((prev) =>
      prev.map((ex) => (ex.id === examId ? { ...ex, timetablePdfName: fileName } : ex))
    );
    const target = examinations.find((ex) => ex.id === examId);
    if (target) {
      recordActivity(
        `Attached timetable ${fileName} for ${target.subject}`,
        session?.name || 'Faculty',
        'Exam'
      );
    }
  };

  const handleTogglePublishExam = (id: string) => {
    setExaminations((prev) =>
      prev.map((ex) => (ex.id === id ? { ...ex, published: !ex.published } : ex))
    );
  };

  const handleDeleteExamination = (id: string) => {
    setExaminations((prev) => prev.filter((ex) => ex.id !== id));
  };

  // Classroom & seating handlers
  const handleAddClassroom = (room: Omit<Classroom, 'id'>) => {
    const id = `CLS-${Date.now().toString().slice(-4)}`;
    setClassrooms((prev) => [...prev, { ...room, id }]);
    recordActivity(
      `Added examination hall ${room.roomNumber} (${room.capacity} seats)`,
      session?.name || 'Admin',
      'Seating'
    );
  };

  const handleSaveSeatAllocations = (
    allocations: SeatAllocation[],
    summaryLabel: string
  ) => {
    setSeatAllocations(allocations);
    recordActivity(
      `Generated ${allocations.length} seat allocations for ${summaryLabel}`,
      session?.name || 'Admin',
      'Seating'
    );
  };

  // Question Paper handlers
  const handleAddQuestionPaper = (paper: Omit<QuestionPaper, 'id'>) => {
    const id = `QP-${Date.now().toString().slice(-4)}`;
    setQuestionPapers((prev) => [{ ...paper, id }, ...prev]);
    recordActivity(
      `Uploaded question paper for ${paper.subjectName} (${paper.semester})`,
      session?.name || 'Faculty',
      'Paper'
    );
  };

  const handleTogglePublishPaper = (id: string) => {
    setQuestionPapers((prev) =>
      prev.map((qp) =>
        qp.id === id ? { ...qp, publishedToStudents: !qp.publishedToStudents } : qp
      )
    );
  };

  const handleDeleteQuestionPaper = (id: string) => {
    setQuestionPapers((prev) => prev.filter((qp) => qp.id !== id));
  };

  if (session?.role === 'admin') {
    return (
      <AdminDashboard
        session={session}
        onLogout={() => {
          setSession(null);
          setSelectedRole(null);
        }}
        departments={departments}
        faculty={faculty}
        onAddFaculty={handleAddFaculty}
        onUpdateFaculty={handleUpdateFaculty}
        onDeleteFaculty={handleDeleteFaculty}
        students={students}
        onAddStudent={handleAddStudent}
        onBulkAddStudents={handleBulkAddStudents}
        onUpdateStudent={handleUpdateStudent}
        onDeleteStudent={handleDeleteStudent}
        examinations={examinations}
        onAddExamination={handleAddExamination}
        onTogglePublishExam={handleTogglePublishExam}
        onDeleteExamination={handleDeleteExamination}
        classrooms={classrooms}
        onAddClassroom={handleAddClassroom}
        seatAllocations={seatAllocations}
        onSaveSeatAllocations={handleSaveSeatAllocations}
        onNavigateToSeatingEngine={() => {}}
        questionPapers={questionPapers}
        onAddQuestionPaper={handleAddQuestionPaper}
        onTogglePublishPaper={handleTogglePublishPaper}
        onDeleteQuestionPaper={handleDeleteQuestionPaper}
        activities={activities}
      />
    );
  }

  if (session?.role === 'faculty') {
    return (
      <FacultyDashboard
        session={session}
        onLogout={() => {
          setSession(null);
          setSelectedRole(null);
        }}
        facultyList={faculty}
        onUpdateFacultyAccount={handleUpdateFaculty}
        students={students}
        onAddStudent={handleAddStudent}
        onUpdateStudent={handleUpdateStudent}
        examinations={examinations}
        onAttachTimetable={handleAttachTimetable}
        questionPapers={questionPapers}
        onAddQuestionPaper={handleAddQuestionPaper}
      />
    );
  }

  if (session?.role === 'student') {
    return (
      <StudentDashboard
        session={session}
        onLogout={() => {
          setSession(null);
          setSelectedRole(null);
        }}
        students={students}
        examinations={examinations}
        seatAllocations={seatAllocations}
        questionPapers={questionPapers}
      />
    );
  }

  if (selectedRole) {
    return (
      <LoginPage
        role={selectedRole}
        onBackToLanding={() => setSelectedRole(null)}
        onLoginSuccess={(newSession) => setSession(newSession)}
      />
    );
  }

  return <LandingPage onSelectRole={(role) => setSelectedRole(role)} />;
}

export default App;