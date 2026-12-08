import React from 'react';
import { Compass } from 'lucide-react';
import { Logo } from '../common/Logo';
import { useApp } from '../../context/AppContext';

export const Footer: React.FC = () => {
  const { navigate } = useApp();

  return (
    <footer className="border-t border-slate-200 dark:border-indigo-500/20 bg-white dark:bg-[#070a1a] text-slate-600 dark:text-slate-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-2 space-y-3">
          <Logo onClick={() => navigate('landing')} />
          <p className="text-sm max-w-md leading-relaxed">
            Career Compass empowers students across Science, Computing, Engineering, Hospitality, Commerce,
            Humanities, Healthcare, Media, and Agriculture to discover verified career pathways, build ATS-ready
            resumes, and prepare with confidence.
          </p>
        </div>

        <div>
          <h4 className="font-display font-bold text-slate-900 dark:text-white mb-3 text-sm">Explore Platform</h4>
          <ul className="space-y-2 text-sm">
            <li><button type="button" onClick={() => navigate('careers')} className="hover:text-violet-500">Career Explorer</button></li>
            <li><button type="button" onClick={() => navigate('companies')} className="hover:text-violet-500">Company Explorer</button></li>
            <li><button type="button" onClick={() => navigate('jobs')} className="hover:text-violet-500">Job Opportunities</button></li>
            <li><button type="button" onClick={() => navigate('internships')} className="hover:text-violet-500">Internship Finder</button></li>
          </ul>
        </div>

        <div>
          <h4 className="font-display font-bold text-slate-900 dark:text-white mb-3 text-sm">Career Toolkit</h4>
          <ul className="space-y-2 text-sm">
            <li><button type="button" onClick={() => navigate('assessments')} className="hover:text-cyan-400">Skill Assessments</button></li>
            <li><button type="button" onClick={() => navigate('resume')} className="hover:text-cyan-400">AI Resume Builder</button></li>
            <li><button type="button" onClick={() => navigate('interview')} className="hover:text-cyan-400">Interview Prep</button></li>
            <li><button type="button" onClick={() => navigate('roadmap')} className="hover:text-cyan-400">Career Roadmap</button></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-200/70 dark:border-indigo-500/15 py-4 px-4 sm:px-6 text-center text-xs flex items-center justify-center gap-1.5">
        <Compass className="w-3.5 h-3.5 text-cyan-500" />
        <span>© {new Date().getFullYear()} CAREER COMPASS — Discover Your Potential. Navigate Your Future.</span>
      </div>
    </footer>
  );
};
