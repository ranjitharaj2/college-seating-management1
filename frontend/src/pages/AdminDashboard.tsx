import React, { useMemo, useState } from 'react';
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  CalendarDays,
  Grid,
  FileText,
  Bell,
  LogOut,
  Building2,
  Plus,
  Search,
  Edit3,
  Trash2,
  Upload,
  CheckCircle2,
  XCircle,
  X,
  Menu,
  ArrowUpRight,
  Clock,
} from 'lucide-react';
import { SeatingArrangementView } from '../components/SeatingArrangementView';
import type { AuthSession } from '../types/auth';
import type {
  ActivityLog,
  Classroom,
  Department,
  ExaminationItem,
  FacultyMember,
  QuestionPaper,
  SeatAllocation,
  StudentRecord,
} from '../types/erp';

type AdminSection =
  | 'overview'
  | 'faculty'
  | 'students'
  | 'examinations'
  | 'seating'
  | 'papers';

interface AdminDashboardProps {
  session: AuthSession;
  onLogout: () => void;
  departments: Department[];
  faculty: FacultyMember[];
  onAddFaculty: (member: Omit<FacultyMember, 'id'>) => void;
  onUpdateFaculty: (member: FacultyMember) => void;
  onDeleteFaculty: (id: string) => void;
  students: StudentRecord[];
  onAddStudent: (student: Omit<StudentRecord, 'id'>) => void;
  onBulkAddStudents: (records: Omit<StudentRecord, 'id'>[]) => void;
  onUpdateStudent: (student: StudentRecord) => void;
  onDeleteStudent: (id: string) => void;
  examinations: ExaminationItem[];
  onAddExamination: (exam: Omit<ExaminationItem, 'id'>) => void;
  onTogglePublishExam: (id: string) => void;
  onDeleteExamination: (id: string) => void;
  classrooms: Classroom[];
  onAddClassroom: (room: Omit<Classroom, 'id'>) => void;
  seatAllocations: SeatAllocation[];
  onSaveSeatAllocations: (allocations: SeatAllocation[], summaryLabel: string) => void;
  onNavigateToSeatingEngine: () => void;
  questionPapers: QuestionPaper[];
  onAddQuestionPaper: (paper: Omit<QuestionPaper, 'id'>) => void;
  onTogglePublishPaper: (id: string) => void;
  onDeleteQuestionPaper: (id: string) => void;
  activities: ActivityLog[];
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  session,
  onLogout,
  departments,
  faculty,
  onAddFaculty,
  onUpdateFaculty,
  onDeleteFaculty,
  students,
  onAddStudent,
  onBulkAddStudents,
  onUpdateStudent,
  onDeleteStudent,
  examinations,
  onAddExamination,
  onTogglePublishExam,
  onDeleteExamination,
  classrooms,
  onAddClassroom,
  seatAllocations,
  onSaveSeatAllocations,
  onNavigateToSeatingEngine,
  questionPapers,
  onAddQuestionPaper,
  onTogglePublishPaper,
  onDeleteQuestionPaper,
  activities,
}) => {
  const [activeSection, setActiveSection] = useState<AdminSection>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  // ---------------- Faculty State ----------------
  const [facultySearch, setFacultySearch] = useState('');
  const [facultyDeptFilter, setFacultyDeptFilter] = useState('ALL');
  const [facultyModalOpen, setFacultyModalOpen] = useState(false);
  const [editingFaculty, setEditingFaculty] = useState<FacultyMember | null>(null);
  const [facIdInput, setFacIdInput] = useState('');
  const [facNameInput, setFacNameInput] = useState('');
  const [facDeptInput, setFacDeptInput] = useState(departments[0]?.name || 'Computer Engineering');
  const [facEmailInput, setFacEmailInput] = useState('');
  const [facPhoneInput, setFacPhoneInput] = useState('');
  const [facUsernameInput, setFacUsernameInput] = useState('');
  const [facPasswordInput, setFacPasswordInput] = useState('Faculty@123');
  const [facStatusInput, setFacStatusInput] = useState<'Active' | 'Inactive'>('Active');

  const openAddFaculty = () => {
    setEditingFaculty(null);
    setFacIdInput(`POLY-0${faculty.length + 1}`);
    setFacNameInput('');
    setFacDeptInput(departments[0]?.name || 'Computer Engineering');
    setFacEmailInput('');
    setFacPhoneInput('');
    setFacUsernameInput('');
    setFacPasswordInput('Faculty@123');
    setFacStatusInput('Active');
    setFacultyModalOpen(true);
  };

  const openEditFaculty = (member: FacultyMember) => {
    setEditingFaculty(member);
    setFacIdInput(member.facultyId);
    setFacNameInput(member.name);
    setFacDeptInput(member.department);
    setFacEmailInput(member.email);
    setFacPhoneInput(member.phone);
    setFacUsernameInput(member.username);
    setFacPasswordInput(member.password);
    setFacStatusInput(member.status);
    setFacultyModalOpen(true);
  };

  const handleSaveFaculty = (e: React.FormEvent) => {
    e.preventDefault();
    if (!facNameInput.trim() || !facUsernameInput.trim() || !facEmailInput.trim()) {
      notify('Please fill in Faculty Name, Email, and Username.');
      return;
    }

    if (editingFaculty) {
      onUpdateFaculty({
        ...editingFaculty,
        facultyId: facIdInput.trim() || editingFaculty.facultyId,
        name: facNameInput.trim(),
        department: facDeptInput,
        email: facEmailInput.trim(),
        phone: facPhoneInput.trim(),
        username: facUsernameInput.trim(),
        password: facPasswordInput.trim() || editingFaculty.password,
        status: facStatusInput,
      });
      notify(`Updated faculty record for ${facNameInput.trim()}.`);
    } else {
      onAddFaculty({
        facultyId: facIdInput.trim() || `FAC-${Date.now().toString().slice(-4)}`,
        name: facNameInput.trim(),
        department: facDeptInput,
        email: facEmailInput.trim(),
        phone: facPhoneInput.trim(),
        username: facUsernameInput.trim(),
        password: facPasswordInput.trim() || 'Faculty@123',
        status: facStatusInput,
        requiresPasswordChange: true,
      });
      notify(`Added faculty member ${facNameInput.trim()}.`);
    }
    setFacultyModalOpen(false);
  };

  const filteredFaculty = useMemo(() => {
    return faculty.filter((f) => {
      const matchesDept = facultyDeptFilter === 'ALL' || f.department === facultyDeptFilter;
      const q = facultySearch.trim().toLowerCase();
      const matchesQuery =
        !q ||
        f.name.toLowerCase().includes(q) ||
        f.username.toLowerCase().includes(q) ||
        f.facultyId.toLowerCase().includes(q);
      return matchesDept && matchesQuery;
    });
  }, [faculty, facultyDeptFilter, facultySearch]);

  const facultyByDept = useMemo(() => {
    const grouped: Record<string, FacultyMember[]> = {};
    for (const member of filteredFaculty) {
      if (!grouped[member.department]) grouped[member.department] = [];
      grouped[member.department].push(member);
    }
    return grouped;
  }, [filteredFaculty]);

  // ---------------- Student State ----------------
  const [studentSearch, setStudentSearch] = useState('');
  const [studentDeptFilter, setStudentDeptFilter] = useState('ALL');
  const [studentSemFilter, setStudentSemFilter] = useState('ALL');
  const [studentClassFilter, setStudentClassFilter] = useState('ALL');
  const [studentModalOpen, setStudentModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<StudentRecord | null>(null);
  const [stuPrnInput, setStuPrnInput] = useState('');
  const [stuNameInput, setStuNameInput] = useState('');
  const [stuDeptInput, setStuDeptInput] = useState(departments[0]?.name || 'Computer Engineering');
  const [stuYearInput, setStuYearInput] = useState('2024');
  const [stuSemInput, setStuSemInput] = useState<StudentRecord['semester']>('S4');
  const [stuClassInput, setStuClassInput] = useState('CE-A');
  const [stuPasswordInput, setStuPasswordInput] = useState('Student@123');
  const [bulkStatusMsg, setBulkStatusMsg] = useState('');

  const openAddStudent = () => {
    setEditingStudent(null);
    setStuPrnInput('');
    setStuNameInput('');
    setStuDeptInput(departments[0]?.name || 'Computer Engineering');
    setStuYearInput('2024');
    setStuSemInput('S4');
    setStuClassInput('CE-A');
    setStuPasswordInput('Student@123');
    setStudentModalOpen(true);
  };

  const openEditStudent = (stu: StudentRecord) => {
    setEditingStudent(stu);
    setStuPrnInput(stu.prn);
    setStuNameInput(stu.name);
    setStuDeptInput(stu.department);
    setStuYearInput(stu.admissionYear);
    setStuSemInput(stu.semester);
    setStuClassInput(stu.studentClass);
    setStuPasswordInput(stu.password);
    setStudentModalOpen(true);
  };

  const handleSaveStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stuPrnInput.trim() || !stuNameInput.trim()) {
      notify('Please enter both Student PRN and Name.');
      return;
    }

    if (editingStudent) {
      onUpdateStudent({
        ...editingStudent,
        prn: stuPrnInput.trim(),
        name: stuNameInput.trim(),
        department: stuDeptInput,
        admissionYear: stuYearInput.trim() || '2024',
        semester: stuSemInput,
        studentClass: stuClassInput.trim() || 'GEN-A',
        password: stuPasswordInput.trim() || editingStudent.password,
      });
      notify(`Updated student ${stuNameInput.trim()} (${stuPrnInput.trim()}).`);
    } else {
      onAddStudent({
        prn: stuPrnInput.trim(),
        name: stuNameInput.trim(),
        department: stuDeptInput,
        admissionYear: stuYearInput.trim() || '2024',
        semester: stuSemInput,
        studentClass: stuClassInput.trim() || 'GEN-A',
        password: stuPasswordInput.trim() || 'Student@123',
      });
      notify(`Added student ${stuNameInput.trim()} (${stuPrnInput.trim()}).`);
    }
    setStudentModalOpen(false);
  };

  // CSV bulk upload parser: PRN,Name,Department,AdmissionYear,Semester,Class
  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = String(event.target?.result || '');
      const lines = text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);

      if (lines.length === 0) {
        setBulkStatusMsg('Uploaded file was empty.');
        return;
      }

      const parsed: Omit<StudentRecord, 'id'>[] = [];
      let skipped = 0;

      lines.forEach((line, idx) => {
        const cols = line.split(',').map((c) => c.trim());
        if (idx === 0 && cols[0]?.toLowerCase() === 'prn') return;

        const [prnVal, nameVal, deptVal, yearVal, semVal, classVal] = cols;
        if (!prnVal || !nameVal) {
          skipped += 1;
          return;
        }

        const validSems: StudentRecord['semester'][] = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6'];
        const normalizedSem = validSems.includes(semVal as StudentRecord['semester'])
          ? (semVal as StudentRecord['semester'])
          : 'S4';

        parsed.push({
          prn: prnVal,
          name: nameVal,
          department: deptVal || 'Computer Engineering',
          admissionYear: yearVal || '2024',
          semester: normalizedSem,
          studentClass: classVal || 'GEN-A',
          password: 'Student@123',
        });
      });

      if (parsed.length > 0) {
        onBulkAddStudents(parsed);
        setBulkStatusMsg(
          `Imported ${parsed.length} student(s) from ${file.name}${skipped > 0 ? ` (${skipped} invalid row(s) skipped)` : ''}.`
        );
        notify(`Bulk imported ${parsed.length} students.`);
      } else {
        setBulkStatusMsg('No valid student rows found. Format: PRN,Name,Department,Year,Semester,Class');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const uniqueClasses = useMemo(() => {
    return Array.from(new Set(students.map((s) => s.studentClass))).sort();
  }, [students]);

  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      const matchesDept = studentDeptFilter === 'ALL' || s.department === studentDeptFilter;
      const matchesSem = studentSemFilter === 'ALL' || s.semester === studentSemFilter;
      const matchesClass = studentClassFilter === 'ALL' || s.studentClass === studentClassFilter;
      const q = studentSearch.trim().toLowerCase();
      const matchesQuery =
        !q || s.name.toLowerCase().includes(q) || s.prn.toLowerCase().includes(q);
      return matchesDept && matchesSem && matchesClass && matchesQuery;
    });
  }, [students, studentDeptFilter, studentSemFilter, studentClassFilter, studentSearch]);

  // ---------------- Examination State ----------------
  const [examCategoryFilter, setExamCategoryFilter] = useState<'ALL' | 'Series' | 'Main'>('ALL');
  const [examModalOpen, setExamModalOpen] = useState(false);
  const [examCategory, setExamCategory] = useState<'Series' | 'Main'>('Series');
  const [examSeriesType, setExamSeriesType] =
    useState<NonNullable<ExaminationItem['seriesType']>>('First Series Examination');
  const [examScheme, setExamScheme] = useState('2020 Scheme');
  const [examName] = useState('');
  const [examDate, setExamDate] = useState('2026-12-20');
  const [examTime, setExamTime] = useState('09:30 AM - 11:30 AM');
  const [examSubject, setExamSubject] = useState('');
  const [examSubjectCode, setExamSubjectCode] = useState('');
  const [examSemester, setExamSemester] = useState<ExaminationItem['semester']>('S4');
  const [examDepartment, setExamDepartment] = useState(
    departments[0]?.name || 'Computer Engineering'
  );
  const [examPdfName, setExamPdfName] = useState('');
  const [examPublished, setExamPublished] = useState(true);

  const handleCreateExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!examSubject.trim() || !examDate.trim()) {
      notify('Please enter Examination Subject and Date.');
      return;
    }

    onAddExamination({
      category: examCategory,
      seriesType: examCategory === 'Series' ? examSeriesType : undefined,
      scheme: examCategory === 'Main' ? examScheme : undefined,
      examName:
        examName.trim() ||
        (examCategory === 'Series'
          ? `${examSeriesType} - ${examSemester}`
          : `Board Main Examination (${examScheme}) - ${examSemester}`),
      date: examDate,
      time: examTime.trim() || '09:30 AM - 12:30 PM',
      subject: examSubject.trim(),
      subjectCode: examSubjectCode.trim() || '4000',
      semester: examSemester,
      department: examDepartment,
      timetablePdfName: examPdfName || 'Exam_Timetable.pdf',
      published: examPublished,
    });
    notify(`Created ${examCategory} examination: ${examSubject.trim()}.`);
    setExamModalOpen(false);
    setExamSubject('');
    setExamSubjectCode('');
    setExamPdfName('');
  };

  const filteredExams = useMemo(() => {
    if (examCategoryFilter === 'ALL') return examinations;
    return examinations.filter((ex) => ex.category === examCategoryFilter);
  }, [examinations, examCategoryFilter]);

  // ---------------- Question Papers State ----------------
  const [qpModalOpen, setQpModalOpen] = useState(false);
  const [qpDept, setQpDept] = useState(departments[0]?.name || 'Computer Engineering');
  const [qpSem, setQpSem] = useState<QuestionPaper['semester']>('S4');
  const [qpExamType, setQpExamType] = useState('First Series Examination');
  const [qpSubject, setQpSubject] = useState('');
  const [qpCode, setQpCode] = useState('');
  const [qpScheme, setQpScheme] = useState('2020 Scheme');
  const [qpExamDate, setQpExamDate] = useState('2026-12-18');
  const [qpFileName, setQpFileName] = useState('');
  const [qpPublish, setQpPublish] = useState(true);

  const handleCreatePaper = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qpSubject.trim()) {
      notify('Please enter the Subject Name for the question paper.');
      return;
    }
    onAddQuestionPaper({
      department: qpDept,
      semester: qpSem,
      examType: qpExamType,
      subjectName: qpSubject.trim(),
      subjectCode: qpCode.trim() || '4099',
      scheme: qpScheme,
      examDate: qpExamDate,
      uploadDate: new Date().toISOString().slice(0, 10),
      uploadedBy: session.name,
      fileName: qpFileName || `QP_${qpCode || 'SUBJ'}_${qpSem}.pdf`,
      publishedToStudents: qpPublish,
    });
    notify(`Uploaded question paper for ${qpSubject.trim()}.`);
    setQpModalOpen(false);
    setQpSubject('');
    setQpCode('');
    setQpFileName('');
  };

  const navItems: { id: AdminSection; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Dashboard Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'faculty', label: 'Faculty Management', icon: <Users className="w-4 h-4" /> },
    { id: 'students', label: 'Student Management', icon: <GraduationCap className="w-4 h-4" /> },
    { id: 'examinations', label: 'Examination Management', icon: <CalendarDays className="w-4 h-4" /> },
    { id: 'seating', label: 'Seating Arrangement', icon: <Grid className="w-4 h-4" /> },
    { id: 'papers', label: 'Question Papers', icon: <FileText className="w-4 h-4" /> },
  ];

  const totalClassroomCapacity = classrooms.reduce((sum, c) => sum + c.capacity, 0);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 flex flex-col">
      {/* Top Institutional Header */}
      <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30">
        <div className="px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-[11px] uppercase tracking-wider text-blue-300 font-semibold hidden sm:block">
                Administrator Control Center
              </span>
              <h1 className="text-sm sm:text-base font-bold leading-tight">
                College Examination Management and Seating Arrangement System
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-4">
            {/* Notifications Button */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowNotifications((prev) => !prev)}
                className="relative p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                <span className="w-2 h-2 rounded-full bg-blue-400 absolute top-1.5 right-1.5" />
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-white text-slate-800 rounded-2xl shadow-xl border border-slate-200 p-4 z-50">
                  <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-slate-100">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                      Recent Exam Cell Alerts
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowNotifications(false)}
                      className="text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <ul className="space-y-2.5 text-xs">
                    {activities.slice(0, 3).map((act) => (
                      <li key={act.id} className="p-2 rounded-lg bg-slate-50">
                        <p className="font-medium text-slate-800">{act.action}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5">{act.timestamp}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Profile Badge */}
            <div className="hidden md:flex items-center gap-2.5 bg-slate-800/90 px-3 py-1.5 rounded-xl border border-slate-700">
              <div className="w-7 h-7 rounded-lg bg-blue-600 text-white text-xs font-bold flex items-center justify-center">
                {session.name.charAt(0)}
              </div>
              <div className="text-left">
                <p className="text-xs font-semibold text-white leading-none">{session.name}</p>
                <p className="text-[10px] text-blue-300 mt-0.5">Controller / Admin</p>
              </div>
            </div>

            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl border border-slate-700 flex items-center gap-2.5 text-xs sm:text-sm">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Layout with Sidebar + Content */}
      <div className="flex-1 flex relative">
        {/* Sidebar */}
        <aside
          className={`${
            mobileMenuOpen ? 'block fixed inset-y-0 left-0 top-16 z-40 w-64' : 'hidden'
          } lg:block lg:w-64 bg-white border-r border-slate-200 shrink-0`}
        >
          <div className="p-4 space-y-1.5">
            <p className="px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Navigation Menu
            </p>
            {navItems.map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveSection(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Main Content Panel */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {/* ---------------- 1. DASHBOARD OVERVIEW ---------------- */}
          {activeSection === 'overview' && (
            <div className="space-y-7">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Administrator Overview</h2>
                <p className="text-sm text-slate-600 mt-1">
                  Real-time summary of academic staff, registered candidates, examinations, and seating capacity.
                </p>
              </div>

              {/* Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Total Faculty
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
                      <Users className="w-5 h-5" />
                    </div>
                  </div>
                  <p className="text-3xl font-extrabold text-slate-900">{faculty.length}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    Across {departments.length} polytechnic departments
                  </p>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Total Students
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
                      <GraduationCap className="w-5 h-5" />
                    </div>
                  </div>
                  <p className="text-3xl font-extrabold text-slate-900">{students.length}</p>
                  <p className="text-xs text-slate-500 mt-1">Verified PRN candidate records</p>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Scheduled Examinations
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
                      <CalendarDays className="w-5 h-5" />
                    </div>
                  </div>
                  <p className="text-3xl font-extrabold text-slate-900">{examinations.length}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    Series &amp; Board Main examinations
                  </p>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Allocated Seats
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                      <Grid className="w-5 h-5" />
                    </div>
                  </div>
                  <p className="text-3xl font-extrabold text-slate-900">
                    {seatAllocations.length}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {totalClassroomCapacity} total seats across {classrooms.length} halls
                  </p>
                </div>
              </div>

              {/* Recent Activities & Quick Actions */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                      <Clock className="w-4 h-4 text-blue-700" />
                      <span>Recent Activities</span>
                    </h3>
                    <span className="text-xs text-slate-500">Latest audit log</span>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {activities.map((act) => (
                      <div key={act.id} className="py-3 flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-medium text-slate-800">{act.action}</p>
                          <p className="text-xs text-slate-500 mt-0.5">By {act.actor}</p>
                        </div>
                        <span className="text-xs text-slate-400 shrink-0">{act.timestamp}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 mb-2">Quick Operations</h3>
                    <p className="text-xs text-slate-600 mb-4">
                      Jump directly to core examination cell workflows.
                    </p>
                    <div className="space-y-2.5">
                      <button
                        type="button"
                        onClick={() => setActiveSection('examinations')}
                        className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-200 text-xs font-semibold text-slate-800 transition-colors cursor-pointer"
                      >
                        <span>Schedule Series / Main Exam</span>
                        <ArrowUpRight className="w-4 h-4 text-blue-700" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveSection('seating');
                          onNavigateToSeatingEngine();
                        }}
                        className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-200 text-xs font-semibold text-slate-800 transition-colors cursor-pointer"
                      >
                        <span>Configure Hall Seating</span>
                        <ArrowUpRight className="w-4 h-4 text-blue-700" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveSection('students')}
                        className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-200 text-xs font-semibold text-slate-800 transition-colors cursor-pointer"
                      >
                        <span>Import Students via CSV</span>
                        <ArrowUpRight className="w-4 h-4 text-blue-700" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ---------------- 2. FACULTY MANAGEMENT ---------------- */}
          {activeSection === 'faculty' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">Faculty Management</h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Add, edit, remove, and filter academic staff grouped by department.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openAddFaculty}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-blue-800 text-white text-sm font-semibold shadow-sm cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Faculty</span>
                </button>
              </div>

              {/* Search & Department Filter */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={facultySearch}
                    onChange={(e) => setFacultySearch(e.target.value)}
                    placeholder="Search faculty by name, username, or ID..."
                    className="w-full pl-10 pr-3.5 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:border-blue-600"
                  />
                </div>
                <select
                  value={facultyDeptFilter}
                  onChange={(e) => setFacultyDeptFilter(e.target.value)}
                  className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white outline-none focus:border-blue-600"
                >
                  <option value="ALL">All Departments</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.name}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Grouped by Department */}
              {Object.keys(facultyByDept).length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
                  No faculty records match your current search or filter.
                </div>
              ) : (
                <div className="space-y-6">
                  {Object.entries(facultyByDept).map(([deptName, members]) => (
                    <div
                      key={deptName}
                      className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden"
                    >
                      <div className="bg-slate-50 px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
                        <h3 className="text-sm font-bold text-slate-900">{deptName}</h3>
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-50 text-blue-800 border border-blue-200">
                          {members.length} Staff
                        </span>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-sm">
                          <thead>
                            <tr className="border-b border-slate-100 text-xs uppercase tracking-wider text-slate-500">
                              <th className="py-3 px-5">Faculty ID</th>
                              <th className="py-3 px-5">Name</th>
                              <th className="py-3 px-5">Username</th>
                              <th className="py-3 px-5">Contact</th>
                              <th className="py-3 px-5">Status</th>
                              <th className="py-3 px-5 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {members.map((m) => (
                              <tr key={m.id} className="hover:bg-slate-50/70">
                                <td className="py-3 px-5 font-mono text-xs text-slate-600">
                                  {m.facultyId}
                                </td>
                                <td className="py-3 px-5 font-semibold text-slate-900">{m.name}</td>
                                <td className="py-3 px-5 font-mono text-xs text-blue-800">
                                  {m.username}
                                </td>
                                <td className="py-3 px-5 text-xs text-slate-600">
                                  <div>{m.email}</div>
                                  <div>{m.phone}</div>
                                </td>
                                <td className="py-3 px-5">
                                  <span
                                    className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                                      m.status === 'Active'
                                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                        : 'bg-slate-100 text-slate-600 border border-slate-200'
                                    }`}
                                  >
                                    {m.status}
                                  </span>
                                </td>
                                <td className="py-3 px-5 text-right">
                                  <div className="inline-flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() => openEditFaculty(m)}
                                      className="p-1.5 rounded-lg text-slate-600 hover:bg-blue-50 hover:text-blue-700 cursor-pointer"
                                      title="Edit Faculty"
                                    >
                                      <Edit3 className="w-4 h-4" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        onDeleteFaculty(m.id);
                                        notify(`Removed faculty ${m.name}.`);
                                      }}
                                      className="p-1.5 rounded-lg text-slate-600 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                                      title="Remove Faculty"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ---------------- 3. STUDENT MANAGEMENT ---------------- */}
          {activeSection === 'students' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">Student Management</h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Add individual students, import bulk CSV records, and filter by PRN, department, semester, or class.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 text-sm font-semibold shadow-sm cursor-pointer">
                    <Upload className="w-4 h-4 text-blue-700" />
                    <span>Bulk CSV Upload</span>
                    <input
                      type="file"
                      accept=".csv,text/csv"
                      onChange={handleCsvUpload}
                      className="hidden"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={openAddStudent}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-blue-800 text-white text-sm font-semibold shadow-sm cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Student</span>
                  </button>
                </div>
              </div>

              {bulkStatusMsg && (
                <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-xs sm:text-sm flex items-center justify-between">
                  <span>{bulkStatusMsg}</span>
                  <button
                    type="button"
                    onClick={() => setBulkStatusMsg('')}
                    className="text-blue-700 hover:text-blue-900 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Filters */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    placeholder="Search PRN or student name..."
                    className="w-full pl-10 pr-3.5 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:border-blue-600"
                  />
                </div>

                <select
                  value={studentDeptFilter}
                  onChange={(e) => setStudentDeptFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white outline-none focus:border-blue-600"
                >
                  <option value="ALL">All Departments</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.name}>
                      {d.name}
                    </option>
                  ))}
                </select>

                <select
                  value={studentSemFilter}
                  onChange={(e) => setStudentSemFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white outline-none focus:border-blue-600"
                >
                  <option value="ALL">All Semesters (S1–S6)</option>
                  {(['S1', 'S2', 'S3', 'S4', 'S5', 'S6'] as const).map((sem) => (
                    <option key={sem} value={sem}>
                      {sem}
                    </option>
                  ))}
                </select>

                <select
                  value={studentClassFilter}
                  onChange={(e) => setStudentClassFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white outline-none focus:border-blue-600"
                >
                  <option value="ALL">All Classes</option>
                  {uniqueClasses.map((cls) => (
                    <option key={cls} value={cls}>
                      {cls}
                    </option>
                  ))}
                </select>
              </div>

              {/* Students Table */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-800">
                    Showing {filteredStudents.length} of {students.length} Students
                  </span>
                  <span className="text-slate-500">
                    CSV format: PRN,Name,Department,AdmissionYear,Semester,Class
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-slate-100 text-xs uppercase tracking-wider text-slate-500">
                        <th className="py-3 px-5">PRN</th>
                        <th className="py-3 px-5">Student Name</th>
                        <th className="py-3 px-5">Department</th>
                        <th className="py-3 px-5">Semester</th>
                        <th className="py-3 px-5">Class</th>
                        <th className="py-3 px-5">Year</th>
                        <th className="py-3 px-5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredStudents.map((stu) => (
                        <tr key={stu.id} className="hover:bg-slate-50/70">
                          <td className="py-3 px-5 font-mono text-xs font-semibold text-slate-800">
                            {stu.prn}
                          </td>
                          <td className="py-3 px-5 font-semibold text-slate-900">{stu.name}</td>
                          <td className="py-3 px-5 text-xs text-slate-600">{stu.department}</td>
                          <td className="py-3 px-5">
                            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-800 border border-indigo-200">
                              {stu.semester}
                            </span>
                          </td>
                          <td className="py-3 px-5 text-xs font-medium text-slate-700">
                            {stu.studentClass}
                          </td>
                          <td className="py-3 px-5 text-xs text-slate-600">{stu.admissionYear}</td>
                          <td className="py-3 px-5 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => openEditStudent(stu)}
                                className="p-1.5 rounded-lg text-slate-600 hover:bg-blue-50 hover:text-blue-700 cursor-pointer"
                                title="Edit Student"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteStudent(stu.id);
                                  notify(`Removed student ${stu.name}.`);
                                }}
                                className="p-1.5 rounded-lg text-slate-600 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                                title="Remove Student"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ---------------- 4. EXAMINATION MANAGEMENT ---------------- */}
          {activeSection === 'examinations' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">Examination Management</h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Schedule Series Examinations (First &amp; Second Series) and Board Main Examinations (2015 Scheme, 2020 Scheme, etc.).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setExamModalOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-blue-800 text-white text-sm font-semibold shadow-sm cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create Examination</span>
                </button>
              </div>

              {/* Category Filter Tabs */}
              <div className="flex flex-wrap gap-2">
                {(['ALL', 'Series', 'Main'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setExamCategoryFilter(tab)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider border transition-colors cursor-pointer ${
                      examCategoryFilter === tab
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {tab === 'ALL'
                      ? 'All Examinations'
                      : tab === 'Series'
                      ? 'Series Examination (1st & 2nd)'
                      : 'Main Examination (Schemes)'}
                  </button>
                ))}
              </div>

              {/* Examinations List */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                        <th className="py-3.5 px-5">Type / Scheme</th>
                        <th className="py-3.5 px-5">Subject &amp; Code</th>
                        <th className="py-3.5 px-5">Dept &amp; Sem</th>
                        <th className="py-3.5 px-5">Date &amp; Session</th>
                        <th className="py-3.5 px-5">Timetable PDF</th>
                        <th className="py-3.5 px-5">Status</th>
                        <th className="py-3.5 px-5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredExams.map((ex) => (
                        <tr key={ex.id} className="hover:bg-slate-50/70">
                          <td className="py-3.5 px-5">
                            <span
                              className={`inline-block text-xs font-bold px-2.5 py-0.5 rounded-full mb-1 ${
                                ex.category === 'Series'
                                  ? 'bg-blue-50 text-blue-800 border border-blue-200'
                                  : 'bg-amber-50 text-amber-800 border border-amber-200'
                              }`}
                            >
                              {ex.category === 'Series'
                                ? ex.seriesType || 'Series Exam'
                                : `Main • ${ex.scheme || 'Scheme'}`}
                            </span>
                            <p className="text-xs text-slate-500">{ex.examName}</p>
                          </td>
                          <td className="py-3.5 px-5">
                            <p className="font-semibold text-slate-900">{ex.subject}</p>
                            <p className="font-mono text-xs text-slate-500">Code: {ex.subjectCode}</p>
                          </td>
                          <td className="py-3.5 px-5 text-xs">
                            <p className="font-medium text-slate-800">{ex.department}</p>
                            <p className="text-slate-500">{ex.semester}</p>
                          </td>
                          <td className="py-3.5 px-5 text-xs">
                            <p className="font-semibold text-slate-800">{ex.date}</p>
                            <p className="text-slate-500">{ex.time}</p>
                          </td>
                          <td className="py-3.5 px-5 text-xs font-mono text-blue-800">
                            {ex.timetablePdfName || 'Not attached'}
                          </td>
                          <td className="py-3.5 px-5">
                            {ex.published ? (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Published
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                                <XCircle className="w-3.5 h-3.5" />
                                Draft
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-5 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  onTogglePublishExam(ex.id);
                                  notify(
                                    `${ex.published ? 'Unpublished' : 'Published'} ${ex.subject}.`
                                  );
                                }}
                                className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-800 cursor-pointer"
                              >
                                {ex.published ? 'Unpublish' : 'Publish'}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteExamination(ex.id);
                                  notify(`Deleted examination ${ex.subject}.`);
                                }}
                                className="p-1.5 rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                                title="Delete Examination"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ---------------- 5. SEATING ARRANGEMENT ---------------- */}
          {activeSection === 'seating' && (
            <SeatingArrangementView
              departments={departments}
              students={students}
              examinations={examinations}
              classrooms={classrooms}
              onAddClassroom={onAddClassroom}
              seatAllocations={seatAllocations}
              onSaveSeatAllocations={onSaveSeatAllocations}
              onNotify={notify}
            />
          )}

          {/* ---------------- 6. QUESTION PAPERS ---------------- */}
          {activeSection === 'papers' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">Question Papers Repository</h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Upload examination question papers by department, semester, scheme, and exam type.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setQpModalOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-blue-800 text-white text-sm font-semibold shadow-sm cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  <span>Upload Question Paper</span>
                </button>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                        <th className="py-3.5 px-5">Subject &amp; Code</th>
                        <th className="py-3.5 px-5">Department &amp; Sem</th>
                        <th className="py-3.5 px-5">Exam Type &amp; Scheme</th>
                        <th className="py-3.5 px-5">File</th>
                        <th className="py-3.5 px-5">Student Access</th>
                        <th className="py-3.5 px-5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {questionPapers.map((qp) => (
                        <tr key={qp.id} className="hover:bg-slate-50/70">
                          <td className="py-3.5 px-5">
                            <p className="font-semibold text-slate-900">{qp.subjectName}</p>
                            <p className="font-mono text-xs text-slate-500">
                              Code: {qp.subjectCode} • Date: {qp.examDate}
                            </p>
                          </td>
                          <td className="py-3.5 px-5 text-xs">
                            <p className="font-medium text-slate-800">{qp.department}</p>
                            <p className="text-slate-500">{qp.semester}</p>
                          </td>
                          <td className="py-3.5 px-5 text-xs">
                            <p className="font-medium text-slate-800">{qp.examType}</p>
                            <p className="text-slate-500">{qp.scheme}</p>
                          </td>
                          <td className="py-3.5 px-5 font-mono text-xs text-blue-800">
                            {qp.fileName}
                          </td>
                          <td className="py-3.5 px-5">
                            <span
                              className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                                qp.publishedToStudents
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-amber-50 text-amber-800 border border-amber-200'
                              }`}
                            >
                              {qp.publishedToStudents ? 'Visible to Students' : 'Restricted'}
                            </span>
                          </td>
                          <td className="py-3.5 px-5 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  onTogglePublishPaper(qp.id);
                                  notify(
                                    `${qp.publishedToStudents ? 'Hid' : 'Published'} ${qp.subjectName} question paper.`
                                  );
                                }}
                                className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-blue-50 text-slate-700 cursor-pointer"
                              >
                                {qp.publishedToStudents ? 'Hide' : 'Publish'}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteQuestionPaper(qp.id);
                                  notify(`Deleted ${qp.fileName}.`);
                                }}
                                className="p-1.5 rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ---------------- MODAL: ADD / EDIT FACULTY ---------------- */}
      {facultyModalOpen && (
        <div className="fixed inset-0 bg-slate-950/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">
                {editingFaculty ? 'Edit Faculty Member' : 'Add New Faculty Member'}
              </h3>
              <button
                type="button"
                onClick={() => setFacultyModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveFaculty} className="space-y-3.5 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Faculty ID
                  </label>
                  <input
                    type="text"
                    value={facIdInput}
                    onChange={(e) => setFacIdInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={facNameInput}
                    onChange={(e) => setFacNameInput(e.target.value)}
                    placeholder="Prof. Anitha George"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Department
                  </label>
                  <select
                    value={facDeptInput}
                    onChange={(e) => setFacDeptInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                  >
                    {departments.map((d) => (
                      <option key={d.id} value={d.name}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Status</label>
                  <select
                    value={facStatusInput}
                    onChange={(e) => setFacStatusInput(e.target.value as 'Active' | 'Inactive')}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Email</label>
                  <input
                    type="email"
                    value={facEmailInput}
                    onChange={(e) => setFacEmailInput(e.target.value)}
                    placeholder="anitha@polytechnic.edu"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Phone</label>
                  <input
                    type="text"
                    value={facPhoneInput}
                    onChange={(e) => setFacPhoneInput(e.target.value)}
                    placeholder="+91 98470 00000"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Login Username
                  </label>
                  <input
                    type="text"
                    value={facUsernameInput}
                    onChange={(e) => setFacUsernameInput(e.target.value)}
                    placeholder="fac.anitha"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Initial / Reset Password
                  </label>
                  <input
                    type="text"
                    value={facPasswordInput}
                    onChange={(e) => setFacPasswordInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setFacultyModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-blue-800 text-white font-semibold cursor-pointer"
                >
                  Save Faculty
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ---------------- MODAL: ADD / EDIT STUDENT ---------------- */}
      {studentModalOpen && (
        <div className="fixed inset-0 bg-slate-950/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">
                {editingStudent ? 'Edit Student Record' : 'Add Student Record'}
              </h3>
              <button
                type="button"
                onClick={() => setStudentModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveStudent} className="space-y-3.5 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">PRN</label>
                  <input
                    type="text"
                    value={stuPrnInput}
                    onChange={(e) => setStuPrnInput(e.target.value)}
                    placeholder="PRN2024CS099"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Student Name
                  </label>
                  <input
                    type="text"
                    value={stuNameInput}
                    onChange={(e) => setStuNameInput(e.target.value)}
                    placeholder="Rahul Krishna"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Department
                  </label>
                  <select
                    value={stuDeptInput}
                    onChange={(e) => setStuDeptInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                  >
                    {departments.map((d) => (
                      <option key={d.id} value={d.name}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Admission Year
                  </label>
                  <input
                    type="text"
                    value={stuYearInput}
                    onChange={(e) => setStuYearInput(e.target.value)}
                    placeholder="2024"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Semester
                  </label>
                  <select
                    value={stuSemInput}
                    onChange={(e) =>
                      setStuSemInput(e.target.value as StudentRecord['semester'])
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                  >
                    {(['S1', 'S2', 'S3', 'S4', 'S5', 'S6'] as const).map((sem) => (
                      <option key={sem} value={sem}>
                        {sem}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Class</label>
                  <input
                    type="text"
                    value={stuClassInput}
                    onChange={(e) => setStuClassInput(e.target.value)}
                    placeholder="CE-A"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Portal Password
                  </label>
                  <input
                    type="text"
                    value={stuPasswordInput}
                    onChange={(e) => setStuPasswordInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setStudentModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-blue-800 text-white font-semibold cursor-pointer"
                >
                  Save Student
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ---------------- MODAL: CREATE EXAMINATION ---------------- */}
      {examModalOpen && (
        <div className="fixed inset-0 bg-slate-950/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">Schedule New Examination</h3>
              <button
                type="button"
                onClick={() => setExamModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateExam} className="space-y-3.5 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Examination Category
                  </label>
                  <select
                    value={examCategory}
                    onChange={(e) => setExamCategory(e.target.value as 'Series' | 'Main')}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                  >
                    <option value="Series">Series Examination</option>
                    <option value="Main">Main Examination</option>
                  </select>
                </div>

                {examCategory === 'Series' ? (
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Series Type
                    </label>
                    <select
                      value={examSeriesType}
                      onChange={(e) =>
                        setExamSeriesType(
                          e.target.value as NonNullable<ExaminationItem['seriesType']>
                        )
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                    >
                      <option value="First Series Examination">First Series Examination</option>
                      <option value="Second Series Examination">Second Series Examination</option>
                    </select>
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Curriculum Scheme
                    </label>
                    <input
                      type="text"
                      value={examScheme}
                      onChange={(e) => setExamScheme(e.target.value)}
                      placeholder="2020 Scheme / 2015 Scheme"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300"
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Subject Name
                  </label>
                  <input
                    type="text"
                    value={examSubject}
                    onChange={(e) => setExamSubject(e.target.value)}
                    placeholder="Software Engineering"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Subject Code
                  </label>
                  <input
                    type="text"
                    value={examSubjectCode}
                    onChange={(e) => setExamSubjectCode(e.target.value)}
                    placeholder="4035"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Department
                  </label>
                  <select
                    value={examDepartment}
                    onChange={(e) => setExamDepartment(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                  >
                    {departments.map((d) => (
                      <option key={d.id} value={d.name}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Semester
                  </label>
                  <select
                    value={examSemester}
                    onChange={(e) =>
                      setExamSemester(e.target.value as ExaminationItem['semester'])
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                  >
                    {(['S1', 'S2', 'S3', 'S4', 'S5', 'S6'] as const).map((sem) => (
                      <option key={sem} value={sem}>
                        {sem}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Date</label>
                  <input
                    type="date"
                    value={examDate}
                    onChange={(e) => setExamDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Time Slot
                  </label>
                  <input
                    type="text"
                    value={examTime}
                    onChange={(e) => setExamTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Timetable PDF File
                </label>
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={(e) => setExamPdfName(e.target.files?.[0]?.name || '')}
                  className="w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-blue-50 file:text-blue-800 file:font-semibold"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={examPublished}
                  onChange={(e) => setExamPublished(e.target.checked)}
                />
                <span>Publish examination schedule immediately to Faculty &amp; Students</span>
              </label>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setExamModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-blue-800 text-white font-semibold cursor-pointer"
                >
                  Save Examination
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ---------------- MODAL: UPLOAD QUESTION PAPER ---------------- */}
      {qpModalOpen && (
        <div className="fixed inset-0 bg-slate-950/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">Upload Question Paper</h3>
              <button
                type="button"
                onClick={() => setQpModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreatePaper} className="space-y-3.5 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Department
                  </label>
                  <select
                    value={qpDept}
                    onChange={(e) => setQpDept(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                  >
                    {departments.map((d) => (
                      <option key={d.id} value={d.name}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Semester
                  </label>
                  <select
                    value={qpSem}
                    onChange={(e) => setQpSem(e.target.value as QuestionPaper['semester'])}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                  >
                    {(['S1', 'S2', 'S3', 'S4', 'S5', 'S6'] as const).map((sem) => (
                      <option key={sem} value={sem}>
                        {sem}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Subject Name
                  </label>
                  <input
                    type="text"
                    value={qpSubject}
                    onChange={(e) => setQpSubject(e.target.value)}
                    placeholder="Operating Systems"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Subject Code
                  </label>
                  <input
                    type="text"
                    value={qpCode}
                    onChange={(e) => setQpCode(e.target.value)}
                    placeholder="4032"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Exam Type
                  </label>
                  <input
                    type="text"
                    value={qpExamType}
                    onChange={(e) => setQpExamType(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Scheme</label>
                  <input
                    type="text"
                    value={qpScheme}
                    onChange={(e) => setQpScheme(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Exam Date
                  </label>
                  <input
                    type="date"
                    value={qpExamDate}
                    onChange={(e) => setQpExamDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Question Paper PDF
                </label>
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={(e) => setQpFileName(e.target.files?.[0]?.name || '')}
                  className="w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-blue-50 file:text-blue-800 file:font-semibold"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={qpPublish}
                  onChange={(e) => setQpPublish(e.target.checked)}
                />
                <span>Make available to students</span>
              </label>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setQpModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-blue-800 text-white font-semibold cursor-pointer"
                >
                  Save Paper
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};