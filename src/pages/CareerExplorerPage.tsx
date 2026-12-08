import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Filter,
  TrendingUp,
  Briefcase,
  Award,
  Building2,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  Compass,
  RotateCcw,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Career } from '../types';
import { VerificationBadge } from '../components/common/StatusBadges';

export const CareerExplorerPage: React.FC = () => {
  const {
    catalog,
    globalSearchQuery,
    setGlobalSearchQuery,
    selectedStreamFilter,
    setSelectedStreamFilter,
    selectedCourseFilter,
    setSelectedCourseFilter,
    focusedCareerId,
    setFocusedCareerId,
    user,
    logActivity,
    navigate,
  } = useApp();

  const [industryFilter, setIndustryFilter] = useState('all');
  const [qualificationFilter, setQualificationFilter] = useState('all');
  const [locationFilter, setLocationFilter] = useState('all');
  const [minSalaryLpa, setMinSalaryLpa] = useState(0);

  const industries = useMemo(
    () => Array.from(new Set(catalog.careers.map((c) => c.industry))).sort(),
    [catalog.careers]
  );

  const locations = useMemo(
    () => Array.from(new Set(catalog.careers.flatMap((c) => c.locations))).sort(),
    [catalog.careers]
  );

  const availableCourses = useMemo(() => {
    if (selectedStreamFilter === 'all') return catalog.courses;
    return catalog.courses.filter((c) => c.streamId === selectedStreamFilter);
  }, [catalog.courses, selectedStreamFilter]);

  const filteredCareers = useMemo(() => {
    const q = globalSearchQuery.trim().toLowerCase();
    return catalog.careers.filter((c) => {
      if (selectedStreamFilter !== 'all' && c.streamId !== selectedStreamFilter) return false;
      if (
        selectedCourseFilter !== 'all' &&
        !c.courses.some((cr) => cr.toLowerCase() === selectedCourseFilter.toLowerCase())
      ) {
        return false;
      }
      if (industryFilter !== 'all' && c.industry !== industryFilter) return false;
      if (
        qualificationFilter !== 'all' &&
        !c.qualifications.some((qual) => qual.toLowerCase().includes(qualificationFilter.toLowerCase()))
      ) {
        return false;
      }
      if (locationFilter !== 'all' && !c.locations.includes(locationFilter)) return false;
      if (minSalaryLpa > 0 && c.maxSalaryLpa < minSalaryLpa) return false;

      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.streamName.toLowerCase().includes(q) ||
        c.industry.toLowerCase().includes(q) ||
        c.courses.some((cr) => cr.toLowerCase().includes(q)) ||
        c.technicalSkills.some((sk) => sk.toLowerCase().includes(q))
      );
    });
  }, [
    catalog.careers,
    globalSearchQuery,
    selectedStreamFilter,
    selectedCourseFilter,
    industryFilter,
    qualificationFilter,
    locationFilter,
    minSalaryLpa,
  ]);

  const activeCareer: Career | null = useMemo(() => {
    if (focusedCareerId) {
      const found = catalog.careers.find((c) => c.id === focusedCareerId);
      if (found) return found;
    }
    return filteredCareers[0] || null;
  }, [focusedCareerId, catalog.careers, filteredCareers]);

  useEffect(() => {
    if (!focusedCareerId && filteredCareers[0]) {
      setFocusedCareerId(filteredCareers[0].id);
    }
  }, [filteredCareers, focusedCareerId, setFocusedCareerId]);

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (user && globalSearchQuery.trim()) {
      await logActivity({
        keywords: globalSearchQuery.trim(),
        category: 'Careers',
        actionType: 'search',
        targetRoute: 'careers',
      });
    }
  };

  const handleSelectCareer = async (career: Career) => {
    setFocusedCareerId(career.id);
    if (user) {
      await logActivity({
        keywords: career.title,
        category: 'Careers',
        actionType: 'view_career',
        targetId: career.id,
        targetTitle: career.title,
        targetRoute: 'careers',
      });
    }
  };

  const resetFilters = () => {
    setGlobalSearchQuery('');
    setSelectedStreamFilter('all');
    setSelectedCourseFilter('all');
    setIndustryFilter('all');
    setQualificationFilter('all');
    setLocationFilter('all');
    setMinSalaryLpa(0);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2.5">
            <Compass className="w-7 h-7 text-violet-500" />
            Career Explorer
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Inspect detailed role profiles, salary progressions, required skills, certifications, and growth outlook.
          </p>
        </div>
        <button type="button" onClick={resetFilters} className="btn-secondary text-xs self-start">
          <RotateCcw className="w-3.5 h-3.5" /> Reset Filters
        </button>
      </div>

      {/* Search and Filter Bar */}
      <form onSubmit={handleSearchSubmit} className="glass-card rounded-2xl p-4 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={globalSearchQuery}
              onChange={(e) => setGlobalSearchQuery(e.target.value)}
              placeholder="Search career title, skill, course, or industry..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
            />
          </div>
          <button type="submit" className="btn-primary text-sm px-5">
            Search & Log
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Academic Stream</label>
            <select
              value={selectedStreamFilter}
              onChange={(e) => {
                setSelectedStreamFilter(e.target.value);
                setSelectedCourseFilter('all');
              }}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-xs"
            >
              <option value="all">All 9 Streams</option>
              {catalog.streams.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Academic Course</label>
            <select
              value={selectedCourseFilter}
              onChange={(e) => setSelectedCourseFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-xs"
            >
              <option value="all">All Courses</option>
              {availableCourses.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Industry</label>
            <select
              value={industryFilter}
              onChange={(e) => setIndustryFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-xs"
            >
              <option value="all">All Industries</option>
              {industries.map((ind) => (
                <option key={ind} value={ind}>
                  {ind}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Qualification</label>
            <select
              value={qualificationFilter}
              onChange={(e) => setQualificationFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-xs"
            >
              <option value="all">Any Qualification</option>
              <option value="B.Sc">B.Sc</option>
              <option value="B.Tech">B.Tech / B.E.</option>
              <option value="B.Com">B.Com / Finance</option>
              <option value="B.A.">B.A. / Humanities</option>
              <option value="M.Sc">Master’s (M.Sc / M.A.)</option>
              <option value="Diploma">Diploma</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Location</label>
            <select
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-xs"
            >
              <option value="all">All Locations</option>
              {locations.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Min Top Salary ({minSalaryLpa === 0 ? 'Any' : `${minSalaryLpa}+ LPA`})
            </label>
            <input
              type="range"
              min={0}
              max={16}
              step={2}
              value={minSalaryLpa}
              onChange={(e) => setMinSalaryLpa(Number(e.target.value))}
              className="w-full accent-violet-600 mt-1.5"
            />
          </div>
        </div>
      </form>

      {/* Master-Detail Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left List */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500 px-1">
            <span className="inline-flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" /> Showing {filteredCareers.length} career paths
            </span>
          </div>
          {filteredCareers.length === 0 ? (
            <div className="glass-card rounded-2xl p-8 text-center space-y-3">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                No careers match those exact filters.
              </p>
              <button type="button" onClick={resetFilters} className="btn-secondary text-xs">
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[760px] overflow-y-auto pr-1">
              {filteredCareers.map((c) => {
                const selected = activeCareer?.id === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => handleSelectCareer(c)}
                    className={`w-full text-left p-4 rounded-2xl border transition-all ${
                      selected
                        ? 'bg-gradient-to-br from-violet-600/15 to-cyan-500/15 border-violet-500 shadow-md'
                        : 'glass-card hover:border-violet-400/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-violet-600 dark:text-cyan-300">
                        {c.streamName}
                      </span>
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-300">
                        {c.industryDemand} Demand
                      </span>
                    </div>
                    <h3 className="font-display font-bold text-base text-slate-900 dark:text-white mt-1">
                      {c.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">{c.description}</p>
                    <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                      <span>{c.salaryRange}</span>
                      <span className="text-violet-600 dark:text-cyan-300 font-semibold">Inspect →</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Detailed Career Card */}
        <div className="lg:col-span-7">
          {activeCareer && (
            <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200/80 dark:border-indigo-500/20 pb-5">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-violet-500/15 text-violet-700 dark:text-violet-300">
                      {activeCareer.streamName}
                    </span>
                    <VerificationBadge status={activeCareer.verificationStatus} compact />
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                    {activeCareer.title}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Industry: <strong>{activeCareer.industry}</strong> • Courses:{' '}
                    {activeCareer.courses.join(', ')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('roadmap')}
                  className="btn-primary text-xs py-2 px-4"
                >
                  Generate Roadmap
                </button>
              </div>

              <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                {activeCareer.description}
              </p>

              {/* Salary & Demand Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#0d1230] border border-slate-200/70 dark:border-indigo-500/20">
                  <p className="text-[11px] text-slate-500">Expected Salary Range</p>
                  <p className="font-bold text-sm text-slate-900 dark:text-white mt-0.5">{activeCareer.salaryRange}</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#0d1230] border border-slate-200/70 dark:border-indigo-500/20">
                  <p className="text-[11px] text-slate-500">Entry-Level Salary</p>
                  <p className="font-bold text-sm text-emerald-600 dark:text-emerald-300 mt-0.5">
                    {activeCareer.entrySalary}
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#0d1230] border border-slate-200/70 dark:border-indigo-500/20">
                  <p className="text-[11px] text-slate-500">Experienced Salary</p>
                  <p className="font-bold text-sm text-violet-600 dark:text-cyan-300 mt-0.5">
                    {activeCareer.experiencedSalary}
                  </p>
                </div>
              </div>

              {/* Roles & Responsibilities + Qualifications */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Briefcase className="w-4 h-4 text-violet-500" /> Roles & Responsibilities
                  </h3>
                  <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                    {activeCareer.responsibilities.map((r) => (
                      <li key={r} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 mt-1.5 shrink-0" />
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white">
                      Educational Qualifications
                    </h3>
                    <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                      {activeCareer.qualifications.map((q) => (
                        <li key={q}>• {q}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                      <TrendingUp className="w-4 h-4 text-cyan-500" /> Career Growth Path
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300">{activeCareer.careerGrowth}</p>
                  </div>
                </div>
              </div>

              {/* Technical & Soft Skills */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white mb-2">
                    Required Technical Skills
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {activeCareer.technicalSkills.map((sk) => (
                      <span
                        key={sk}
                        className="px-2.5 py-1 rounded-lg text-xs font-medium bg-violet-500/15 text-violet-700 dark:text-violet-300"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white mb-2">
                    Required Soft Skills
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {activeCareer.softSkills.map((sk) => (
                      <span
                        key={sk}
                        className="px-2.5 py-1 rounded-lg text-xs font-medium bg-cyan-500/15 text-cyan-700 dark:text-cyan-300"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Scope, Workplace, Pros & Cons */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#0d1230] space-y-1.5">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-violet-600 dark:text-cyan-400">
                    Future Career Scope ({activeCareer.industryDemand} Demand)
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{activeCareer.futureScope}</p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#0d1230] space-y-1.5">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-violet-600 dark:text-cyan-400">
                    Workplace Environment
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{activeCareer.workplaceEnvironment}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 space-y-2">
                  <h4 className="font-bold text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" /> Advantages
                  </h4>
                  <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                    {activeCareer.advantages.map((a) => (
                      <li key={a}>+ {a}</li>
                    ))}
                  </ul>
                </div>
                <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/20 space-y-2">
                  <h4 className="font-bold text-xs text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4" /> Challenges
                  </h4>
                  <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                    {activeCareer.challenges.map((ch) => (
                      <li key={ch}>• {ch}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Best Companies, Certifications & Locations */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-200/80 dark:border-indigo-500/20">
                <div>
                  <h4 className="font-bold text-xs text-slate-700 dark:text-slate-200 flex items-center gap-1.5 mb-2">
                    <Building2 className="w-4 h-4 text-violet-500" /> Best Hiring Companies
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {activeCareer.bestCompanies.join(' • ')}
                  </p>
                </div>
                <div>
                  <h4 className="font-bold text-xs text-slate-700 dark:text-slate-200 flex items-center gap-1.5 mb-2">
                    <Award className="w-4 h-4 text-cyan-500" /> Recommended Certifications
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {activeCareer.recommendedCertifications.join(' • ')}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-500">
                <MapPin className="w-3.5 h-3.5 text-cyan-500" />
                <span>Key Hubs: {activeCareer.locations.join(', ')}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
