import React, { useEffect, useMemo, useState } from 'react';
import {
  ShieldCheck,
  Users,
  BookOpen,
  Compass,
  Building2,
  Briefcase,
  GraduationCap,
  ClipboardCheck,
  Database,
  Plus,
  Trash2,
  BarChart3,
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { useApp } from '../context/AppContext';
import { dbService } from '../services/database';
import { SkillDimension, StudentProfile } from '../types';
import { ALL_DIMENSIONS } from '../data/assessments';
import { ConnectionBanner } from '../components/common/StatusBadges';

type AdminTab =
  | 'analytics'
  | 'students'
  | 'streams'
  | 'careers'
  | 'companies'
  | 'jobs'
  | 'internships'
  | 'assessments'
  | 'learning';

export const AdminDashboardPage: React.FC = () => {
  const {
    user,
    catalog,
    connectionMode,
    addOrUpdateStream,
    addOrUpdateCourse,
    addOrUpdateCareer,
    addOrUpdateCompany,
    addOrUpdateJob,
    addOrUpdateInternship,
    addAssessmentQuestion,
    addOrUpdateLearningResource,
    deleteCatalogItem,
    syncStarterCatalogToSupabase,
  } = useApp();

  const [tab, setTab] = useState<AdminTab>('analytics');
  const [students, setStudents] = useState<StudentProfile[]>([]);
  const [syncing, setSyncing] = useState(false);

  // Stream & Course forms
  const [newStreamName, setNewStreamName] = useState('');
  const [newStreamDesc, setNewStreamDesc] = useState('');
  const [courseStreamId, setCourseStreamId] = useState(catalog.streams[0]?.id || 'cs-it');
  const [courseName, setCourseName] = useState('');
  const [courseLevel, setCourseLevel] = useState('Undergraduate');
  const [courseDuration, setCourseDuration] = useState('3 Years');
  const [courseOverview, setCourseOverview] = useState('');
  const [courseSkills, setCourseSkills] = useState('');

  // Career form
  const [careerTitle, setCareerTitle] = useState('');
  const [careerStreamId, setCareerStreamId] = useState(catalog.streams[0]?.id || 'cs-it');
  const [careerIndustry, setCareerIndustry] = useState('');
  const [careerSalary, setCareerSalary] = useState('₹4.5 – ₹10.0 LPA');
  const [careerDesc, setCareerDesc] = useState('');
  const [careerSkills, setCareerSkills] = useState('');

  // Company form
  const [compName, setCompName] = useState('');
  const [compIndustry, setCompIndustry] = useState('');
  const [compStream, setCompStream] = useState(catalog.streams[0]?.id || 'cs-it');
  const [compWebsite, setCompWebsite] = useState('https://');
  const [compDesc, setCompDesc] = useState('');

  // Job form
  const [jobTitle, setJobTitle] = useState('');
  const [jobCompany, setJobCompany] = useState('');
  const [jobStream, setJobStream] = useState(catalog.streams[0]?.id || 'cs-it');
  const [jobSalary, setJobSalary] = useState('₹5.0 – ₹8.0 LPA');
  const [jobLocation, setJobLocation] = useState('Bengaluru');
  const [jobUrl, setJobUrl] = useState('https://');
  const [jobVerification, setJobVerification] = useState<'verified' | 'sample'>('sample');

  // Internship form
  const [internTitle, setInternTitle] = useState('');
  const [internCompany, setInternCompany] = useState('');
  const [internStream, setInternStream] = useState(catalog.streams[0]?.id || 'cs-it');
  const [internDuration, setInternDuration] = useState('12 Weeks');
  const [internCompType, setInternCompType] = useState<'Paid' | 'Unpaid'>('Paid');
  const [internUrl, setInternUrl] = useState('https://');

  // Assessment question form
  const [assessStreamId, setAssessStreamId] = useState(catalog.assessments[0]?.streamId || 'cs-it');
  const [assessDim, setAssessDim] = useState<SkillDimension>('Technical Knowledge');
  const [assessQ, setAssessQ] = useState('');
  const [assessOpts, setAssessOpts] = useState('Option A, Option B, Option C, Option D');
  const [assessCorrectIdx, setAssessCorrectIdx] = useState(0);
  const [assessExp, setAssessExp] = useState('');

  // Learning resource form
  const [learnTitle, setLearnTitle] = useState('');
  const [learnProvider, setLearnProvider] = useState('');
  const [learnPlatform, setLearnPlatform] = useState('Coursera');
  const [learnStream, setLearnStream] = useState(catalog.streams[0]?.id || 'cs-it');
  const [learnUrl, setLearnUrl] = useState('https://');
  const [learnFree, setLearnFree] = useState(true);

  useEffect(() => {
    dbService.listStudents().then(setStudents).catch(() => setStudents([]));
  }, []);

  const streamChartData = useMemo(
    () =>
      catalog.streams.map((s) => ({
        name: s.name.split(' ')[0],
        courses: catalog.courses.filter((c) => c.streamId === s.id).length,
        careers: catalog.careers.filter((c) => c.streamId === s.id).length,
      })),
    [catalog.streams, catalog.courses, catalog.careers]
  );

  if (!user || user.role !== 'admin') {
    return (
      <div className="glass-card rounded-3xl p-10 text-center space-y-3">
        <ShieldCheck className="w-10 h-10 text-rose-500 mx-auto" />
        <h1 className="font-display text-xl font-bold">Administrator Access Required</h1>
        <p className="text-xs text-slate-500">
          Please sign in with an administrator account to access platform management and analytics.
        </p>
      </div>
    );
  }

  const handleAddStream = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStreamName.trim()) return;
    const slug = newStreamName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
    await addOrUpdateStream({
      id: slug,
      name: newStreamName.trim(),
      slug,
      description: newStreamDesc.trim() || 'Academic discipline added by administrator.',
      icon: 'Compass',
      color: 'from-violet-600 to-cyan-500',
    });
    setNewStreamName('');
    setNewStreamDesc('');
  };

  const handleAddCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseName.trim()) return;
    const stream = catalog.streams.find((s) => s.id === courseStreamId);
    await addOrUpdateCourse({
      id: `${courseStreamId}__${courseName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      streamId: courseStreamId,
      streamName: stream?.name || courseStreamId,
      name: courseName.trim(),
      degreeLevel: courseLevel,
      duration: courseDuration,
      overview: courseOverview.trim() || 'Course added via Admin Dashboard.',
      topSkills: courseSkills.split(',').map((s) => s.trim()).filter(Boolean),
    });
    setCourseName('');
    setCourseOverview('');
    setCourseSkills('');
  };

  const handleAddCareer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!careerTitle.trim()) return;
    const stream = catalog.streams.find((s) => s.id === careerStreamId);
    const skills = careerSkills.split(',').map((s) => s.trim()).filter(Boolean);
    await addOrUpdateCareer({
      id: `career-${crypto.randomUUID().slice(0, 8)}`,
      title: careerTitle.trim(),
      streamId: careerStreamId,
      streamName: stream?.name || careerStreamId,
      courses: catalog.courses.filter((c) => c.streamId === careerStreamId).slice(0, 3).map((c) => c.name),
      industry: careerIndustry.trim() || 'Industry Sector',
      description: careerDesc.trim() || 'Career pathway added by administrator.',
      responsibilities: ['Execute core domain deliverables', 'Collaborate with cross-functional teams'],
      qualifications: ['Relevant Bachelor’s or Master’s degree'],
      technicalSkills: skills.length ? skills : ['Domain Fundamentals'],
      softSkills: ['Communication', 'Problem Solving'],
      salaryRange: careerSalary,
      entrySalary: careerSalary,
      experiencedSalary: 'Competitive Senior Compensation',
      minSalaryLpa: 4,
      maxSalaryLpa: 12,
      futureScope: 'Steady industry demand.',
      industryDemand: 'High',
      careerGrowth: 'Associate -> Specialist -> Lead',
      workplaceEnvironment: 'Collaborative professional workplace.',
      advantages: ['Strong growth potential'],
      challenges: ['Requires continuous upskilling'],
      bestCompanies: ['Leading Employers'],
      recommendedCertifications: ['Industry Certificate'],
      locations: ['Bengaluru', 'Remote'],
      verificationStatus: 'verified',
    });
    setCareerTitle('');
    setCareerIndustry('');
    setCareerDesc('');
    setCareerSkills('');
  };

  const handleAddCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!compName.trim()) return;
    await addOrUpdateCompany({
      id: `comp-${crypto.randomUUID().slice(0, 8)}`,
      name: compName.trim(),
      logoText: compName.trim().slice(0, 2).toUpperCase(),
      logoColor: '#7c3aed',
      industry: compIndustry.trim() || 'Enterprise',
      streams: [compStream],
      description: compDesc.trim() || 'Employer profile added by administrator.',
      website: compWebsite,
      locations: ['Bengaluru', 'Hybrid'],
      workplaceEnvironment: 'Modern collaborative environment.',
      availableRoles: ['Graduate Trainee', 'Analyst'],
      requiredQualifications: ['Bachelor’s Degree'],
      requiredSkills: ['Analytical Thinking', 'Communication'],
      internshipPrograms: ['Student Summer Internship'],
      applicationUrl: compWebsite,
      verificationStatus: 'verified',
    });
    setCompName('');
    setCompIndustry('');
    setCompDesc('');
  };

  const handleAddJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobTitle.trim() || !jobCompany.trim()) return;
    await addOrUpdateJob({
      id: `job-${crypto.randomUUID().slice(0, 8)}`,
      title: jobTitle.trim(),
      companyId: 'custom',
      companyName: jobCompany.trim(),
      streamId: jobStream,
      courses: catalog.courses.filter((c) => c.streamId === jobStream).slice(0, 2).map((c) => c.name),
      description: 'Opportunity managed by platform administrator.',
      qualifications: ['Relevant Degree'],
      requiredSkills: ['Core Domain Skills'],
      salaryRange: jobSalary,
      location: jobLocation,
      workMode: 'Hybrid',
      experience: '0–2 Years',
      applicationUrl: jobUrl,
      postedLabel: jobVerification === 'verified' ? 'Verified Listing' : 'Sample Benchmark Role',
      verificationStatus: jobVerification,
      sampleNotice:
        jobVerification === 'sample'
          ? 'Sample Role Blueprint added by Admin. Verify open status on official portal.'
          : undefined,
    });
    setJobTitle('');
    setJobCompany('');
  };

  const handleAddInternship = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!internTitle.trim() || !internCompany.trim()) return;
    await addOrUpdateInternship({
      id: `intern-${crypto.randomUUID().slice(0, 8)}`,
      title: internTitle.trim(),
      companyName: internCompany.trim(),
      streamId: internStream,
      eligibleCourses: catalog.courses.filter((c) => c.streamId === internStream).slice(0, 2).map((c) => c.name),
      requiredSkills: ['Foundational Skills'],
      compensation: internCompType,
      stipendLabel: internCompType === 'Paid' ? 'Paid Internship' : 'Academic / Unpaid',
      location: 'Hybrid',
      duration: internDuration,
      deadline: 'Check Official Portal',
      applicationUrl: internUrl,
      description: 'Student internship program managed by administrator.',
      verificationStatus: 'sample',
      sampleNotice: 'Sample Internship Model. Confirm deadlines on official employer site.',
    });
    setInternTitle('');
    setInternCompany('');
  };

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assessQ.trim()) return;
    const options = assessOpts.split(',').map((s) => s.trim()).filter(Boolean);
    await addAssessmentQuestion(assessStreamId, {
      id: `q-${crypto.randomUUID().slice(0, 8)}`,
      streamId: assessStreamId,
      dimension: assessDim,
      question: assessQ.trim(),
      options: options.length >= 2 ? options : ['Option A', 'Option B'],
      correctIndex: Math.min(assessCorrectIdx, Math.max(0, options.length - 1)),
      explanation: assessExp.trim() || 'Added by administrator.',
    });
    setAssessQ('');
    setAssessExp('');
  };

  const handleAddLearning = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!learnTitle.trim()) return;
    await addOrUpdateLearningResource({
      id: `learn-${crypto.randomUUID().slice(0, 8)}`,
      title: learnTitle.trim(),
      provider: learnProvider.trim() || 'Platform Partner',
      platform: learnPlatform,
      type: learnFree ? 'Free Course' : 'Certification',
      streamIds: [learnStream],
      duration: 'Self-Paced',
      difficulty: 'Beginner',
      cost: learnFree ? 'Free' : 'Paid / Financial Aid',
      isFree: learnFree,
      skillsCovered: ['Core Competency'],
      url: learnUrl,
      description: 'Learning resource curated by platform administrator.',
    });
    setLearnTitle('');
    setLearnProvider('');
  };

  return (
    <div className="space-y-6">
      <ConnectionBanner />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2.5">
            <ShieldCheck className="w-7 h-7 text-violet-500" />
            Admin Control Center
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Manage streams, courses, careers, companies, jobs, internships, assessments, learning resources, and students.
          </p>
        </div>

        {connectionMode === 'supabase' && (
          <button
            type="button"
            disabled={syncing}
            onClick={async () => {
              setSyncing(true);
              await syncStarterCatalogToSupabase();
              setSyncing(false);
            }}
            className="btn-primary text-xs py-2.5 px-4"
          >
            <Database className="w-4 h-4" />
            {syncing ? 'Syncing...' : 'Sync Starter Catalog to Supabase'}
          </button>
        )}
      </div>

      {/* Tab Bar */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            ['analytics', 'Analytics', BarChart3],
            ['students', `Students (${students.length})`, Users],
            ['streams', `Streams & Courses (${catalog.courses.length})`, BookOpen],
            ['careers', `Careers (${catalog.careers.length})`, Compass],
            ['companies', `Companies (${catalog.companies.length})`, Building2],
            ['jobs', `Jobs (${catalog.jobs.length})`, Briefcase],
            ['internships', `Internships (${catalog.internships.length})`, GraduationCap],
            ['assessments', 'Assessments', ClipboardCheck],
            ['learning', `Learning (${catalog.learningResources.length})`, BookOpen],
          ] as Array<[AdminTab, string, React.ComponentType<{ className?: string }>]>
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-all ${
              tab === id
                ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white shadow'
                : 'glass-card hover:border-violet-400'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
          </button>
        ))}
      </div>

      {/* ANALYTICS */}
      {tab === 'analytics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Registered Accounts', val: students.length },
              { label: 'Academic Courses', val: catalog.courses.length },
              { label: 'Career Benchmarks', val: catalog.careers.length },
              { label: 'Companies & Opportunities', val: catalog.companies.length + catalog.jobs.length + catalog.internships.length },
            ].map((m) => (
              <div key={m.label} className="glass-card rounded-2xl p-5">
                <p className="text-xs text-slate-500">{m.label}</p>
                <p className="font-display text-3xl font-extrabold text-violet-600 dark:text-cyan-300 mt-1">{m.val}</p>
              </div>
            ))}
          </div>

          <div className="glass-card rounded-3xl p-6 space-y-4">
            <h2 className="font-display font-bold text-lg">Catalog Coverage Across Academic Streams</h2>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={streamChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#6366f122" />
                  <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="courses" name="Courses" fill="#7c3aed" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="careers" name="Careers" fill="#06b6d4" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* STUDENTS */}
      {tab === 'students' && (
        <div className="glass-card rounded-3xl p-6 space-y-4 overflow-x-auto">
          <h2 className="font-display font-bold text-lg">Registered Student Accounts</h2>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-indigo-500/20 text-slate-500">
                <th className="py-2 pr-4">Name</th>
                <th className="py-2 pr-4">Email</th>
                <th className="py-2 pr-4">Role</th>
                <th className="py-2 pr-4">Course</th>
                <th className="py-2 pr-4">Location</th>
                <th className="py-2">Career Goal</th>
              </tr>
            </thead>
            <tbody>
              {students.map((st) => (
                <tr key={st.userId} className="border-b border-slate-100 dark:border-indigo-500/10">
                  <td className="py-3 pr-4 font-semibold">{st.fullName}</td>
                  <td className="py-3 pr-4 text-slate-500">{st.email}</td>
                  <td className="py-3 pr-4 capitalize">{st.role}</td>
                  <td className="py-3 pr-4">{st.course || '—'}</td>
                  <td className="py-3 pr-4">{st.preferredLocation || '—'}</td>
                  <td className="py-3">{st.careerGoals || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* STREAMS & COURSES */}
      {tab === 'streams' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={handleAddStream} className="glass-card rounded-3xl p-6 space-y-3">
            <h2 className="font-display font-bold text-lg">Add Academic Stream</h2>
            <input
              type="text"
              required
              value={newStreamName}
              onChange={(e) => setNewStreamName(e.target.value)}
              placeholder="Stream Name (e.g., Law and Legal Studies)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
            />
            <textarea
              rows={2}
              value={newStreamDesc}
              onChange={(e) => setNewStreamDesc(e.target.value)}
              placeholder="Short stream description..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
            />
            <button type="submit" className="btn-primary text-xs">
              <Plus className="w-4 h-4" /> Save Stream
            </button>
          </form>

          <form onSubmit={handleAddCourse} className="glass-card rounded-3xl p-6 space-y-3">
            <h2 className="font-display font-bold text-lg">Add Academic Course</h2>
            <select
              value={courseStreamId}
              onChange={(e) => setCourseStreamId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
            >
              {catalog.streams.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
            <input
              type="text"
              required
              value={courseName}
              onChange={(e) => setCourseName(e.target.value)}
              placeholder="Course Name (e.g., Cloud Engineering)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={courseLevel}
                onChange={(e) => setCourseLevel(e.target.value)}
                placeholder="Degree Level"
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-xs"
              />
              <input
                type="text"
                value={courseDuration}
                onChange={(e) => setCourseDuration(e.target.value)}
                placeholder="Duration"
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-xs"
              />
            </div>
            <input
              type="text"
              value={courseSkills}
              onChange={(e) => setCourseSkills(e.target.value)}
              placeholder="Top skills (comma-separated)"
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
            />
            <button type="submit" className="btn-primary text-xs">
              <Plus className="w-4 h-4" /> Add Course
            </button>
          </form>
        </div>
      )}

      {/* CAREERS */}
      {tab === 'careers' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleAddCareer} className="lg:col-span-5 glass-card rounded-3xl p-6 space-y-3">
            <h2 className="font-display font-bold text-lg">Add Career Profile</h2>
            <input
              type="text"
              required
              value={careerTitle}
              onChange={(e) => setCareerTitle(e.target.value)}
              placeholder="Career Title"
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
            />
            <select
              value={careerStreamId}
              onChange={(e) => setCareerStreamId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
            >
              {catalog.streams.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
            <input
              type="text"
              value={careerIndustry}
              onChange={(e) => setCareerIndustry(e.target.value)}
              placeholder="Industry"
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
            />
            <input
              type="text"
              value={careerSalary}
              onChange={(e) => setCareerSalary(e.target.value)}
              placeholder="Salary Range"
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
            />
            <input
              type="text"
              value={careerSkills}
              onChange={(e) => setCareerSkills(e.target.value)}
              placeholder="Technical Skills (comma-separated)"
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
            />
            <textarea
              rows={2}
              value={careerDesc}
              onChange={(e) => setCareerDesc(e.target.value)}
              placeholder="Role description..."
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
            />
            <button type="submit" className="btn-primary text-xs">
              <Plus className="w-4 h-4" /> Add Career
            </button>
          </form>

          <div className="lg:col-span-7 glass-card rounded-3xl p-6 space-y-3 max-h-[520px] overflow-y-auto">
            <h2 className="font-display font-bold text-lg">Existing Careers ({catalog.careers.length})</h2>
            {catalog.careers.map((c) => (
              <div key={c.id} className="p-3 rounded-xl bg-slate-50 dark:bg-[#0d1230] flex items-center justify-between gap-2 text-xs">
                <div>
                  <p className="font-bold">{c.title}</p>
                  <p className="text-slate-500">{c.streamName} • {c.salaryRange}</p>
                </div>
                <button
                  type="button"
                  onClick={() => void deleteCatalogItem('careers', c.id)}
                  className="p-1.5 text-slate-400 hover:text-rose-500"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* COMPANIES */}
      {tab === 'companies' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleAddCompany} className="lg:col-span-5 glass-card rounded-3xl p-6 space-y-3">
            <h2 className="font-display font-bold text-lg">Add Verified Company</h2>
            <input type="text" required value={compName} onChange={(e) => setCompName(e.target.value)} placeholder="Company Name" className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm" />
            <input type="text" value={compIndustry} onChange={(e) => setCompIndustry(e.target.value)} placeholder="Industry" className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm" />
            <select value={compStream} onChange={(e) => setCompStream(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm">
              {catalog.streams.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <input type="url" value={compWebsite} onChange={(e) => setCompWebsite(e.target.value)} placeholder="Official Careers URL" className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm" />
            <textarea rows={2} value={compDesc} onChange={(e) => setCompDesc(e.target.value)} placeholder="Company overview..." className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm" />
            <button type="submit" className="btn-primary text-xs"><Plus className="w-4 h-4" /> Add Company</button>
          </form>
          <div className="lg:col-span-7 glass-card rounded-3xl p-6 space-y-3 max-h-[480px] overflow-y-auto">
            <h2 className="font-display font-bold text-lg">Companies ({catalog.companies.length})</h2>
            {catalog.companies.map((comp) => (
              <div key={comp.id} className="p-3 rounded-xl bg-slate-50 dark:bg-[#0d1230] flex items-center justify-between text-xs">
                <div>
                  <p className="font-bold">{comp.name}</p>
                  <p className="text-slate-500">{comp.industry}</p>
                </div>
                <button type="button" onClick={() => void deleteCatalogItem('companies', comp.id)} className="p-1.5 text-slate-400 hover:text-rose-500">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* JOBS */}
      {tab === 'jobs' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleAddJob} className="lg:col-span-5 glass-card rounded-3xl p-6 space-y-3">
            <h2 className="font-display font-bold text-lg">Add Job Opportunity</h2>
            <input type="text" required value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} placeholder="Job Title" className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm" />
            <input type="text" required value={jobCompany} onChange={(e) => setJobCompany(e.target.value)} placeholder="Company Name" className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm" />
            <select value={jobStream} onChange={(e) => setJobStream(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm">
              {catalog.streams.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input type="text" value={jobSalary} onChange={(e) => setJobSalary(e.target.value)} placeholder="Salary" className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-xs" />
              <input type="text" value={jobLocation} onChange={(e) => setJobLocation(e.target.value)} placeholder="Location" className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-xs" />
            </div>
            <select value={jobVerification} onChange={(e) => setJobVerification(e.target.value as 'verified' | 'sample')} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm">
              <option value="sample">Sample Benchmark Role (clearly labeled)</option>
              <option value="verified">Verified Employer Listing</option>
            </select>
            <input type="url" value={jobUrl} onChange={(e) => setJobUrl(e.target.value)} placeholder="Official Application URL" className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm" />
            <button type="submit" className="btn-primary text-xs"><Plus className="w-4 h-4" /> Add Job</button>
          </form>
          <div className="lg:col-span-7 glass-card rounded-3xl p-6 space-y-3 max-h-[480px] overflow-y-auto">
            <h2 className="font-display font-bold text-lg">Job Listings ({catalog.jobs.length})</h2>
            {catalog.jobs.map((j) => (
              <div key={j.id} className="p-3 rounded-xl bg-slate-50 dark:bg-[#0d1230] flex items-center justify-between text-xs">
                <div>
                  <p className="font-bold">{j.title}</p>
                  <p className="text-slate-500">{j.companyName} • {j.verificationStatus}</p>
                </div>
                <button type="button" onClick={() => void deleteCatalogItem('jobs', j.id)} className="p-1.5 text-slate-400 hover:text-rose-500">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* INTERNSHIPS */}
      {tab === 'internships' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleAddInternship} className="lg:col-span-5 glass-card rounded-3xl p-6 space-y-3">
            <h2 className="font-display font-bold text-lg">Add Internship Program</h2>
            <input type="text" required value={internTitle} onChange={(e) => setInternTitle(e.target.value)} placeholder="Internship Title" className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm" />
            <input type="text" required value={internCompany} onChange={(e) => setInternCompany(e.target.value)} placeholder="Company Name" className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm" />
            <select value={internStream} onChange={(e) => setInternStream(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm">
              {catalog.streams.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input type="text" value={internDuration} onChange={(e) => setInternDuration(e.target.value)} placeholder="Duration" className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-xs" />
              <select value={internCompType} onChange={(e) => setInternCompType(e.target.value as 'Paid' | 'Unpaid')} className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-xs">
                <option value="Paid">Paid</option>
                <option value="Unpaid">Unpaid</option>
              </select>
            </div>
            <input type="url" value={internUrl} onChange={(e) => setInternUrl(e.target.value)} placeholder="Official Portal URL" className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm" />
            <button type="submit" className="btn-primary text-xs"><Plus className="w-4 h-4" /> Add Internship</button>
          </form>
          <div className="lg:col-span-7 glass-card rounded-3xl p-6 space-y-3 max-h-[480px] overflow-y-auto">
            <h2 className="font-display font-bold text-lg">Internships ({catalog.internships.length})</h2>
            {catalog.internships.map((i) => (
              <div key={i.id} className="p-3 rounded-xl bg-slate-50 dark:bg-[#0d1230] flex items-center justify-between text-xs">
                <div>
                  <p className="font-bold">{i.title}</p>
                  <p className="text-slate-500">{i.companyName} • {i.compensation} • {i.duration}</p>
                </div>
                <button type="button" onClick={() => void deleteCatalogItem('internships', i.id)} className="p-1.5 text-slate-400 hover:text-rose-500">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ASSESSMENTS */}
      {tab === 'assessments' && (
        <form onSubmit={handleAddQuestion} className="glass-card rounded-3xl p-6 space-y-3 max-w-2xl">
          <h2 className="font-display font-bold text-lg">Add Skill Assessment Question</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select value={assessStreamId} onChange={(e) => setAssessStreamId(e.target.value)} className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm">
              {catalog.assessments.map((a) => <option key={a.id} value={a.streamId}>{a.streamName}</option>)}
            </select>
            <select value={assessDim} onChange={(e) => setAssessDim(e.target.value as SkillDimension)} className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm">
              {ALL_DIMENSIONS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <textarea rows={2} required value={assessQ} onChange={(e) => setAssessQ(e.target.value)} placeholder="Question text..." className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm" />
          <input type="text" value={assessOpts} onChange={(e) => setAssessOpts(e.target.value)} placeholder="4 options separated by commas" className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input type="number" min={0} max={3} value={assessCorrectIdx} onChange={(e) => setAssessCorrectIdx(Number(e.target.value))} placeholder="Correct option index (0-3)" className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm" />
            <input type="text" value={assessExp} onChange={(e) => setAssessExp(e.target.value)} placeholder="Explanation..." className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm" />
          </div>
          <button type="submit" className="btn-primary text-xs"><Plus className="w-4 h-4" /> Add Question to Assessment</button>
        </form>
      )}

      {/* LEARNING */}
      {tab === 'learning' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleAddLearning} className="lg:col-span-5 glass-card rounded-3xl p-6 space-y-3">
            <h2 className="font-display font-bold text-lg">Add Learning Resource</h2>
            <input type="text" required value={learnTitle} onChange={(e) => setLearnTitle(e.target.value)} placeholder="Course / Certification Title" className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm" />
            <input type="text" value={learnProvider} onChange={(e) => setLearnProvider(e.target.value)} placeholder="Provider (e.g. Google, MIT)" className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm" />
            <input type="text" value={learnPlatform} onChange={(e) => setLearnPlatform(e.target.value)} placeholder="Platform (e.g. Coursera, NPTEL)" className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm" />
            <select value={learnStream} onChange={(e) => setLearnStream(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm">
              {catalog.streams.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <input type="url" value={learnUrl} onChange={(e) => setLearnUrl(e.target.value)} placeholder="Course URL" className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm" />
            <label className="flex items-center gap-2 text-xs font-semibold">
              <input type="checkbox" checked={learnFree} onChange={(e) => setLearnFree(e.target.checked)} className="accent-violet-600" />
              Free Course / Open Access
            </label>
            <button type="submit" className="btn-primary text-xs"><Plus className="w-4 h-4" /> Add Resource</button>
          </form>
          <div className="lg:col-span-7 glass-card rounded-3xl p-6 space-y-3 max-h-[480px] overflow-y-auto">
            <h2 className="font-display font-bold text-lg">Learning Catalog ({catalog.learningResources.length})</h2>
            {catalog.learningResources.map((r) => (
              <div key={r.id} className="p-3 rounded-xl bg-slate-50 dark:bg-[#0d1230] flex items-center justify-between text-xs">
                <div>
                  <p className="font-bold">{r.title}</p>
                  <p className="text-slate-500">{r.provider} • {r.platform} • {r.cost}</p>
                </div>
                <button type="button" onClick={() => void deleteCatalogItem('learningResources', r.id)} className="p-1.5 text-slate-400 hover:text-rose-500">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
