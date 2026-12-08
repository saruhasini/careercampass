import React, { useMemo, useState } from 'react';
import { Building2, Search, Globe, MapPin, Briefcase, GraduationCap, ExternalLink } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { VerificationBadge } from '../components/common/StatusBadges';

export const CompanyExplorerPage: React.FC = () => {
  const { catalog, user, logActivity } = useApp();
  const [query, setQuery] = useState('');
  const [streamFilter, setStreamFilter] = useState('all');

  const filteredCompanies = useMemo(() => {
    const q = query.trim().toLowerCase();
    return catalog.companies.filter((c) => {
      if (streamFilter !== 'all' && !c.streams.includes(streamFilter)) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.industry.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.availableRoles.some((r) => r.toLowerCase().includes(q)) ||
        c.locations.some((l) => l.toLowerCase().includes(q))
      );
    });
  }, [catalog.companies, query, streamFilter]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (user && query.trim()) {
      await logActivity({
        keywords: query.trim(),
        category: 'Companies',
        actionType: 'search',
        targetRoute: 'companies',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2.5">
          <Building2 className="w-7 h-7 text-cyan-500" />
          Company Explorer
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Explore verified employers, workplace environments, required skills, internship tracks, and official careers portals.
        </p>
      </div>

      <form onSubmit={handleSearch} className="glass-card rounded-2xl p-4 flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search company, industry, role, or city..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
          />
        </div>
        <select
          value={streamFilter}
          onChange={(e) => setStreamFilter(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
        >
          <option value="all">All Academic Streams</option>
          {catalog.streams.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
        <button type="submit" className="btn-primary text-sm px-5">
          Search
        </button>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredCompanies.map((comp) => (
          <div
            key={comp.id}
            onClick={() => {
              if (user) {
                void logActivity({
                  keywords: comp.name,
                  category: 'Companies',
                  actionType: 'view_company',
                  targetId: comp.id,
                  targetTitle: comp.name,
                  targetRoute: 'companies',
                });
              }
            }}
            className="glass-card rounded-3xl p-6 space-y-4 hover:border-cyan-400/50 transition-all"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-display font-extrabold text-base shadow-md shrink-0"
                  style={{ backgroundColor: comp.logoColor }}
                >
                  {comp.logoText}
                </div>
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">{comp.name}</h2>
                  <p className="text-xs text-slate-500 dark:text-cyan-300">{comp.industry}</p>
                </div>
              </div>
              <VerificationBadge status={comp.verificationStatus} compact />
            </div>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {comp.description}
            </p>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#0d1230] text-xs space-y-1.5">
              <p className="font-semibold text-slate-800 dark:text-slate-200">Workplace Environment</p>
              <p className="text-slate-600 dark:text-slate-400">{comp.workplaceEnvironment}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <p className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1 mb-1">
                  <Briefcase className="w-3.5 h-3.5 text-violet-500" /> Available Roles
                </p>
                <div className="flex flex-wrap gap-1">
                  {comp.availableRoles.map((r) => (
                    <span key={r} className="px-2 py-0.5 rounded-md bg-violet-500/10 text-violet-700 dark:text-violet-300">
                      {r}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <p className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1 mb-1">
                  <GraduationCap className="w-3.5 h-3.5 text-cyan-500" /> Internship Programs
                </p>
                <p className="text-slate-600 dark:text-slate-400">{comp.internshipPrograms.join(' • ')}</p>
              </div>
            </div>

            <div className="text-xs space-y-1.5">
              <p className="text-slate-600 dark:text-slate-300">
                <strong>Qualifications:</strong> {comp.requiredQualifications.join('; ')}
              </p>
              <p className="text-slate-600 dark:text-slate-300">
                <strong>Key Skills:</strong> {comp.requiredSkills.join(', ')}
              </p>
              <p className="text-slate-500 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-cyan-500" /> {comp.locations.join(' • ')}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-200/70 dark:border-indigo-500/20 flex flex-wrap items-center justify-between gap-2">
              <a
                href={comp.website}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-cyan-400 inline-flex items-center gap-1"
              >
                <Globe className="w-3.5 h-3.5" /> Official Website
              </a>
              <a
                href={comp.applicationUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-primary text-xs py-2 px-4"
              >
                Official Careers Portal <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
