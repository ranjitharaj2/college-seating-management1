import React, { useMemo, useState } from 'react';
import {
  LayoutDashboard,
  GraduationCap,
  CalendarDays,
  FileText,
  KeyRound,
  LogOut,
  Building2,
  Plus,
  Search,
  Upload,
  CheckCircle2,
  X,
  Menu,
  Edit3,
  BookOpenCheck,
} from 'lucide-react';
import type { AuthSession } from '../types/auth';
import type {
  ExaminationItem,
  FacultyMember,
  QuestionPaper,
  StudentRecord,
} from '../types/erp';

type FacultySection =
  | 'overview'
  | 'students'
  | 'timetable'
  | 'papers'
  | 'account';

interface FacultyDashboardProps {
  session: AuthSession;
  onLogout: () => void;
  facultyList: FacultyMember[];
  onUpdateFacultyAccount: (updated: FacultyMember) => void;
  students: StudentRecord[];
  onAddStudent: (student: Omit<StudentRecord, 'id'>) => void;
  onUpdateStudent: (student: StudentRecord) => void;
  examinations: ExaminationItem[];
  onAttachTimetable: (examId: string, fileName: string) => void;
  questionPapers: QuestionPaper[];
  onAddQuestionPaper: (paper: Omit<QuestionPaper, 'id'>) => void;
}

export const FacultyDashboard: React.FC<FacultyDashboardProps> = ({
  session,
  onLogout,
  facultyList,
  onUpdateFacultyAccount,
  students,
  onAddStudent,
  onUpdateStudent,
  examinations,
  onAttachTimetable,
  questionPapers,
  onAddQuestionPaper,
}) => {
  const facultyDepartment = session.department || 'Computer Engineering';

  const currentFacultyRecord = useMemo(() => {
    return (
      facultyList.find(
        (f) => f.username.toLowerCase() === session.identifier.toLowerCase() || f.name === session.name
      ) || null
    );
  }, [facultyList, session]);

  const [activeSection, setActiveSection] = useState<FacultySection>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  // ---------------- Department Students State ----------------
  const [studentSearch, setStudentSearch] = useState('');
  const [semFilter, setSemFilter] = useState<'ALL' | StudentRecord['semester']>('ALL');
  const [classFilter, setClassFilter] = useState('ALL');
  const [studentModalOpen, setStudentModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<StudentRecord | null>(null);
  const [stuPrn, setStuPrn] = useState('');
  const [stuName, setStuName] = useState('');
  const [stuYear, setStuYear] = useState('2024');
  const [stuSem, setStuSem] = useState<StudentRecord['semester']>('S4');
  const [stuClass, setStuClass] = useState('CE-A');

  const deptStudents = useMemo(() => {
    return students.filter((s) => s.department === facultyDepartment);
  }, [students, facultyDepartment]);

  const deptClasses = useMemo(() => {
    return Array.from(new Set(deptStudents.map((s) => s.studentClass))).sort();
  }, [deptStudents]);

  const filteredDeptStudents = useMemo(() => {
    return deptStudents.filter((s) => {
      const matchesSem = semFilter === 'ALL' || s.semester === semFilter;
      const matchesClass = classFilter === 'ALL' || s.studentClass === classFilter;
      const q = studentSearch.trim().toLowerCase();
      const matchesQuery =
        !q || s.name.toLowerCase().includes(q) || s.prn.toLowerCase().includes(q);
      return matchesSem && matchesClass && matchesQuery;
    });
  }, [deptStudents, semFilter, classFilter, studentSearch]);

  const openAddDeptStudent = () => {
    setEditingStudent(null);
    setStuPrn('');
    setStuName('');
    setStuYear('2024');
    setStuSem('S4');
    setStuClass(deptClasses[0] || 'CE-A');
    setStudentModalOpen(true);
  };

  const openEditDeptStudent = (stu: StudentRecord) => {
    setEditingStudent(stu);
    setStuPrn(stu.prn);
    setStuName(stu.name);
    setStuYear(stu.admissionYear);
    setStuSem(stu.semester);
    setStuClass(stu.studentClass);
    setStudentModalOpen(true);
  };

  const handleSaveDeptStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stuPrn.trim() || !stuName.trim()) {
      notify('Please enter both PRN and Student Name.');
      return;
    }

    if (editingStudent) {
      onUpdateStudent({
        ...editingStudent,
        prn: stuPrn.trim(),
        name: stuName.trim(),
        department: facultyDepartment,
        admissionYear: stuYear.trim() || '2024',
        semester: stuSem,
        studentClass: stuClass.trim() || 'CE-A',
      });
      notify(`Updated ${stuName.trim()} (${stuPrn.trim()}).`);
    } else {
      onAddStudent({
        prn: stuPrn.trim(),
        name: stuName.trim(),
        department: facultyDepartment,
        admissionYear: stuYear.trim() || '2024',
        semester: stuSem,
        studentClass: stuClass.trim() || 'CE-A',
        password: 'Student@123',
      });
      notify(`Added ${stuName.trim()} to ${facultyDepartment}.`);
    }
    setStudentModalOpen(false);
  };

  // ---------------- Examination Timetable State ----------------
  const [examSemFilter, setExamSemFilter] = useState<'ALL' | ExaminationItem['semester']>('ALL');

  const visibleExams = useMemo(() => {
    return examinations.filter((ex) => {
      const matchesDept = ex.department === facultyDepartment || ex.published;
      const matchesSem = examSemFilter === 'ALL' || ex.semester === examSemFilter;
      return matchesDept && matchesSem;
    });
  }, [examinations, facultyDepartment, examSemFilter]);

  // ---------------- Question Papers State ----------------
  const [qpSem, setQpSem] = useState<QuestionPaper['semester']>('S4');
  const [qpExamType, setQpExamType] = useState('First Series Examination');
  const [qpSubjectName, setQpSubjectName] = useState('');
  const [qpSubjectCode, setQpSubjectCode] = useState('');
  const [qpScheme, setQpScheme] = useState('2020 Scheme');
  const [qpExamDate, setQpExamDate] = useState('2026-12-20');
  const [qpFileName, setQpFileName] = useState('');

  const deptPapers = useMemo(() => {
    return questionPapers.filter((qp) => qp.department === facultyDepartment);
  }, [questionPapers, facultyDepartment]);

  const handlePaperUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qpSubjectName.trim()) {
      notify('Please enter the Subject Name.');
      return;
    }

    onAddQuestionPaper({
      department: facultyDepartment,
      semester: qpSem,
      examType: qpExamType,
      subjectName: qpSubjectName.trim(),
      subjectCode: qpSubjectCode.trim() || '4050',
      scheme: qpScheme,
      examDate: qpExamDate,
      uploadDate: new Date().toISOString().slice(0, 10),
      uploadedBy: session.name,
      fileName: qpFileName || `QP_${qpSubjectCode || 'SUBJ'}_${qpSem}.pdf`,
      publishedToStudents: true,
    });

    notify(`Uploaded question paper for ${qpSubjectName.trim()}.`);
    setQpSubjectName('');
    setQpSubjectCode('');
    setQpFileName('');
  };

  // ---------------- Password Change State ----------------
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPass.length < 8) {
      notify('Password must be at least 8 characters long.');
      return;
    }
    if (newPass !== confirmPass) {
      notify('Passwords do not match.');
      return;
    }
    if (currentFacultyRecord) {
      onUpdateFacultyAccount({
        ...currentFacultyRecord,
        password: newPass,
        requiresPasswordChange: false,
      });
    }
    setNewPass('');
    setConfirmPass('');
    notify('Your faculty password has been updated.');
  };

  const navItems: { id: FacultySection; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Faculty Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'students', label: 'Department Students', icon: <GraduationCap className="w-4 h-4" /> },
    { id: 'timetable', label: 'Exam Timetable', icon: <CalendarDays className="w-4 h-4" /> },
    { id: 'papers', label: 'Question Papers', icon: <FileText className="w-4 h-4" /> },
    { id: 'account', label: 'Account & Security', icon: <KeyRound className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 flex flex-col">
      {/* Top Header */}
      <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30">
        <div className="px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
              aria-label="Toggle menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="w-10 h-10 rounded-xl bg-blue-700 flex items-center justify-center">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-[11px] uppercase tracking-wider text-blue-300 font-semibold hidden sm:block">
                Faculty Portal • {facultyDepartment}
              </span>
              <h1 className="text-sm sm:text-base font-bold leading-tight">
                College Examination Management and Seating Arrangement System
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-700">
              <BookOpenCheck className="w-4 h-4 text-blue-400" />
              <div className="text-left">
                <p className="text-xs font-semibold text-white leading-none">{session.name}</p>
                <p className="text-[10px] text-slate-300 mt-0.5">{facultyDepartment}</p>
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

      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl border border-slate-700 flex items-center gap-2.5 text-xs sm:text-sm">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="flex-1 flex relative">
        {/* Sidebar */}
        <aside
          className={`${
            mobileMenuOpen ? 'block fixed inset-y-0 left-0 top-16 z-40 w-64' : 'hidden'
          } lg:block lg:w-64 bg-white border-r border-slate-200 shrink-0`}
        >
          <div className="p-4 space-y-1.5">
            <p className="px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Faculty Menu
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
                      ? 'bg-blue-800 text-white shadow-sm'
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

        {/* Main Panel */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {/* ---------------- 1. OVERVIEW ---------------- */}
          {activeSection === 'overview' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Welcome, {session.name}</h2>
                <p className="text-sm text-slate-600 mt-1">
                  Department: <strong>{facultyDepartment}</strong> • Manage semester students,
                  timetables, and question papers.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Department Students
                  </span>
                  <p className="text-3xl font-extrabold text-slate-900 mt-2">
                    {deptStudents.length}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Registered in {facultyDepartment}
                  </p>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Scheduled Examinations
                  </span>
                  <p className="text-3xl font-extrabold text-slate-900 mt-2">
                    {visibleExams.length}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">Series &amp; Main timetables</p>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Department Question Papers
                  </span>
                  <p className="text-3xl font-extrabold text-slate-900 mt-2">
                    {deptPapers.length}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">Uploaded exam papers</p>
                </div>
              </div>
            </div>
          )}

          {/* ---------------- 2. DEPARTMENT STUDENTS ---------------- */}
          {activeSection === 'students' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">
                    {facultyDepartment} — Students
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Filter students by semester (S1–S6), class, PRN, or name, and add or update department records.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openAddDeptStudent}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-800 hover:bg-blue-900 text-white text-sm font-semibold shadow-sm cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Department Student</span>
                </button>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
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
                  value={semFilter}
                  onChange={(e) =>
                    setSemFilter(e.target.value as 'ALL' | StudentRecord['semester'])
                  }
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
                  value={classFilter}
                  onChange={(e) => setClassFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white outline-none focus:border-blue-600"
                >
                  <option value="ALL">All Classes</option>
                  {deptClasses.map((cls) => (
                    <option key={cls} value={cls}>
                      {cls}
                    </option>
                  ))}
                </select>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                        <th className="py-3 px-5">PRN</th>
                        <th className="py-3 px-5">Student Name</th>
                        <th className="py-3 px-5">Semester</th>
                        <th className="py-3 px-5">Class</th>
                        <th className="py-3 px-5">Admission Year</th>
                        <th className="py-3 px-5 text-right">Edit</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredDeptStudents.map((stu) => (
                        <tr key={stu.id} className="hover:bg-slate-50/70">
                          <td className="py-3 px-5 font-mono text-xs font-semibold text-slate-800">
                            {stu.prn}
                          </td>
                          <td className="py-3 px-5 font-semibold text-slate-900">{stu.name}</td>
                          <td className="py-3 px-5">
                            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200">
                              {stu.semester}
                            </span>
                          </td>
                          <td className="py-3 px-5 text-xs text-slate-700">{stu.studentClass}</td>
                          <td className="py-3 px-5 text-xs text-slate-600">{stu.admissionYear}</td>
                          <td className="py-3 px-5 text-right">
                            <button
                              type="button"
                              onClick={() => openEditDeptStudent(stu)}
                              className="p-1.5 rounded-lg text-slate-600 hover:bg-blue-50 hover:text-blue-700 cursor-pointer"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ---------------- 3. EXAMINATION TIMETABLE ---------------- */}
          {activeSection === 'timetable' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">Examination Timetable</h2>
                  <p className="text-sm text-slate-600 mt-1">
                    View scheduled Series and Main examinations or attach department timetable PDFs.
                  </p>
                </div>

                <select
                  value={examSemFilter}
                  onChange={(e) =>
                    setExamSemFilter(e.target.value as 'ALL' | ExaminationItem['semester'])
                  }
                  className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white outline-none focus:border-blue-600"
                >
                  <option value="ALL">All Semesters</option>
                  {(['S1', 'S2', 'S3', 'S4', 'S5', 'S6'] as const).map((sem) => (
                    <option key={sem} value={sem}>
                      {sem}
                    </option>
                  ))}
                </select>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                        <th className="py-3.5 px-5">Examination</th>
                        <th className="py-3.5 px-5">Subject</th>
                        <th className="py-3.5 px-5">Dept &amp; Sem</th>
                        <th className="py-3.5 px-5">Date &amp; Time</th>
                        <th className="py-3.5 px-5">Timetable File</th>
                        <th className="py-3.5 px-5 text-right">Upload File</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {visibleExams.map((ex) => (
                        <tr key={ex.id} className="hover:bg-slate-50/70">
                          <td className="py-3.5 px-5">
                            <p className="font-semibold text-slate-900">
                              {ex.category === 'Series'
                                ? ex.seriesType || 'Series Exam'
                                : `Main (${ex.scheme || 'Scheme'})`}
                            </p>
                            <p className="text-xs text-slate-500">{ex.examName}</p>
                          </td>
                          <td className="py-3.5 px-5">
                            <p className="font-semibold text-slate-800">{ex.subject}</p>
                            <p className="font-mono text-xs text-slate-500">{ex.subjectCode}</p>
                          </td>
                          <td className="py-3.5 px-5 text-xs">
                            <p className="text-slate-800 font-medium">{ex.department}</p>
                            <p className="text-slate-500">{ex.semester}</p>
                          </td>
                          <td className="py-3.5 px-5 text-xs">
                            <p className="font-semibold text-slate-800">{ex.date}</p>
                            <p className="text-slate-500">{ex.time}</p>
                          </td>
                          <td className="py-3.5 px-5 font-mono text-xs text-blue-800">
                            {ex.timetablePdfName || 'Pending upload'}
                          </td>
                          <td className="py-3.5 px-5 text-right">
                            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-800 text-xs font-semibold cursor-pointer">
                              <Upload className="w-3.5 h-3.5" />
                              <span>Attach PDF</span>
                              <input
                                type="file"
                                accept="application/pdf,.pdf"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    onAttachTimetable(ex.id, file.name);
                                    notify(`Attached ${file.name} to ${ex.subject}.`);
                                  }
                                  e.target.value = '';
                                }}
                                className="hidden"
                              />
                            </label>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ---------------- 4. QUESTION PAPERS ---------------- */}
          {activeSection === 'papers' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">
                  Question Papers — {facultyDepartment}
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Submit question papers for your department and view previously uploaded papers.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Upload Form */}
                <form
                  onSubmit={handlePaperUpload}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3.5 text-sm"
                >
                  <h3 className="text-base font-bold text-slate-900">Upload Question Paper</h3>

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

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Examination Type
                    </label>
                    <select
                      value={qpExamType}
                      onChange={(e) => setQpExamType(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                    >
                      <option value="First Series Examination">First Series Examination</option>
                      <option value="Second Series Examination">Second Series Examination</option>
                      <option value="Main Examination">Main Examination</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Subject Name
                    </label>
                    <input
                      type="text"
                      value={qpSubjectName}
                      onChange={(e) => setQpSubjectName(e.target.value)}
                      placeholder="Computer Networks"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Subject Code
                      </label>
                      <input
                        type="text"
                        value={qpSubjectCode}
                        onChange={(e) => setQpSubjectCode(e.target.value)}
                        placeholder="4034"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Scheme
                      </label>
                      <input
                        type="text"
                        value={qpScheme}
                        onChange={(e) => setQpScheme(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Examination Date
                    </label>
                    <input
                      type="date"
                      value={qpExamDate}
                      onChange={(e) => setQpExamDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Question Paper File (PDF)
                    </label>
                    <input
                      type="file"
                      accept="application/pdf,.pdf"
                      onChange={(e) => setQpFileName(e.target.files?.[0]?.name || '')}
                      className="w-full text-xs text-slate-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-blue-50 file:text-blue-800 file:font-semibold"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 px-4 rounded-xl bg-blue-800 hover:bg-blue-900 text-white font-semibold text-sm cursor-pointer"
                  >
                    Submit Question Paper
                  </button>
                </form>

                {/* Upload History */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                  <h3 className="text-base font-bold text-slate-900 mb-4">
                    Uploaded Papers History ({deptPapers.length})
                  </h3>
                  {deptPapers.length === 0 ? (
                    <p className="text-sm text-slate-500">
                      No question papers uploaded yet for {facultyDepartment}.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-100 text-sm">
                      {deptPapers.map((qp) => (
                        <div
                          key={qp.id}
                          className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                        >
                          <div>
                            <p className="font-semibold text-slate-900">
                              {qp.subjectName}{' '}
                              <span className="font-mono text-xs text-slate-500">
                                ({qp.subjectCode})
                              </span>
                            </p>
                            <p className="text-xs text-slate-500">
                              {qp.semester} • {qp.examType} • {qp.scheme} • Exam: {qp.examDate}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-mono text-xs text-blue-800">{qp.fileName}</p>
                            <p className="text-[11px] text-slate-400">
                              Uploaded {qp.uploadDate} by {qp.uploadedBy}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ---------------- 5. ACCOUNT & SECURITY ---------------- */}
          {activeSection === 'account' && (
            <div className="max-w-xl space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Account &amp; Security</h2>
                <p className="text-sm text-slate-600 mt-1">
                  Review your faculty profile and update your account password.
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3 text-sm">
                <p>
                  <strong className="text-slate-700">Name:</strong> {session.name}
                </p>
                <p>
                  <strong className="text-slate-700">Username:</strong>{' '}
                  <span className="font-mono">{session.identifier}</span>
                </p>
                <p>
                  <strong className="text-slate-700">Department:</strong> {facultyDepartment}
                </p>
              </div>

              <form
                onSubmit={handlePasswordChange}
                className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4 text-sm"
              >
                <h3 className="text-base font-bold text-slate-900">Change Password</h3>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    New Password
                  </label>
                  <input
                    type="password"
                    value={newPass}
                    onChange={(e) => setNewPass(e.target.value)}
                    placeholder="At least 8 characters"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    value={confirmPass}
                    onChange={(e) => setConfirmPass(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-blue-800 hover:bg-blue-900 text-white font-semibold text-sm cursor-pointer"
                >
                  Update Password
                </button>
              </form>
            </div>
          )}
        </main>
      </div>

      {/* Add/Edit Department Student Modal */}
      {studentModalOpen && (
        <div className="fixed inset-0 bg-slate-950/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">
                {editingStudent ? 'Edit Department Student' : `Add Student (${facultyDepartment})`}
              </h3>
              <button
                type="button"
                onClick={() => setStudentModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveDeptStudent} className="space-y-3.5 text-sm">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">PRN</label>
                <input
                  type="text"
                  value={stuPrn}
                  onChange={(e) => setStuPrn(e.target.value)}
                  placeholder="PRN2024CS055"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Student Name
                </label>
                <input
                  type="text"
                  value={stuName}
                  onChange={(e) => setStuName(e.target.value)}
                  placeholder="Diya Menon"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Semester
                  </label>
                  <select
                    value={stuSem}
                    onChange={(e) => setStuSem(e.target.value as StudentRecord['semester'])}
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
                    value={stuClass}
                    onChange={(e) => setStuClass(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Year</label>
                  <input
                    type="text"
                    value={stuYear}
                    onChange={(e) => setStuYear(e.target.value)}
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
                  className="px-4 py-2 rounded-xl bg-blue-800 hover:bg-blue-900 text-white font-semibold cursor-pointer"
                >
                  Save Student
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};