import React, { useMemo, useState } from 'react';
import {
  LayoutDashboard,
  CalendarDays,
  Grid,
  FileText,
  LogOut,
  Building2,
  GraduationCap,
  Download,
  Printer,
  Menu,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import type { AuthSession } from '../types/auth';
import type {
  ExaminationItem,
  QuestionPaper,
  SeatAllocation,
  StudentRecord,
} from '../types/erp';

type StudentSection = 'overview' | 'timetable' | 'seating' | 'papers';

interface StudentDashboardProps {
  session: AuthSession;
  onLogout: () => void;
  students: StudentRecord[];
  examinations: ExaminationItem[];
  seatAllocations: SeatAllocation[];
  questionPapers: QuestionPaper[];
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  session,
  onLogout,
  students,
  examinations,
  seatAllocations,
  questionPapers,
}) => {
  const [activeSection, setActiveSection] = useState<StudentSection>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [semFilter, setSemFilter] = useState<'ALL' | ExaminationItem['semester']>('ALL');
  const [downloadedNotice, setDownloadedNotice] = useState<string | null>(null);

  const studentProfile = useMemo(() => {
    return (
      students.find(
        (s) => s.prn.toLowerCase() === session.identifier.toLowerCase()
      ) || null
    );
  }, [students, session.identifier]);

  const studentDept = studentProfile?.department || session.department || 'Computer Engineering';
  const studentSem = studentProfile?.semester || session.semester || 'S4';
  const studentClass = studentProfile?.studentClass || 'CE-A';

  const triggerNotice = (msg: string) => {
    setDownloadedNotice(msg);
    setTimeout(() => {
      setDownloadedNotice((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

  // Published examinations relevant to student's department/semester or general schedule
  const publishedExams = useMemo(() => {
    return examinations.filter((ex) => {
      if (!ex.published) return false;
      const matchesSem = semFilter === 'ALL' || ex.semester === semFilter;
      const matchesDept = ex.department === studentDept || ex.semester === studentSem;
      return matchesSem && matchesDept;
    });
  }, [examinations, semFilter, studentDept, studentSem]);

  // Seat allocations belonging to this student's PRN
  const mySeats = useMemo(() => {
    return seatAllocations.filter(
      (seat) => seat.studentPrn.toLowerCase() === session.identifier.toLowerCase()
    );
  }, [seatAllocations, session.identifier]);

  // Available question papers for student's department & semester
  const availablePapers = useMemo(() => {
    return questionPapers.filter((qp) => {
      if (!qp.publishedToStudents) return false;
      return qp.department === studentDept && qp.semester === studentSem;
    });
  }, [questionPapers, studentDept, studentSem]);

  const navItems: { id: StudentSection; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Student Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'timetable', label: 'Exam Timetable', icon: <CalendarDays className="w-4 h-4" /> },
    { id: 'seating', label: 'My Seat Allocation', icon: <Grid className="w-4 h-4" /> },
    { id: 'papers', label: 'Question Papers', icon: <FileText className="w-4 h-4" /> },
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
              aria-label="Toggle navigation"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-[11px] uppercase tracking-wider text-indigo-300 font-semibold hidden sm:block">
                Student Candidate Portal • PRN: {session.identifier}
              </span>
              <h1 className="text-sm sm:text-base font-bold leading-tight">
                College Examination Management and Seating Arrangement System
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-700">
              <GraduationCap className="w-4 h-4 text-indigo-400" />
              <div className="text-left">
                <p className="text-xs font-semibold text-white leading-none">{session.name}</p>
                <p className="text-[10px] text-slate-300 mt-0.5">
                  {studentSem} • {studentClass}
                </p>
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

      {/* Notice Banner */}
      {downloadedNotice && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl border border-slate-700 flex items-center gap-2.5 text-xs sm:text-sm">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{downloadedNotice}</span>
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
              Candidate Menu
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
                      ? 'bg-indigo-700 text-white shadow-sm'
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

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {/* ---------------- 1. OVERVIEW ---------------- */}
          {activeSection === 'overview' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Welcome, {session.name}</h2>
                <p className="text-sm text-slate-600 mt-1">
                  PRN: <span className="font-mono font-semibold">{session.identifier}</span> •{' '}
                  {studentDept} • Semester <strong>{studentSem}</strong> • Class{' '}
                  <strong>{studentClass}</strong>
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Published Examinations
                  </span>
                  <p className="text-3xl font-extrabold text-slate-900 mt-2">
                    {publishedExams.length}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Scheduled for {studentDept} ({studentSem})
                  </p>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Assigned Exam Seats
                  </span>
                  <p className="text-3xl font-extrabold text-slate-900 mt-2">{mySeats.length}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    {mySeats.length > 0
                      ? 'Hall & seat numbers ready'
                      : 'Pending seating generation'}
                  </p>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Question Papers
                  </span>
                  <p className="text-3xl font-extrabold text-slate-900 mt-2">
                    {availablePapers.length}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Available for {studentSem} {studentDept}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ---------------- 2. EXAM TIMETABLE ---------------- */}
          {activeSection === 'timetable' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">Examination Timetable</h2>
                  <p className="text-sm text-slate-600 mt-1">
                    View published examination schedules and download timetable PDFs.
                  </p>
                </div>

                <select
                  value={semFilter}
                  onChange={(e) =>
                    setSemFilter(e.target.value as 'ALL' | ExaminationItem['semester'])
                  }
                  className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white outline-none focus:border-indigo-600"
                >
                  <option value="ALL">My Semester &amp; Related ({studentSem})</option>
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
                        <th className="py-3.5 px-5">Examination Type</th>
                        <th className="py-3.5 px-5">Subject &amp; Code</th>
                        <th className="py-3.5 px-5">Date &amp; Session</th>
                        <th className="py-3.5 px-5">Semester</th>
                        <th className="py-3.5 px-5 text-right">Timetable PDF</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {publishedExams.map((ex) => (
                        <tr key={ex.id} className="hover:bg-slate-50/70">
                          <td className="py-3.5 px-5">
                            <p className="font-semibold text-slate-900">
                              {ex.category === 'Series'
                                ? ex.seriesType || 'Series Examination'
                                : `Main Examination (${ex.scheme || 'Scheme'})`}
                            </p>
                            <p className="text-xs text-slate-500">{ex.examName}</p>
                          </td>
                          <td className="py-3.5 px-5">
                            <p className="font-semibold text-slate-800">{ex.subject}</p>
                            <p className="font-mono text-xs text-slate-500">Code: {ex.subjectCode}</p>
                          </td>
                          <td className="py-3.5 px-5 text-xs">
                            <p className="font-semibold text-slate-800">{ex.date}</p>
                            <p className="text-slate-500">{ex.time}</p>
                          </td>
                          <td className="py-3.5 px-5">
                            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-800 border border-indigo-200">
                              {ex.semester}
                            </span>
                          </td>
                          <td className="py-3.5 px-5 text-right">
                            <button
                              type="button"
                              onClick={() =>
                                triggerNotice(
                                  `Downloading ${ex.timetablePdfName || `${ex.subject}_Timetable.pdf`}`
                                )
                              }
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-xs font-semibold cursor-pointer"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>{ex.timetablePdfName || 'Download PDF'}</span>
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

          {/* ---------------- 3. MY SEAT ALLOCATION ---------------- */}
          {activeSection === 'seating' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">My Seat Allocation</h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Check your allocated examination hall, bench, and seat number by PRN (
                    <span className="font-mono">{session.identifier}</span>).
                  </p>
                </div>

                {mySeats.length > 0 && (
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-indigo-800 text-white text-sm font-semibold cursor-pointer"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Print Seat Slip</span>
                  </button>
                )}
              </div>

              {mySeats.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-2 shadow-sm">
                  <Clock className="w-8 h-8 text-amber-500 mx-auto" />
                  <h3 className="text-base font-bold text-slate-900">
                    Seat Allocation Not Yet Published
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
                    Once the Examination Cell generates the automated seating arrangement for your
                    upcoming examination, your exact room, row, bench, and seat number will appear
                    here.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {mySeats.map((seat) => (
                    <div
                      key={seat.id}
                      className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                          Seat Confirmed
                        </span>
                        <span className="font-mono text-xs text-slate-500">
                          PRN: {seat.studentPrn}
                        </span>
                      </div>
                      <h3 className="text-xl font-extrabold text-slate-900">{seat.roomNumber}</h3>
                      <div className="grid grid-cols-3 gap-2 text-center bg-slate-50 p-3 rounded-xl text-xs">
                        <div>
                          <p className="text-slate-400">Row</p>
                          <p className="font-bold text-slate-900 text-sm">{seat.row}</p>
                        </div>
                        <div>
                          <p className="text-slate-400">Bench</p>
                          <p className="font-bold text-slate-900 text-sm">{seat.benchNumber}</p>
                        </div>
                        <div>
                          <p className="text-slate-400">Seat #</p>
                          <p className="font-bold text-indigo-700 text-sm">{seat.seatNumber}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ---------------- 4. QUESTION PAPERS ---------------- */}
          {activeSection === 'papers' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Question Papers</h2>
                <p className="text-sm text-slate-600 mt-1">
                  Available question papers for <strong>{studentDept}</strong> • Semester{' '}
                  <strong>{studentSem}</strong>.
                </p>
              </div>

              {availablePapers.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500 shadow-sm">
                  No question papers have been published yet for {studentSem} ({studentDept}).
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {availablePapers.map((qp) => (
                    <div
                      key={qp.id}
                      className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                          <span>
                            {qp.examType} • {qp.scheme}
                          </span>
                          <span className="font-mono">{qp.subjectCode}</span>
                        </div>
                        <h3 className="text-base font-bold text-slate-900">{qp.subjectName}</h3>
                        <p className="text-xs text-slate-500 mt-1">
                          Exam Date: {qp.examDate} • {qp.semester}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => triggerNotice(`Downloading ${qp.fileName}`)}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-indigo-800 text-white text-xs font-semibold cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download {qp.fileName}</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};