import React, { useMemo, useState } from 'react';
import {
  Briefcase,
  Search,
  Bookmark,
  BookmarkCheck,
  MapPin,
  ExternalLink,
  Info,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { VerificationBadge } from '../components/common/StatusBadges';

export const JobsPage: React.FC = () => {
  const { catalog, workspace, toggleSaveJob, user, logActivity } = useApp();
  const [query, setQuery] = useState('');
  const [streamFilter, setStreamFilter] = useState('all');
  const [workModeFilter, setWorkModeFilter] = useState('all');
  const [savedOnly, setSavedOnly] = useState(false);

  const filteredJobs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return catalog.jobs.filter((job) => {
      if (savedOnly && !workspace.savedJobIds.includes(job.id)) return false;
      if (streamFilter !== 'all' && job.streamId !== streamFilter) return false;
      if (workModeFilter !== 'all' && job.workMode !== workModeFilter) return false;
      if (!q) return true;
      return (
        job.title.toLowerCase().includes(q) ||
        job.companyName.toLowerCase().includes(q) ||
        job.location.toLowerCase().includes(q) ||
        job.requiredSkills.some((s) => s.toLowerCase().includes(q)) ||
        job.courses.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [catalog.jobs, query, streamFilter, workModeFilter, savedOnly, workspace.savedJobIds]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (user && query.trim()) {
      await logActivity({
        keywords: query.trim(),
        category: 'Jobs',
        actionType: 'search',
        targetRoute: 'jobs',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2.5">
            <Briefcase className="w-7 h-7 text-violet-500" />
            Job Opportunities
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Explore role benchmarks, qualifications, salary ranges, and official employer career links.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setSavedOnly((v) => !v)}
          className={`text-xs px-4 py-2.5 rounded-xl font-semibold border inline-flex items-center gap-2 transition-colors ${
            savedOnly
              ? 'bg-violet-600 text-white border-violet-600'
              : 'btn-secondary'
          }`}
        >
          <Bookmark className="w-4 h-4" />
          Saved Jobs ({workspace.savedJobIds.length})
        </button>
      </div>

      {/* Transparency notice */}
      <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-800 dark:text-amber-200 flex items-start gap-2.5">
        <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" />
        <span>
          <strong>Data Transparency:</strong> Career Compass never fabricates live job vacancies. Roles marked{' '}
          <em>Sample Blueprint</em> represent verified entry-level job patterns and link directly to each employer’s
          official careers portal where live openings can be confirmed.
        </span>
      </div>

      {/* Search & Filters */}
      <form onSubmit={handleSearch} className="glass-card rounded-2xl p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-5 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search job title, skill, company, or location..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
          />
        </div>
        <select
          value={streamFilter}
          onChange={(e) => setStreamFilter(e.target.value)}
          className="md:col-span-4 px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
        >
          <option value="all">All Academic Streams</option>
          {catalog.streams.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
        <select
          value={workModeFilter}
          onChange={(e) => setWorkModeFilter(e.target.value)}
          className="md:col-span-2 px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
        >
          <option value="all">All Modes</option>
          <option value="Onsite">Onsite</option>
          <option value="Hybrid">Hybrid</option>
          <option value="Remote">Remote</option>
        </select>
        <button type="submit" className="md:col-span-1 btn-primary text-sm">
          Go
        </button>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {filteredJobs.map((job) => {
          const isSaved = workspace.savedJobIds.includes(job.id);
          return (
            <div
              key={job.id}
              onClick={() => {
                if (user) {
                  void logActivity({
                    keywords: job.title,
                    category: 'Jobs',
                    actionType: 'view_job',
                    targetId: job.id,
                    targetTitle: `${job.title} — ${job.companyName}`,
                    targetRoute: 'jobs',
                  });
                }
              }}
              className="glass-card rounded-3xl p-6 flex flex-col justify-between space-y-4 hover:border-violet-400/50 transition-all"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <VerificationBadge status={job.verificationStatus} />
                    <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white mt-2">
                      {job.title}
                    </h2>
                    <p className="text-xs font-semibold text-violet-600 dark:text-cyan-300 mt-0.5">
                      {job.companyName} • {job.workMode} • {job.experience}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      void toggleSaveJob(job.id, job.title);
                    }}
                    className={`p-2.5 rounded-xl border transition-colors ${
                      isSaved
                        ? 'bg-violet-600 text-white border-violet-600'
                        : 'border-slate-200 dark:border-indigo-500/25 text-slate-500 hover:text-violet-500'
                    }`}
                    title={isSaved ? 'Remove bookmark' : 'Bookmark job'}
                  >
                    {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                  </button>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">{job.description}</p>

                <div className="flex flex-wrap gap-1.5">
                  {job.requiredSkills.map((sk) => (
                    <span
                      key={sk}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300"
                    >
                      {sk}
                    </span>
                  ))}
                </div>

                <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1">
                  <p>
                    <strong>Qualifications:</strong> {job.qualifications.join(', ')}
                  </p>
                  <p>
                    <strong>Typical Salary:</strong>{' '}
                    <span className="text-emerald-600 dark:text-emerald-300 font-semibold">{job.salaryRange}</span>
                  </p>
                  <p className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-cyan-500" /> {job.location}
                  </p>
                </div>

                {job.sampleNotice && (
                  <p className="text-[11px] text-amber-700 dark:text-amber-300/90 bg-amber-500/10 rounded-xl p-2.5">
                    {job.sampleNotice}
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-slate-200/70 dark:border-indigo-500/20 flex items-center justify-between gap-3">
                <span className="text-[11px] text-slate-500">Courses: {job.courses.slice(0, 2).join(', ')}</span>
                <a
                  href={job.applicationUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="btn-primary text-xs py-2 px-4 shrink-0"
                >
                  Check Official Portal <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
