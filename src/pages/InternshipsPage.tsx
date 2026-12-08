import React, { useMemo, useState } from 'react';
import {
  GraduationCap,
  Search,
  Bookmark,
  BookmarkCheck,
  Clock,
  MapPin,
  ExternalLink,
  Info,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { InternshipAppStatus } from '../types';
import { VerificationBadge } from '../components/common/StatusBadges';

const STATUS_OPTIONS: InternshipAppStatus[] = ['Saved', 'Applied', 'Interviewing', 'Offered'];

export const InternshipsPage: React.FC = () => {
  const {
    catalog,
    workspace,
    toggleSaveInternship,
    updateInternshipStatus,
    user,
    logActivity,
  } = useApp();

  const [query, setQuery] = useState('');
  const [streamFilter, setStreamFilter] = useState('all');
  const [compFilter, setCompFilter] = useState<'all' | 'Paid' | 'Unpaid'>('all');
  const [showTrackerOnly, setShowTrackerOnly] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return catalog.internships.filter((item) => {
      const tracked = workspace.savedInternships.some((s) => s.internshipId === item.id);
      if (showTrackerOnly && !tracked) return false;
      if (streamFilter !== 'all' && item.streamId !== streamFilter) return false;
      if (compFilter !== 'all' && item.compensation !== compFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.companyName.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.eligibleCourses.some((c) => c.toLowerCase().includes(q)) ||
        item.requiredSkills.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [catalog.internships, query, streamFilter, compFilter, showTrackerOnly, workspace.savedInternships]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (user && query.trim()) {
      await logActivity({
        keywords: query.trim(),
        category: 'Internships',
        actionType: 'search',
        targetRoute: 'internships',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2.5">
            <GraduationCap className="w-7 h-7 text-cyan-500" />
            Internship Finder & Application Tracker
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Discover course-eligible internships, save targets, and track your status from Saved to Offered.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowTrackerOnly((v) => !v)}
          className={`text-xs px-4 py-2.5 rounded-xl font-semibold border inline-flex items-center gap-2 ${
            showTrackerOnly ? 'bg-cyan-600 text-white border-cyan-600' : 'btn-secondary'
          }`}
        >
          <Bookmark className="w-4 h-4" />
          My Tracker ({workspace.savedInternships.length})
        </button>
      </div>

      <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-800 dark:text-amber-200 flex items-start gap-2.5">
        <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" />
        <span>
          Internship entries marked <em>Sample Blueprint</em> summarize recurring student programs by verified employers
          and link to official careers portals so you never rely on stale or invented deadlines.
        </span>
      </div>

      <form onSubmit={handleSearch} className="glass-card rounded-2xl p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-5 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search internship, course eligibility, skill, or city..."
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
          value={compFilter}
          onChange={(e) => setCompFilter(e.target.value as 'all' | 'Paid' | 'Unpaid')}
          className="md:col-span-2 px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
        >
          <option value="all">Paid & Unpaid</option>
          <option value="Paid">Paid Only</option>
          <option value="Unpaid">Academic / Unpaid</option>
        </select>
        <button type="submit" className="md:col-span-1 btn-primary text-sm">
          Go
        </button>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {filtered.map((intern) => {
          const savedRecord = workspace.savedInternships.find((s) => s.internshipId === intern.id);
          return (
            <div
              key={intern.id}
              onClick={() => {
                if (user) {
                  void logActivity({
                    keywords: intern.title,
                    category: 'Internships',
                    actionType: 'view_internship',
                    targetId: intern.id,
                    targetTitle: `${intern.title} — ${intern.companyName}`,
                    targetRoute: 'internships',
                  });
                }
              }}
              className="glass-card rounded-3xl p-6 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <VerificationBadge status={intern.verificationStatus} compact />
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          intern.compensation === 'Paid'
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'bg-slate-500/15 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {intern.stipendLabel}
                      </span>
                    </div>
                    <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white mt-2">
                      {intern.title}
                    </h2>
                    <p className="text-xs font-semibold text-violet-600 dark:text-cyan-300">{intern.companyName}</p>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      void toggleSaveInternship(intern.id, intern.title);
                    }}
                    className={`p-2.5 rounded-xl border transition-colors ${
                      savedRecord
                        ? 'bg-cyan-600 text-white border-cyan-600'
                        : 'border-slate-200 dark:border-indigo-500/25 text-slate-500 hover:text-cyan-500'
                    }`}
                    title={savedRecord ? 'Remove from tracker' : 'Save to tracker'}
                  >
                    {savedRecord ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                  </button>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">{intern.description}</p>

                <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1">
                  <p>
                    <strong>Eligible Courses:</strong> {intern.eligibleCourses.join(', ')}
                  </p>
                  <p>
                    <strong>Required Skills:</strong> {intern.requiredSkills.join(', ')}
                  </p>
                  <div className="flex flex-wrap gap-4 pt-1">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-cyan-500" /> {intern.location}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-violet-500" /> {intern.duration}
                    </span>
                    <span>Deadline: {intern.deadline}</span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200/70 dark:border-indigo-500/20 flex flex-wrap items-center justify-between gap-3">
                {savedRecord ? (
                  <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                    <span className="text-[11px] font-semibold text-slate-500">Status:</span>
                    <select
                      value={savedRecord.status}
                      onChange={(e) =>
                        void updateInternshipStatus(intern.id, e.target.value as InternshipAppStatus)
                      }
                      className="px-2.5 py-1 rounded-lg bg-violet-500/10 border border-violet-500/30 text-xs font-semibold text-violet-700 dark:text-cyan-300"
                    >
                      {STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <span className="text-[11px] text-slate-500">Bookmark to track application status</span>
                )}

                <a
                  href={intern.applicationUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="btn-primary text-xs py-2 px-4"
                >
                  Apply on Official Portal <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
