import React, { useMemo, useState } from 'react';
import { BookOpen, Search, ExternalLink, CheckCircle2, Circle, Clock, Award } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const LearningHubPage: React.FC = () => {
  const { catalog, workspace, toggleLearningCompleted, user, logActivity } = useApp();
  const [query, setQuery] = useState('');
  const [streamFilter, setStreamFilter] = useState(user?.academicStream || 'all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [freeOnly, setFreeOnly] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return catalog.learningResources.filter((r) => {
      if (streamFilter !== 'all' && !r.streamIds.includes(streamFilter)) return false;
      if (typeFilter !== 'all' && r.type !== typeFilter) return false;
      if (freeOnly && !r.isFree) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.provider.toLowerCase().includes(q) ||
        r.platform.toLowerCase().includes(q) ||
        r.skillsCovered.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [catalog.learningResources, query, streamFilter, typeFilter, freeOnly]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (user && query.trim()) {
      await logActivity({
        keywords: query.trim(),
        category: 'Learning',
        actionType: 'search',
        targetRoute: 'learning',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2.5">
            <BookOpen className="w-7 h-7 text-violet-500" />
            Learning & Certification Hub
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Curated free courses, paid specializations, and industry-recognized certifications across all 9 streams.
          </p>
        </div>
        <div className="px-4 py-2 rounded-xl glass-card text-xs font-semibold flex items-center gap-2">
          <Award className="w-4 h-4 text-emerald-500" />
          <span>Completed: {workspace.completedLearningIds.length} / {catalog.learningResources.length}</span>
        </div>
      </div>

      <form onSubmit={handleSearch} className="glass-card rounded-2xl p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        <div className="md:col-span-4 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search course, platform, or skill..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
          />
        </div>
        <select
          value={streamFilter}
          onChange={(e) => setStreamFilter(e.target.value)}
          className="md:col-span-3 px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
        >
          <option value="all">All Streams</option>
          {catalog.streams.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="md:col-span-3 px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
        >
          <option value="all">All Types</option>
          <option value="Free Course">Free Courses</option>
          <option value="Paid Course">Paid Courses</option>
          <option value="Certification">Certifications</option>
          <option value="Skill Program">Skill Programs</option>
        </select>
        <label className="md:col-span-2 flex items-center gap-2 text-xs font-semibold cursor-pointer px-2">
          <input
            type="checkbox"
            checked={freeOnly}
            onChange={(e) => setFreeOnly(e.target.checked)}
            className="rounded accent-violet-600 w-4 h-4"
          />
          Free Only
        </label>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((res) => {
          const done = workspace.completedLearningIds.includes(res.id);
          return (
            <div key={res.id} className="glass-card rounded-3xl p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-violet-500/15 text-violet-700 dark:text-violet-300">
                    {res.type}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                      res.isFree
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300'
                    }`}
                  >
                    {res.cost}
                  </span>
                </div>

                <div>
                  <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white leading-snug">
                    {res.title}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-cyan-300 mt-0.5">
                    {res.provider} • {res.platform}
                  </p>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{res.description}</p>

                <div className="flex flex-wrap gap-1.5">
                  {res.skillsCovered.map((sk) => (
                    <span
                      key={sk}
                      className="px-2 py-0.5 rounded-md text-[11px] bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200/70 dark:border-indigo-500/20 space-y-3">
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> {res.duration}
                  </span>
                  <span>Level: {res.difficulty}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void toggleLearningCompleted(res.id)}
                    className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 border transition-colors ${
                      done
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                        : 'btn-secondary'
                    }`}
                  >
                    {done ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Circle className="w-3.5 h-3.5" />}
                    {done ? 'Completed' : 'Mark Done'}
                  </button>
                  <a
                    href={res.url}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-primary text-xs py-2 px-3.5"
                  >
                    Open <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
