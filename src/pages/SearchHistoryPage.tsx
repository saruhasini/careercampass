import React, { useMemo, useState } from 'react';
import { History, Search, Trash2, ExternalLink, Clock } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const SearchHistoryPage: React.FC = () => {
  const { workspace, deleteSearchRecord, clearSearchHistory, navigate } = useApp();
  const [filterText, setFilterText] = useState('');
  const [category, setCategory] = useState('All');

  const items = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    return workspace.searchHistory.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.keywords.toLowerCase().includes(q) ||
        (item.targetTitle || '').toLowerCase().includes(q) ||
        (item.selectedCourse || '').toLowerCase().includes(q)
      );
    });
  }, [workspace.searchHistory, filterText, category]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2.5">
            <History className="w-7 h-7 text-violet-500" />
            My Search History
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Private record of your searches, viewed careers, companies, jobs, internships, and saved opportunities.
          </p>
        </div>
        {workspace.searchHistory.length > 0 && (
          <button
            type="button"
            onClick={() => void clearSearchHistory()}
            className="btn-secondary text-xs text-rose-600 dark:text-rose-400 self-start"
          >
            <Trash2 className="w-3.5 h-3.5" /> Clear All History
          </button>
        )}
      </div>

      <div className="glass-card rounded-2xl p-4 flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="Filter by keyword, career, course, or company..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
        >
          <option value="All">All Categories</option>
          <option value="Careers">Careers</option>
          <option value="Companies">Companies</option>
          <option value="Jobs">Jobs</option>
          <option value="Internships">Internships</option>
          <option value="Learning">Learning</option>
          <option value="Courses">Courses</option>
        </select>
      </div>

      {items.length === 0 ? (
        <div className="glass-card rounded-3xl p-10 text-center space-y-3">
          <p className="font-display font-bold text-lg">No Matching Search Records</p>
          <p className="text-xs text-slate-500">
            Search careers, explore companies, or bookmark opportunities to build your personal history.
          </p>
          <button type="button" onClick={() => navigate('careers')} className="btn-primary text-xs">
            Explore Careers
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {items.map((item) => (
            <div
              key={item.id}
              className="glass-card rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-violet-500/15 text-violet-700 dark:text-cyan-300">
                    {item.category}
                  </span>
                  <span className="text-[11px] text-slate-500 capitalize">
                    {item.actionType.replace('_', ' ')}
                  </span>
                  {item.selectedCourse && (
                    <span className="text-[11px] text-slate-500">• Course: {item.selectedCourse}</span>
                  )}
                </div>
                <p className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                  {item.targetTitle || item.keywords}
                </p>
                <p className="text-[11px] text-slate-500 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {new Date(item.createdAt).toLocaleString()}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    navigate(item.targetRoute, {
                      searchQuery: item.actionType === 'search' ? item.keywords : '',
                      careerId: item.targetRoute === 'careers' ? item.targetId : undefined,
                    })
                  }
                  className="btn-secondary text-xs py-1.5 px-3"
                >
                  Reopen <ExternalLink className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => void deleteSearchRecord(item.id)}
                  className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-500/10"
                  title="Delete search record"
                  aria-label="Delete search record"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
