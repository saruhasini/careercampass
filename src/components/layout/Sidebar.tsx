import React from 'react';
import {
  LayoutDashboard,
  Compass,
  Building2,
  Briefcase,
  GraduationCap,
  ClipboardCheck,
  FileText,
  MessageSquare,
  BookOpen,
  Map,
  History,
  UserCog,
  ShieldCheck,
  Home,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PageRoute } from '../../types';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

const STUDENT_LINKS: Array<{
  label: string;
  route: PageRoute;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { label: 'Homepage', route: 'landing', icon: Home },
  { label: 'Student Dashboard', route: 'dashboard', icon: LayoutDashboard },
  { label: 'Career Explorer', route: 'careers', icon: Compass },
  { label: 'Company Explorer', route: 'companies', icon: Building2 },
  { label: 'Job Opportunities', route: 'jobs', icon: Briefcase },
  { label: 'Internship Finder', route: 'internships', icon: GraduationCap },
  { label: 'Skill Assessment', route: 'assessments', icon: ClipboardCheck },
  { label: 'AI Resume Builder', route: 'resume', icon: FileText },
  { label: 'Interview Prep', route: 'interview', icon: MessageSquare },
  { label: 'Learning Hub', route: 'learning', icon: BookOpen },
  { label: 'Career Roadmap', route: 'roadmap', icon: Map },
  { label: 'My Search History', route: 'history', icon: History },
  { label: 'Profile Settings', route: 'profile', icon: UserCog },
];

export const Sidebar: React.FC<SidebarProps> = ({ open, onClose }) => {
  const { route, navigate, user, catalog, workspace } = useApp();
  if (!user) return null;

  const streamName =
    catalog.streams.find((s) => s.id === user.academicStream)?.name || 'All Streams';

  const go = (r: PageRoute) => {
    navigate(r);
    onClose();
  };

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed lg:sticky top-16 left-0 z-30 h-[calc(100vh-4rem)] w-64 shrink-0 border-r border-slate-200/80 dark:border-indigo-500/20 bg-white/95 dark:bg-[#0a0f29]/95 backdrop-blur-xl overflow-y-auto transition-transform duration-200 ${
          open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-4 space-y-4">
          <div className="p-4 rounded-2xl hero-gradient text-white shadow-lg space-y-1.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-cyan-300">
              {user.role === 'admin' ? 'Administrator Account' : streamName}
            </p>
            <p className="font-display font-bold text-sm truncate">{user.fullName}</p>
            <p className="text-xs text-slate-200/90 truncate">{user.course || 'Course Not Set'}</p>
            <div className="pt-2 flex items-center justify-between text-[11px] text-cyan-200 border-t border-white/15">
              <span>Saved Jobs: {workspace.savedJobIds.length}</span>
              <span>Assessments: {workspace.assessmentResults.length}</span>
            </div>
          </div>

          <nav className="space-y-1">
            {user.role === 'admin' && (
              <button
                type="button"
                onClick={() => go('admin')}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  route === 'admin'
                    ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white shadow-md'
                    : 'text-violet-700 dark:text-cyan-300 bg-violet-500/10 hover:bg-violet-500/20'
                }`}
              >
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Admin Dashboard</span>
              </button>
            )}

            {STUDENT_LINKS.map((item) => {
              const Icon = item.icon;
              const active = route === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => go(item.route)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                    active
                      ? 'bg-gradient-to-r from-violet-600/15 to-cyan-500/15 text-violet-700 dark:text-cyan-300 border border-violet-500/30'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </aside>
    </>
  );
};
