import React, { useState } from 'react';
import {
  Search,
  Sparkles,
  ArrowRight,
  Compass,
  Microscope,
  Cpu,
  Cog,
  Utensils,
  TrendingUp,
  BookOpen,
  HeartPulse,
  Film,
  Sprout,
  Building2,
  GraduationCap,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Map,
  ShieldCheck,
  ExternalLink,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ConnectionBanner, VerificationBadge } from '../components/common/StatusBadges';

const STREAM_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Microscope,
  Cpu,
  Cog,
  Utensils,
  TrendingUp,
  BookOpen,
  HeartPulse,
  Film,
  Sprout,
};

export const LandingPage: React.FC = () => {
  const { catalog, navigate, user, logActivity } = useApp();
  const [heroSearch, setHeroSearch] = useState('');

  const handleHeroSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = heroSearch.trim();
    if (user && q) {
      await logActivity({
        keywords: q,
        category: 'Careers',
        actionType: 'search',
        targetRoute: 'careers',
      });
    }
    navigate('careers', { searchQuery: q, streamId: 'all', courseName: 'all' });
  };

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="hero-gradient text-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-16 sm:pb-24 space-y-8">
          <ConnectionBanner />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6 animate-slide-up">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-cyan-400/30 text-cyan-300 text-xs font-bold tracking-wide">
                <Sparkles className="w-4 h-4" />
                <span>AI-POWERED CAREER GUIDANCE FOR ALL 9 ACADEMIC STREAMS</span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08]">
                Your Future Starts With{' '}
                <span className="bg-gradient-to-r from-violet-300 via-purple-200 to-cyan-300 bg-clip-text text-transparent">
                  the Right Direction.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-200/90 max-w-2xl leading-relaxed">
                <strong>Career Compass</strong> guides students across Science, IT, Engineering, Culinary Arts,
                Commerce, Humanities, Healthcare, Media, and Agriculture with personalized career paths, verified company
                insights, skill assessments, AI resume building, and step-by-step roadmaps.
              </p>

              {/* Career Search Bar */}
              <form
                onSubmit={handleHeroSearch}
                className="flex flex-col sm:flex-row gap-2.5 p-2 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/20 max-w-2xl"
              >
                <div className="flex-1 flex items-center gap-2.5 px-3">
                  <Search className="w-5 h-5 text-cyan-300 shrink-0" />
                  <input
                    type="text"
                    value={heroSearch}
                    onChange={(e) => setHeroSearch(e.target.value)}
                    placeholder="Search career, course, or skill (e.g., Data Analyst, Biotechnology, Chef)..."
                    className="w-full bg-transparent text-white placeholder-slate-300/80 text-sm py-2.5 focus:outline-none"
                  />
                </div>
                <button type="submit" className="btn-primary py-3 px-6 shrink-0">
                  Search Careers
                </button>
              </form>

              <div className="flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => navigate(user ? (user.role === 'admin' ? 'admin' : 'dashboard') : 'auth')}
                  className="btn-primary py-3.5 px-7 text-base"
                >
                  <span>{user ? 'Go to My Dashboard' : 'Get Started Free'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('careers')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-semibold bg-white/10 hover:bg-white/20 border border-white/25 text-white transition-all"
                >
                  <Compass className="w-4 h-4 text-cyan-300" />
                  <span>Explore Careers</span>
                </button>
              </div>
            </div>

            {/* Right Interactive Overview Panel */}
            <div className="lg:col-span-5">
              <div className="p-6 rounded-3xl bg-white/10 backdrop-blur-xl border border-white/20 shadow-2xl space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-cyan-300">Platform Snapshot</p>
                    <h2 className="font-display text-xl font-bold mt-0.5">Everything to Launch Your Career</h2>
                  </div>
                  <Compass className="w-8 h-8 text-cyan-300" />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: 'Academic Streams', val: `${catalog.streams.length}`, route: 'careers' as const },
                    { label: 'Guided Courses', val: `${catalog.courses.length}+`, route: 'roadmap' as const },
                    { label: 'Career Benchmarks', val: `${catalog.careers.length}+`, route: 'careers' as const },
                    { label: 'Verified Employers', val: `${catalog.companies.length}+`, route: 'companies' as const },
                  ].map((stat) => (
                    <button
                      key={stat.label}
                      type="button"
                      onClick={() => navigate(stat.route)}
                      className="text-left p-3.5 rounded-2xl bg-black/25 hover:bg-black/35 border border-white/10 transition-colors"
                    >
                      <p className="text-2xl font-display font-extrabold text-cyan-300">{stat.val}</p>
                      <p className="text-xs text-slate-200 mt-0.5">{stat.label}</p>
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => navigate('assessments')}
                    className="p-2.5 rounded-xl bg-violet-500/25 hover:bg-violet-500/40 text-xs font-semibold text-center"
                  >
                    Skill Test
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('resume')}
                    className="p-2.5 rounded-xl bg-purple-500/25 hover:bg-purple-500/40 text-xs font-semibold text-center"
                  >
                    Resume AI
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('interview')}
                    className="p-2.5 rounded-xl bg-cyan-500/25 hover:bg-cyan-500/40 text-xs font-semibold text-center"
                  >
                    Mock Interview
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Academic Course Categories (9 Streams) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-cyan-400">
              Academic Streams & Courses
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
              Guidance Across Every Educational Background
            </h2>
          </div>
          <button type="button" onClick={() => navigate('careers')} className="btn-secondary text-xs self-start">
            Browse All Careers →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {catalog.streams.map((stream) => {
            const Icon = STREAM_ICONS[stream.icon] || Compass;
            const streamCourses = catalog.courses.filter((c) => c.streamId === stream.id);
            return (
              <div
                key={stream.id}
                onClick={() => navigate('careers', { streamId: stream.id, courseName: 'all' })}
                className="cursor-pointer glass-card rounded-3xl p-6 space-y-4 hover:border-violet-500/50 hover:-translate-y-0.5 transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${stream.color} text-white flex items-center justify-center shadow-md`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">{stream.name}</h3>
                    <p className="text-[11px] text-slate-500">{streamCourses.length} courses supported</p>
                  </div>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{stream.description}</p>
                <div className="flex flex-wrap gap-1.5">
                  {streamCourses.slice(0, 5).map((course) => (
                    <span
                      key={course.id}
                      className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300"
                    >
                      {course.name}
                    </span>
                  ))}
                  {streamCourses.length > 5 && (
                    <span className="px-2 py-0.5 rounded-md text-[11px] text-violet-600 dark:text-cyan-300 font-semibold">
                      +{streamCourses.length - 5} more
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Popular Career Opportunities */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-cyan-400">
              High-Demand Pathways
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
              Popular Career Opportunities
            </h2>
          </div>
          <button type="button" onClick={() => navigate('careers')} className="btn-secondary text-xs self-start">
            Open Career Explorer →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {catalog.careers.slice(0, 6).map((career) => (
            <div key={career.id} className="glass-card rounded-3xl p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-violet-600 dark:text-cyan-300">
                    {career.streamName}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                    {career.industryDemand} Demand
                  </span>
                </div>
                <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">{career.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">{career.description}</p>
                <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-300">{career.salaryRange}</p>
              </div>
              <button
                type="button"
                onClick={() => navigate('careers', { careerId: career.id, streamId: career.streamId })}
                className="btn-secondary text-xs w-full justify-between"
              >
                <span>Inspect Role & Salary</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Companies */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-cyan-400">
              Verified Employers
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
              Featured Companies Hiring Graduates
            </h2>
          </div>
          <button type="button" onClick={() => navigate('companies')} className="btn-secondary text-xs self-start">
            View All Companies →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {catalog.companies.slice(0, 4).map((comp) => (
            <div key={comp.id} className="glass-card rounded-3xl p-5 space-y-3">
              <div className="flex items-center gap-3">
                <div
                  className="w-11 h-11 rounded-2xl flex items-center justify-center text-white font-display font-extrabold text-sm shrink-0"
                  style={{ backgroundColor: comp.logoColor }}
                >
                  {comp.logoText}
                </div>
                <div className="min-w-0">
                  <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white truncate">{comp.name}</h3>
                  <p className="text-[11px] text-slate-500 truncate">{comp.industry}</p>
                </div>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">{comp.description}</p>
              <div className="flex items-center justify-between pt-2 border-t border-slate-200/70 dark:border-indigo-500/20">
                <VerificationBadge status={comp.verificationStatus} compact />
                <button
                  type="button"
                  onClick={() => navigate('companies')}
                  className="text-xs font-semibold text-violet-600 dark:text-cyan-300 hover:underline inline-flex items-center gap-1"
                >
                  Explore <Building2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Latest Internships */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-cyan-400">
              Early Career Programs
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
              Latest Internship Blueprints
            </h2>
          </div>
          <button type="button" onClick={() => navigate('internships')} className="btn-secondary text-xs self-start">
            Open Internship Finder →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {catalog.internships.slice(0, 3).map((intern) => (
            <div key={intern.id} className="glass-card rounded-3xl p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <VerificationBadge status={intern.verificationStatus} compact />
                  <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-300">
                    {intern.compensation}
                  </span>
                </div>
                <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">{intern.title}</h3>
                <p className="text-xs font-semibold text-violet-600 dark:text-cyan-300">{intern.companyName}</p>
                <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">{intern.description}</p>
              </div>
              <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-200/70 dark:border-indigo-500/20">
                <span className="text-slate-500 flex items-center gap-1">
                  <GraduationCap className="w-3.5 h-3.5 text-cyan-500" /> {intern.duration}
                </span>
                <a
                  href={intern.applicationUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-violet-600 dark:text-cyan-300 font-semibold inline-flex items-center gap-1 hover:underline"
                >
                  Official Portal <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works & Why Choose Career Compass */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 glass-card rounded-3xl p-6 sm:p-8 space-y-5">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-cyan-400">
              How It Works
            </span>
            <h2 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
              4 Steps From Course Selection to Job Offer
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              {
                step: '01',
                title: 'Create Your Student Profile',
                desc: 'Select your academic stream, course, skills, interests, and preferred job location.',
                icon: CheckCircle2,
              },
              {
                step: '02',
                title: 'Assess Skills & Readiness',
                desc: 'Take stream-specific tests covering technical, aptitude, reasoning, and soft skills.',
                icon: ClipboardCheck,
              },
              {
                step: '03',
                title: 'Follow a Custom Roadmap',
                desc: 'Generate a milestone checklist and learn from curated free & certified courses.',
                icon: Map,
              },
              {
                step: '04',
                title: 'Build Resume & Apply',
                desc: 'Export a tailored PDF resume, practice mock interviews, and track applications.',
                icon: FileText,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="p-4 rounded-2xl bg-slate-50 dark:bg-[#0d1230] border border-slate-200/70 dark:border-indigo-500/20 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-cyan-500">STEP {item.step}</span>
                    <Icon className="w-4 h-4 text-violet-500" />
                  </div>
                  <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white">{item.title}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 hero-gradient text-white rounded-3xl p-6 sm:p-8 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-300">
              <ShieldCheck className="w-4 h-4" /> Why Choose Career Compass
            </span>
            <h2 className="font-display text-2xl font-extrabold">Built for Real Student Clarity</h2>
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-200">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-cyan-300 shrink-0 mt-0.5" />
                <span>Covers 9 diverse academic streams—not just software engineering.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-cyan-300 shrink-0 mt-0.5" />
                <span>Zero fabricated vacancies: verified employers and clearly labeled sample blueprints.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-cyan-300 shrink-0 mt-0.5" />
                <span>Private search history, saved jobs, and assessment analytics protected via RLS.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-cyan-300 shrink-0 mt-0.5" />
                <span>All-in-one workspace: Career Explorer, Resume PDF export, Roadmaps & Interview Prep.</span>
              </li>
            </ul>
          </div>

          <button
            type="button"
            onClick={() => navigate(user ? 'dashboard' : 'auth')}
            className="w-full py-3 rounded-xl font-bold text-sm bg-white text-slate-900 hover:bg-cyan-50 transition-colors"
          >
            {user ? 'Open Personalized Dashboard' : 'Create Free Student Account'}
          </button>
        </div>
      </section>
    </div>
  );
};
