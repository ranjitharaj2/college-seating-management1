import React, { useState } from 'react';
import {
  ArrowLeft,
  Building2,
  Eye,
  EyeOff,
  Lock,
  User,
  KeyRound,
  ShieldCheck,
  BookOpenCheck,
  GraduationCap,
  CheckCircle2,
  AlertCircle,
  X,
} from 'lucide-react';
import type { AuthSession, UserRole } from '../types/auth';

interface LoginPageProps {
  role: UserRole;
  onBackToLanding: () => void;
  onLoginSuccess: (session: AuthSession) => void;
}

interface RegisteredStudent {
  prn: string;
  name: string;
  password: string;
  department: string;
  semester: string;
}

interface RegisteredFaculty {
  username: string;
  name: string;
  password: string;
  department: string;
  requiresPasswordChange: boolean;
}

// Initial sample accounts for local UI/workflow testing (will be backed by D1 + Workers in later phases)
const SAMPLE_STUDENTS: RegisteredStudent[] = [
  {
    prn: 'PRN2024CS001',
    name: 'Ananya Nair',
    password: 'Student@123',
    department: 'Computer Engineering',
    semester: 'S4',
  },
  {
    prn: 'PRN2024EC014',
    name: 'Rohan Menon',
    password: 'Student@123',
    department: 'Electronics & Communication',
    semester: 'S4',
  },
];

const SAMPLE_FACULTY: RegisteredFaculty[] = [
  {
    username: 'fac.meera',
    name: 'Prof. Meera Krishnan',
    password: 'ChangeMe@123',
    department: 'Computer Engineering',
    requiresPasswordChange: true,
  },
];

export const LoginPage: React.FC<LoginPageProps> = ({
  role,
  onBackToLanding,
  onLoginSuccess,
}) => {
  const [usernameOrName, setUsernameOrName] = useState('');
  const [prn, setPrn] = useState('');
  const [studentName, setStudentName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  // Forgot password modal state (Administrator)
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [resetIdentifier, setResetIdentifier] = useState('');
  const [resetSubmitted, setResetSubmitted] = useState(false);

  // First-login password change state (Faculty)
  const [pendingFaculty, setPendingFaculty] = useState<RegisteredFaculty | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const roleConfig = {
    admin: {
      title: 'Administrator Login',
      subtitle: 'Sign in to manage examinations, faculty, students, classrooms, and seating',
      badge: 'Controller of Examinations',
      icon: <ShieldCheck className="w-6 h-6 text-white" />,
      headerColor: 'bg-slate-900',
    },
    faculty: {
      title: 'Faculty Login',
      subtitle: 'Sign in with your assigned faculty credentials to manage your department',
      badge: 'Department Faculty Portal',
      icon: <BookOpenCheck className="w-6 h-6 text-white" />,
      headerColor: 'bg-blue-800',
    },
    student: {
      title: 'Student Login',
      subtitle: 'Verify your PRN, registered name, and password to view your exam seat',
      badge: 'Candidate Examination Portal',
      icon: <GraduationCap className="w-6 h-6 text-white" />,
      headerColor: 'bg-indigo-700',
    },
  }[role];

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (role === 'admin') {
      if (!usernameOrName.trim() || !password.trim()) {
        setErrorMessage('Please enter both your administrator username and password.');
        return;
      }

      // Placeholder local check until Phase 8/9 connects Cloudflare Workers + D1
      if (usernameOrName.trim().toLowerCase() === 'admin' && password === 'Admin@2026') {
        onLoginSuccess({
          role: 'admin',
          id: 'ADM-01',
          name: 'Dr. Arvind Pillai',
          identifier: usernameOrName.trim(),
        });
      } else {
        setErrorMessage('Invalid administrator username or password.');
      }
      return;
    }

    if (role === 'faculty') {
      if (!usernameOrName.trim() || !password.trim()) {
        setErrorMessage('Please enter your faculty username or name and your password.');
        return;
      }

      const query = usernameOrName.trim().toLowerCase();
      const matched = SAMPLE_FACULTY.find(
        (fac) =>
          (fac.username.toLowerCase() === query || fac.name.toLowerCase() === query) &&
          fac.password === password
      );

      if (!matched) {
        setErrorMessage('Invalid faculty credentials. Please check your username/name and password.');
        return;
      }

      if (matched.requiresPasswordChange) {
        setPendingFaculty(matched);
        return;
      }

      onLoginSuccess({
        role: 'faculty',
        id: 'FAC-101',
        name: matched.name,
        identifier: matched.username,
        department: matched.department,
      });
      return;
    }

    // Student login requires PRN + Student Name + Password
    if (!prn.trim() || !studentName.trim() || !password.trim()) {
      setErrorMessage('Please enter your PRN, registered student name, and password.');
      return;
    }

    const matchedStudent = SAMPLE_STUDENTS.find(
      (stu) =>
        stu.prn.toLowerCase() === prn.trim().toLowerCase() &&
        stu.name.toLowerCase() === studentName.trim().toLowerCase() &&
        stu.password === password
    );

    if (!matchedStudent) {
      setErrorMessage(
        'Verification failed. Please ensure your PRN, registered student name, and password match.'
      );
      return;
    }

    onLoginSuccess({
      role: 'student',
      id: matchedStudent.prn,
      name: matchedStudent.name,
      identifier: matchedStudent.prn,
      department: matchedStudent.department,
      semester: matchedStudent.semester,
    });
  };

  const handleFirstLoginPasswordUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!pendingFaculty) return;

    if (newPassword.length < 8) {
      setErrorMessage('New password must be at least 8 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage('New password and confirmation password do not match.');
      return;
    }

    if (newPassword === pendingFaculty.password) {
      setErrorMessage('Please choose a new password different from the default password.');
      return;
    }

    onLoginSuccess({
      role: 'faculty',
      id: 'FAC-101',
      name: pendingFaculty.name,
      identifier: pendingFaculty.username,
      department: pendingFaculty.department,
      requiresPasswordChange: false,
    });
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 flex flex-col">
      {/* Top Bar */}
      <header className="bg-slate-900 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-blue-300 font-semibold">
                Polytechnic Examination ERP
              </p>
              <h1 className="text-sm sm:text-base font-bold">
                College Examination Management and Seating Arrangement System
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={onBackToLanding}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-200 hover:text-white bg-slate-800 hover:bg-slate-700 px-3.5 py-2 rounded-lg border border-slate-700 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>All Portals</span>
          </button>
        </div>
      </header>

      {/* Centered Login Card */}
      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-lg overflow-hidden">
          {/* Role Banner */}
          <div className={`${roleConfig.headerColor} text-white px-6 py-6`}>
            <div className="flex items-center justify-between mb-3">
              <div className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center">
                {roleConfig.icon}
              </div>
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-white/15 text-blue-100">
                {roleConfig.badge}
              </span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight">{roleConfig.title}</h2>
            <p className="text-xs sm:text-sm text-slate-200 mt-1">{roleConfig.subtitle}</p>
          </div>

          {/* Form Body */}
          <div className="p-6 sm:p-7">
            {errorMessage && (
              <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-red-600" />
                <span>{errorMessage}</span>
              </div>
            )}

            {pendingFaculty ? (
              <form onSubmit={handleFirstLoginPasswordUpdate} className="space-y-4">
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs leading-relaxed">
                  <strong>First-Login Security Check:</strong> Your account (
                  <span className="font-mono">{pendingFaculty.username}</span>) is using a default
                  password. Please set a new password before continuing.
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                    New Password
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none text-sm"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 px-4 rounded-xl bg-blue-800 hover:bg-blue-900 text-white font-semibold text-sm transition-colors cursor-pointer"
                >
                  Update Password &amp; Enter Dashboard
                </button>
              </form>
            ) : (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                {role === 'student' ? (
                  <>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                        PRN (Permanent Registration Number)
                      </label>
                      <div className="relative">
                        <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                        <input
                          type="text"
                          value={prn}
                          onChange={(e) => setPrn(e.target.value)}
                          placeholder="e.g., PRN2024CS001"
                          className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 outline-none text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                        Registered Student Name
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                        <input
                          type="text"
                          value={studentName}
                          onChange={(e) => setStudentName(e.target.value)}
                          placeholder="e.g., Ananya Nair"
                          className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 outline-none text-sm"
                        />
                      </div>
                    </div>
                  </>
                ) : (
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                      {role === 'admin' ? 'Administrator Username' : 'Faculty Username or Name'}
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        type="text"
                        value={usernameOrName}
                        onChange={(e) => setUsernameOrName(e.target.value)}
                        placeholder={
                          role === 'admin' ? 'Enter admin username' : 'e.g., fac.meera or Prof. Meera Krishnan'
                        }
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none text-sm"
                      />
                    </div>
                  </div>
                )}

                {/* Password Field with Show/Hide Toggle */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full pl-10 pr-11 py-2.5 rounded-xl border border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="text-slate-500 hover:text-slate-700 absolute right-3 top-2.5 p-0.5 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Remember Me & Forgot Password */}
                {role === 'admin' && (
                  <div className="flex items-center justify-between text-xs pt-0.5">
                    <label className="inline-flex items-center gap-2 text-slate-600 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                      />
                      <span>Remember me</span>
                    </label>

                    <button
                      type="button"
                      onClick={() => {
                        setResetSubmitted(false);
                        setResetIdentifier('');
                        setShowForgotModal(true);
                      }}
                      className="font-semibold text-blue-700 hover:text-blue-900 cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-3 px-4 rounded-xl bg-slate-900 hover:bg-blue-800 text-white font-semibold text-sm transition-colors shadow-sm mt-2 cursor-pointer"
                >
                  Login to {role === 'admin' ? 'Administrator' : role === 'faculty' ? 'Faculty' : 'Student'} Portal
                </button>
              </form>
            )}

            {/* Helpful Sample Credentials Box for Testing */}
            <div className="mt-6 pt-5 border-t border-slate-100 text-[11px] text-slate-500 bg-slate-50 rounded-xl p-3.5">
              <p className="font-semibold text-slate-700 mb-1">Local Test Credentials:</p>
              {role === 'admin' && (
                <p>
                  Username: <span className="font-mono text-slate-700">admin</span> • Password:{' '}
                  <span className="font-mono text-slate-700">Admin@2026</span>
                </p>
              )}
              {role === 'faculty' && (
                <p>
                  Username: <span className="font-mono text-slate-700">fac.meera</span> • Password:{' '}
                  <span className="font-mono text-slate-700">ChangeMe@123</span> (triggers first-login update)
                </p>
              )}
              {role === 'student' && (
                <p>
                  PRN: <span className="font-mono text-slate-700">PRN2024CS001</span> • Name:{' '}
                  <span className="font-mono text-slate-700">Ananya Nair</span> • Password:{' '}
                  <span className="font-mono text-slate-700">Student@123</span>
                </p>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 bg-slate-950/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">Reset Administrator Password</h3>
              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {resetSubmitted ? (
              <div className="space-y-4">
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    If an administrator account matches <strong>{resetIdentifier}</strong>, password recovery instructions have been dispatched to the registered institutional email.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowForgotModal(false)}
                  className="w-full py-2.5 px-4 rounded-xl bg-slate-900 text-white text-sm font-semibold cursor-pointer"
                >
                  Back to Login
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!resetIdentifier.trim()) return;
                  setResetSubmitted(true);
                }}
                className="space-y-4"
              >
                <p className="text-xs sm:text-sm text-slate-600">
                  Enter your administrator username or official college email address to initiate password recovery.
                </p>
                <input
                  type="text"
                  value={resetIdentifier}
                  onChange={(e) => setResetIdentifier(e.target.value)}
                  placeholder="admin or controller@polytechnic.edu"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-blue-600 outline-none text-sm"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(false)}
                    className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-sm font-medium cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-blue-800 hover:bg-blue-900 text-white text-sm font-semibold cursor-pointer"
                  >
                    Send Recovery Link
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};