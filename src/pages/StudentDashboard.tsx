import React, { useMemo } from 'react';
import {
  Compass,
  Building2,
  Briefcase,
  GraduationCap,
  ClipboardCheck,
  Bookmark,
  History,
  BookOpen,
  UserCog,
  ArrowRight,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { useApp } from '../context/AppContext';
import { ConnectionBanner, VerificationBadge } from '../components/common/StatusBadges';

export const StudentDashboard: React.FC = () => {
  const { user, catalog, workspace, navigate } = useApp();

  const streamName = useMemo(
    () => catalog.streams.find((s) => s.id === user?.academicStream)?.name || 'Academic Stream',
    [catalog.streams, user?.academicStream]
  );

  // Personalized Career Recommendations based on stream, course, skills, interests, and goals
  const recommendedCareers = useMemo(() => {
    if (!user) return catalog.careers.slice(0, 4);
    const goalLower = user.careerGoals.toLowerCase();
    const courseLower = user.course.toLowerCase();
    const skillLower = user.skills.map((s) => s.toLowerCase());

    const scored = catalog.careers.map((c) => {
      let score = 0;
      if (c.streamId === user.academicStream) score += 50;
      if (c.courses.some((cr) => cr.toLowerCase() === courseLower)) score += 35;
      if (goalLower && (c.title.toLowerCase().includes(goalLower) || goalLower.includes(c.title.toLowerCase()))) score += 30;
      c.technicalSkills.forEach((sk) => {
        if (skillLower.some((us) => sk.toLowerCase().includes(us) || us.includes(sk.toLowerCase()))) score += 8;
      });
      return { career: c, score };
    });

    return scored
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)
      .map((item) => item.career);
  }, [catalog.careers, user]);

  const recommendedCompanies = useMemo(() => {
    if (!user) return catalog.companies.slice(0, 4);
    const matched = catalog.companies.filter((c) => c.streams.includes(user.academicStream));
    return (matched.length ? matched : catalog.companies).slice(0, 4);
  }, [catalog.companies, user]);

  const recommendedJobs = useMemo(() => {
    if (!user) return catalog.jobs.slice(0, 3);
    const matched = catalog.jobs.filter((j) => j.streamId === user.academicStream);
    return (matched.length ? matched : catalog.jobs).slice(0, 3);
  }, [catalog.jobs, user]);

  const recommendedInternships = useMemo(() => {
    if (!user) return catalog.internships.slice(0, 3);
    const matched = catalog.internships.filter((i) => i.streamId === user.academicStream);
    return (matched.length ? matched : catalog.internships).slice(0, 3);
  }, [catalog.internships, user]);

  const recommendedLearning = useMemo(() => {
    if (!user) return catalog.learningResources.slice(0, 3);
    const matched = catalog.learningResources.filter((r) => r.streamIds.includes(user.academicStream));
    return (matched.length ? matched : catalog.learningResources).slice(0, 3);
  }, [catalog.learningResources, user]);

  const savedJobsList = useMemo(
    () => catalog.jobs.filter((j) => workspace.savedJobIds.includes(j.id)),
    [catalog.jobs, workspace.savedJobIds]
  );

  // Career Readiness Score calculation
  const readiness = useMemo(() => {
    const profileScore = user && user.skills.length >= 2 && user.careerGoals ? 25 : 15;
    const latestAssessment = workspace.assessmentResults[0];
    const assessmentScore = latestAssessment ? Math.round((latestAssessment.percentage / 100) * 30) : 0;
    const resumeScore = workspace.resume ? 20 : 0;
    const learningScore = Math.min(15, workspace.completedLearningIds.length * 5);
    const roadmapStepsDone = Object.values(workspace.roadmapProgress).reduce((acc, arr) => acc + arr.length, 0);
    const roadmapScore = Math.min(10, roadmapStepsDone * 2);
    const total = Math.min(100, profileScore + assessmentScore + resumeScore + learningScore + roadmapScore);

    return {
      total,
      breakdown: [
        { area: 'Profile', score: Math.round((profileScore / 25) * 100) },
        { area: 'Assessment', score: latestAssessment ? latestAssessment.percentage : 0 },
        { area: 'Resume', score: workspace.resume ? 100 : 15 },
        { area: 'Learning', score: Math.round((learningScore / 15) * 100) },
        { area: 'Roadmap', score: Math.round((roadmapScore / 10) * 100) },
      ],
    };
  }, [user, workspace]);

  if (!user) return null;

  return (
    <div className="space-y-6">
      <ConnectionBanner />

      {/* Welcome Banner + Readiness Score */}
      <div className="hero-gradient text-white rounded-3xl p-6 sm:p-8 shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-8 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-cyan-300 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{streamName} • {user.course || 'Course Selected'}</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold">
            Welcome back, {user.fullName}!
          </h1>
          <p className="text-xs sm:text-sm text-slate-200 max-w-2xl">
            Qualification: <strong>{user.academicQualification || 'Undergraduate'}</strong> • Target Goal:{' '}
            <strong className="text-cyan-300">{user.careerGoals || 'Career Exploration'}</strong> • Preferred Location:{' '}
            <strong>{user.preferredLocation || 'Flexible'}</strong>
          </p>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {user.skills.slice(0, 6).map((sk) => (
              <span key={sk} className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-white/15 text-white">
                {sk}
              </span>
            ))}
          </div>
          <div className="flex flex-wrap gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => navigate('assessments')}
              className="py-2 px-4 rounded-xl text-xs font-bold bg-white text-slate-900 hover:bg-cyan-50"
            >
              Take Skill Assessment
            </button>
            <button
              type="button"
              onClick={() => navigate('roadmap')}
              className="py-2 px-4 rounded-xl text-xs font-bold bg-violet-500/35 hover:bg-violet-500/50 text-white"
            >
              Open My Roadmap
            </button>
            <button
              type="button"
              onClick={() => navigate('profile')}
              className="py-2 px-3.5 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/20 inline-flex items-center gap-1"
            >
              <UserCog className="w-3.5 h-3.5" /> Edit Profile
            </button>
          </div>
        </div>

        <div className="lg:col-span-4 p-5 rounded-2xl bg-black/25 backdrop-blur border border-white/15 space-y-2.5">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-cyan-300 uppercase tracking-wider">Career Readiness Score</span>
            <TrendingUp className="w-4 h-4 text-cyan-300" />
          </div>
          <p className="font-display text-4xl font-extrabold">{readiness.total}%</p>
          <div className="h-2.5 rounded-full bg-white/20 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-400 to-cyan-300 transition-all"
              style={{ width: `${readiness.total}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-200/90">
            Complete skill tests, save your resume, and check off roadmap steps to boost your score.
          </p>
        </div>
      </div>

      {/* Readiness Chart + Latest Assessment Results */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 glass-card rounded-3xl p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-violet-500" /> Readiness Breakdown
            </h2>
            <span className="text-xs text-slate-500">Live Account Metrics</span>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={readiness.breakdown} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#6366f122" />
                <XAxis dataKey="area" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="score" fill="#7c3aed" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 glass-card rounded-3xl p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white flex items-center gap-2">
                <ClipboardCheck className="w-5 h-5 text-cyan-500" /> Skill Assessment Results
              </h2>
              <button
                type="button"
                onClick={() => navigate('assessments')}
                className="text-xs font-semibold text-violet-600 dark:text-cyan-300 hover:underline"
              >
                All Tests →
              </button>
            </div>
            {workspace.assessmentResults.length === 0 ? (
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#0d1230] text-xs text-slate-600 dark:text-slate-300 space-y-2">
                <p>You have not completed a skill assessment yet.</p>
                <button type="button" onClick={() => navigate('assessments')} className="btn-primary text-xs py-2">
                  Start {streamName} Test
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {workspace.assessmentResults.slice(0, 3).map((res) => (
                  <div
                    key={res.id}
                    className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#0d1230] border border-slate-200/70 dark:border-indigo-500/20 flex items-center justify-between"
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-900 dark:text-white">{res.streamName}</p>
                      <p className="text-[11px] text-slate-500">
                        Strengths: {res.strengths.slice(0, 2).join(', ')}
                      </p>
                    </div>
                    <span className="text-lg font-display font-extrabold text-violet-600 dark:text-cyan-300">
                      {res.percentage}%
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recommended Careers & Companies */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 glass-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white flex items-center gap-2">
              <Compass className="w-5 h-5 text-violet-500" /> Recommended Careers for {user.course || streamName}
            </h2>
            <button
              type="button"
              onClick={() => navigate('careers', { streamId: user.academicStream })}
              className="text-xs font-semibold text-violet-600 dark:text-cyan-300 hover:underline"
            >
              Explore All →
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {recommendedCareers.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => navigate('careers', { careerId: c.id, streamId: c.streamId })}
                className="text-left p-4 rounded-2xl bg-slate-50 dark:bg-[#0d1230] border border-slate-200/70 dark:border-indigo-500/20 hover:border-violet-400 transition-all space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold text-violet-600 dark:text-cyan-300">{c.industry}</span>
                  <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-300">
                    {c.industryDemand}
                  </span>
                </div>
                <p className="font-display font-bold text-sm text-slate-900 dark:text-white">{c.title}</p>
                <p className="text-[11px] text-slate-500">{c.salaryRange}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 glass-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white flex items-center gap-2">
              <Building2 className="w-5 h-5 text-cyan-500" /> Recommended Companies
            </h2>
            <button
              type="button"
              onClick={() => navigate('companies')}
              className="text-xs font-semibold text-violet-600 dark:text-cyan-300 hover:underline"
            >
              View All →
            </button>
          </div>
          <div className="space-y-2.5">
            {recommendedCompanies.map((comp) => (
              <div
                key={comp.id}
                onClick={() => navigate('companies')}
                className="cursor-pointer p-3.5 rounded-2xl bg-slate-50 dark:bg-[#0d1230] border border-slate-200/70 dark:border-indigo-500/20 hover:border-cyan-400 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-xs shrink-0"
                    style={{ backgroundColor: comp.logoColor }}
                  >
                    {comp.logoText}
                  </div>
                  <div className="min-w-0">
                    <p className="font-display font-bold text-sm text-slate-900 dark:text-white truncate">
                      {comp.name}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">{comp.availableRoles.slice(0, 2).join(', ')}</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Jobs, Internships, Saved Jobs, Recent Searches & Learning */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Stream Job & Internship Matches */}
        <div className="glass-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-violet-500" /> Matched Jobs & Internships
            </h2>
            <button type="button" onClick={() => navigate('jobs')} className="text-xs text-violet-600 dark:text-cyan-300 hover:underline">
              Jobs →
            </button>
          </div>
          <div className="space-y-2.5">
            {recommendedJobs.map((j) => (
              <div key={j.id} onClick={() => navigate('jobs')} className="cursor-pointer p-3 rounded-xl bg-slate-50 dark:bg-[#0d1230] space-y-1">
                <div className="flex items-center justify-between gap-1">
                  <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{j.title}</p>
                  <VerificationBadge status={j.verificationStatus} compact />
                </div>
                <p className="text-[11px] text-slate-500">{j.companyName} • {j.salaryRange}</p>
              </div>
            ))}
            {recommendedInternships.slice(0, 2).map((i) => (
              <div key={i.id} onClick={() => navigate('internships')} className="cursor-pointer p-3 rounded-xl bg-cyan-500/5 border border-cyan-500/20 space-y-1">
                <div className="flex items-center justify-between gap-1">
                  <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{i.title}</p>
                  <GraduationCap className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
                </div>
                <p className="text-[11px] text-slate-500">{i.companyName} • {i.duration}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Saved Jobs & Recent Searches */}
        <div className="glass-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-cyan-500" /> Saved Jobs ({savedJobsList.length})
            </h2>
            <button type="button" onClick={() => navigate('jobs')} className="text-xs text-violet-600 dark:text-cyan-300 hover:underline">
              Manage →
            </button>
          </div>
          {savedJobsList.length === 0 ? (
            <p className="text-xs text-slate-500">No jobs bookmarked yet. Save roles from Job Opportunities.</p>
          ) : (
            <div className="space-y-2">
              {savedJobsList.slice(0, 3).map((sj) => (
                <div key={sj.id} onClick={() => navigate('jobs')} className="cursor-pointer p-3 rounded-xl bg-slate-50 dark:bg-[#0d1230]">
                  <p className="text-xs font-bold text-slate-900 dark:text-white">{sj.title}</p>
                  <p className="text-[11px] text-slate-500">{sj.companyName} • {sj.location}</p>
                </div>
              ))}
            </div>
          )}

          <div className="pt-2 border-t border-slate-200/70 dark:border-indigo-500/20 space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                <History className="w-4 h-4 text-violet-500" /> Recent Searches
              </h3>
              <button type="button" onClick={() => navigate('history')} className="text-xs text-violet-600 dark:text-cyan-300 hover:underline">
                Full History →
              </button>
            </div>
            {workspace.searchHistory.length === 0 ? (
              <p className="text-xs text-slate-500">Your searches and viewed careers will appear here.</p>
            ) : (
              workspace.searchHistory.slice(0, 3).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.targetRoute, { searchQuery: item.keywords, careerId: item.targetId })}
                  className="w-full text-left p-2.5 rounded-xl bg-slate-50 dark:bg-[#0d1230] hover:border-violet-400 border border-transparent text-xs flex items-center justify-between"
                >
                  <span className="truncate font-medium">{item.keywords}</span>
                  <span className="text-[10px] text-slate-400 shrink-0 ml-2">{item.category}</span>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Learning Recommendations */}
        <div className="glass-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-violet-500" /> Learning Recommendations
            </h2>
            <button type="button" onClick={() => navigate('learning')} className="text-xs text-violet-600 dark:text-cyan-300 hover:underline">
              Hub →
            </button>
          </div>
          <div className="space-y-2.5">
            {recommendedLearning.map((res) => (
              <div key={res.id} className="p-3 rounded-xl bg-slate-50 dark:bg-[#0d1230] space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-violet-500/15 text-violet-700 dark:text-cyan-300">
                    {res.type}
                  </span>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-300 font-semibold">{res.cost}</span>
                </div>
                <p className="text-xs font-bold text-slate-900 dark:text-white">{res.title}</p>
                <p className="text-[11px] text-slate-500">{res.platform} • {res.duration}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
