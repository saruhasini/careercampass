import React from 'react';
import { Sun, Moon, LogIn, LogOut, Menu, X, LayoutDashboard, ShieldCheck, UserCog } from 'lucide-react';
import { Logo } from '../common/Logo';
import { useApp } from '../../context/AppContext';
import { PageRoute } from '../../types';

interface NavbarProps {
  mobileMenuOpen: boolean;
  onToggleMobileMenu: () => void;
}

const PUBLIC_LINKS: Array<{ label: string; route: PageRoute }> = [
  { label: 'Careers', route: 'careers' },
  { label: 'Companies', route: 'companies' },
  { label: 'Jobs', route: 'jobs' },
  { label: 'Internships', route: 'internships' },
  { label: 'Assessments', route: 'assessments' },
  { label: 'Resume AI', route: 'resume' },
  { label: 'Roadmaps', route: 'roadmap' },
];

export const Navbar: React.FC<NavbarProps> = ({ mobileMenuOpen, onToggleMobileMenu }) => {
  const { route, navigate, user, logout, darkMode, toggleDarkMode } = useApp();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 dark:border-indigo-500/20 bg-white/90 dark:bg-[#090d24]/90 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          {user && (
            <button
              type="button"
              onClick={onToggleMobileMenu}
              className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          )}
          <Logo onClick={() => navigate('landing')} />
        </div>

        <nav className="hidden xl:flex items-center gap-1">
          {PUBLIC_LINKS.map((item) => {
            const active = route === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => navigate(item.route)}
                className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-gradient-to-r from-violet-600/15 to-cyan-500/15 text-violet-700 dark:text-cyan-300'
                    : 'text-slate-600 dark:text-slate-300 hover:text-violet-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleDarkMode}
            className="p-2 rounded-xl border border-slate-200 dark:border-indigo-500/25 text-slate-600 dark:text-slate-300 hover:border-violet-400 transition-colors"
            aria-label="Toggle dark and light theme"
            title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-violet-600" />}
          </button>

          {user ? (
            <>
              <button
                type="button"
                onClick={() => navigate(user.role === 'admin' ? 'admin' : 'dashboard')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold bg-violet-600/15 text-violet-700 dark:text-cyan-300 hover:bg-violet-600/25"
              >
                {user.role === 'admin' ? <ShieldCheck className="w-4 h-4" /> : <LayoutDashboard className="w-4 h-4" />}
                <span>{user.role === 'admin' ? 'Admin' : 'Dashboard'}</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('profile')}
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-indigo-500/25 hover:border-violet-400"
                title="Profile & Course Settings"
              >
                <UserCog className="w-3.5 h-3.5 text-cyan-500" />
                <span className="text-xs font-semibold max-w-[95px] truncate">{user.fullName.split(' ')[0]}</span>
              </button>
              <button
                type="button"
                onClick={logout}
                className="p-2 rounded-xl text-slate-500 hover:text-rose-500 hover:bg-rose-500/10"
                title="Sign Out"
                aria-label="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => navigate('auth')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border border-slate-200 dark:border-indigo-500/25 hover:border-violet-400"
              >
                <LogIn className="w-4 h-4" /> Sign In
              </button>
              <button
                type="button"
                onClick={() => navigate('auth')}
                className="hidden sm:inline-flex btn-primary text-xs sm:text-sm py-2 px-4"
              >
                Get Started
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
