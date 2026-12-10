import React from 'react';
import {
  ShieldCheck,
  BookOpenCheck,
  GraduationCap,
  ArrowRight,
  Building2,
  CalendarClock,
  LayoutGrid,
} from 'lucide-react';
import type { UserRole } from '../types/auth';

interface LandingPageProps {
  onSelectRole: (role: UserRole) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onSelectRole }) => {
  const portals: {
    role: UserRole;
    title: string;
    subtitle: string;
    description: string;
    buttonLabel: string;
    icon: React.ReactNode;
    accentBadge: string;
    iconWrapper: string;
  }[] = [
    {
      role: 'admin',
      title: 'Login as Administrator',
      subtitle: 'Examination Cell & Controller',
      description:
        'Manage faculty accounts, student records, exam schedules, classrooms, automated hall seating, and question papers.',
      buttonLabel: 'Administrator Portal',
      icon: <ShieldCheck className="w-7 h-7 text-white" />,
      accentBadge: 'Full System Control',
      iconWrapper: 'bg-slate-900',
    },
    {
      role: 'faculty',
      title: 'Login as Faculty',
      subtitle: 'Department Academic Staff',
      description:
        'Manage department students by semester (S1–S6), upload examination timetables, and submit question papers.',
      buttonLabel: 'Faculty Portal',
      icon: <BookOpenCheck className="w-7 h-7 text-white" />,
      accentBadge: 'Department Access',
      iconWrapper: 'bg-blue-800',
    },
    {
      role: 'student',
      title: 'Login as Student',
      subtitle: 'Registered Polytechnic Candidates',
      description:
        'View upcoming examinations, download published timetables, access question papers, and check your allocated seat.',
      buttonLabel: 'Student Portal',
      icon: <GraduationCap className="w-7 h-7 text-white" />,
      accentBadge: 'Candidate View',
      iconWrapper: 'bg-indigo-700',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 flex flex-col">
      {/* Top Institutional Header */}
      <header className="bg-slate-900 text-white border-b border-slate-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-blue-600 flex items-center justify-center shadow-inner">
              <Building2 className="w-6 h-6 text-white" />
            </div>
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-blue-300 block">
                Government &amp; Aided Polytechnic ERP
              </span>
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-white">
                College Examination Management and Seating Arrangement System
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-300 bg-slate-800/80 px-3.5 py-2 rounded-lg border border-slate-700">
            <CalendarClock className="w-4 h-4 text-blue-400" />
            <span>Academic Session 2026-2027</span>
          </div>
        </div>
      </header>

      {/* Hero & Portal Selection */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col justify-center">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-800 text-xs font-semibold mb-4">
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Centralized Examination &amp; Hall Allocation Portal</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-4">
            Select Your Role to Continue
          </h2>
          <p className="text-slate-600 text-base sm:text-lg leading-relaxed">
            Access role-specific tools for examination scheduling, student verification, automated conflict-free seating allocation, and digital question paper management.
          </p>
        </div>

        {/* Three Login Portal Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {portals.map((portal) => (
            <div
              key={portal.role}
              onClick={() => onSelectRole(portal.role)}
              className="group bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-xl hover:border-blue-300 transition-all duration-200 p-7 flex flex-col justify-between cursor-pointer"
            >
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div
                    className={`w-14 h-14 rounded-xl ${portal.iconWrapper} flex items-center justify-center shadow-md group-hover:scale-105 transition-transform`}
                  >
                    {portal.icon}
                  </div>
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                    {portal.accentBadge}
                  </span>
                </div>

                <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 mb-1">
                  {portal.subtitle}
                </p>
                <h3 className="text-xl font-bold text-slate-900 mb-3">
                  {portal.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-7">
                  {portal.description}
                </p>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectRole(portal.role);
                }}
                className="w-full py-3 px-4 rounded-xl bg-slate-900 hover:bg-blue-800 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer"
              >
                <span>{portal.buttonLabel}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          ))}
        </div>
      </main>

      {/* Institutional Footer */}
      <footer className="bg-white border-t border-slate-200 py-5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
          <p>
            © {new Date().getFullYear()} College Examination Management and Seating Arrangement System. All rights reserved.
          </p>
          <p className="font-medium text-slate-600">
            Role-Based Access Control • Automated Seating Engine
          </p>
        </div>
      </footer>
    </div>
  );
};