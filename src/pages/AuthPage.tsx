import React, { useMemo, useState } from 'react';
import { LogIn, UserPlus, AlertCircle, ShieldCheck, Sparkles, Compass } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ConnectionBanner } from '../components/common/StatusBadges';

const QUALIFICATIONS = [
  'High School / Pre-University',
  'Diploma / Certificate',
  'Bachelor’s Degree (Undergraduate)',
  'Master’s Degree (Postgraduate)',
  'Doctoral / Research',
];

const YEARS_OF_STUDY = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Final Year', 'Recent Graduate'];

export const AuthPage: React.FC = () => {
  const { catalog, login, register, authError, clearAuthError, connectionMode } = useApp();
  const [mode, setMode] = useState<'login' | 'register'>('register');
  const [submitting, setSubmitting] = useState(false);

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Registration fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [academicQualification, setAcademicQualification] = useState(QUALIFICATIONS[2]);
  const [academicStream, setAcademicStream] = useState(catalog.streams[1]?.id || 'cs-it');
  const streamCourses = useMemo(
    () => catalog.courses.filter((c) => c.streamId === academicStream),
    [catalog.courses, academicStream]
  );
  const [course, setCourse] = useState(streamCourses[1]?.name || streamCourses[0]?.name || 'B.Sc Computer Science');
  const [specialization, setSpecialization] = useState('');
  const [currentYear, setCurrentYear] = useState(YEARS_OF_STUDY[2]);
  const [graduationYear, setGraduationYear] = useState('2027');
  const [skillsText, setSkillsText] = useState('Python, SQL, Communication');
  const [interestsText, setInterestsText] = useState('Data Analytics, Product Strategy');
  const [preferredLocation, setPreferredLocation] = useState('Bengaluru');
  const [careerGoals, setCareerGoals] = useState('Data Analyst');

  const handleStreamChange = (nextStreamId: string) => {
    setAcademicStream(nextStreamId);
    const firstCourse = catalog.courses.find((c) => c.streamId === nextStreamId);
    setCourse(firstCourse?.name || '');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    await login(loginEmail, loginPassword);
    setSubmitting(false);
  };

  const handleQuickDemoLogin = async (demoEmail: string, demoPassword: string) => {
    setSubmitting(true);
    setLoginEmail(demoEmail);
    setLoginPassword(demoPassword);
    await login(demoEmail, demoPassword);
    setSubmitting(false);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const skills = skillsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const interests = interestsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    await register({
      fullName,
      email,
      password,
      academicQualification,
      academicStream,
      course,
      specialization,
      currentYear,
      graduationYear,
      skills,
      interests,
      preferredLocation,
      careerGoals,
    });
    setSubmitting(false);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 py-4">
      <ConnectionBanner />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Info Card */}
        <div className="lg:col-span-5 hero-gradient text-white rounded-3xl p-6 sm:p-8 space-y-5 shadow-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-cyan-300 text-xs font-bold">
            <Compass className="w-4 h-4" />
            <span>CAREER COMPASS ACCOUNT</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold leading-tight">
            Unlock Your Personalized Career Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
            Your individual account saves your academic stream, tailored career matches, skill assessment analytics,
            resume drafts, internship tracker, and private search history.
          </p>

          {connectionMode === 'demo' && (
            <div className="p-4 rounded-2xl bg-black/25 border border-white/15 space-y-3">
              <p className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Instant Demo Accounts
              </p>
              <div className="grid grid-cols-1 gap-2">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleQuickDemoLogin('student@careercompass.demo', 'Student@123')}
                  className="w-full py-2.5 px-3 rounded-xl bg-white/15 hover:bg-white/25 text-left text-xs transition-colors"
                >
                  <span className="font-bold block">Demo Student (B.Sc CS — Data Analyst)</span>
                  <span className="text-[11px] text-slate-300">student@careercompass.demo / Student@123</span>
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleQuickDemoLogin('admin@careercompass.demo', 'Admin@123')}
                  className="w-full py-2.5 px-3 rounded-xl bg-violet-500/25 hover:bg-violet-500/40 text-left text-xs transition-colors flex items-center justify-between"
                >
                  <div>
                    <span className="font-bold block">Demo Administrator</span>
                    <span className="text-[11px] text-slate-200">admin@careercompass.demo / Admin@123</span>
                  </div>
                  <ShieldCheck className="w-4 h-4 text-cyan-300 shrink-0" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Auth Form */}
        <div className="lg:col-span-7 glass-card rounded-3xl p-6 sm:p-8 space-y-5">
          <div className="flex gap-2 p-1 rounded-2xl bg-slate-100 dark:bg-[#0c112b]">
            <button
              type="button"
              onClick={() => {
                setMode('register');
                clearAuthError();
              }}
              className={`flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-all ${
                mode === 'register'
                  ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white shadow'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <UserPlus className="w-4 h-4" /> Student Registration
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('login');
                clearAuthError();
              }}
              className={`flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-all ${
                mode === 'login'
                  ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white shadow'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <LogIn className="w-4 h-4" /> Sign In
            </button>
          </div>

          {authError && (
            <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="you@university.edu"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Password</label>
                <input
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
                />
              </div>
              <button type="submit" disabled={submitting} className="btn-primary w-full py-3 text-sm">
                {submitting ? 'Signing In...' : 'Sign In to Dashboard'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g., Priya Nair"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Email *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="priya@example.com"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Password (min 6 chars) *</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a secure password"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Academic Qualification *</label>
                  <select
                    value={academicQualification}
                    onChange={(e) => setAcademicQualification(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
                  >
                    {QUALIFICATIONS.map((q) => (
                      <option key={q} value={q}>
                        {q}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Academic Stream *</label>
                  <select
                    value={academicStream}
                    onChange={(e) => handleStreamChange(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
                  >
                    {catalog.streams.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Course *</label>
                  <select
                    value={course}
                    onChange={(e) => setCourse(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
                  >
                    {streamCourses.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Specialization</label>
                  <input
                    type="text"
                    value={specialization}
                    onChange={(e) => setSpecialization(e.target.value)}
                    placeholder="e.g., Clinical Research / AI"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Current Year</label>
                    <select
                      value={currentYear}
                      onChange={(e) => setCurrentYear(e.target.value)}
                      className="w-full px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-xs"
                    >
                      {YEARS_OF_STUDY.map((yr) => (
                        <option key={yr} value={yr}>
                          {yr}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Grad Year</label>
                    <input
                      type="text"
                      value={graduationYear}
                      onChange={(e) => setGraduationYear(e.target.value)}
                      placeholder="2027"
                      className="w-full px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Skills (comma-separated)</label>
                  <input
                    type="text"
                    value={skillsText}
                    onChange={(e) => setSkillsText(e.target.value)}
                    placeholder="Python, SQL, Lab Assays..."
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Interests (comma-separated)</label>
                  <input
                    type="text"
                    value={interestsText}
                    onChange={(e) => setInterestsText(e.target.value)}
                    placeholder="Research, Design, Finance..."
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Preferred Job Location</label>
                  <input
                    type="text"
                    value={preferredLocation}
                    onChange={(e) => setPreferredLocation(e.target.value)}
                    placeholder="e.g., Bengaluru / Remote"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Career Goals *</label>
                  <input
                    type="text"
                    required
                    value={careerGoals}
                    onChange={(e) => setCareerGoals(e.target.value)}
                    placeholder="e.g., Data Analyst / Biotech R&D"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
                  />
                </div>
              </div>

              <button type="submit" disabled={submitting} className="btn-primary w-full py-3 text-sm">
                {submitting ? 'Creating Your Account...' : 'Create Student Account & Enter Dashboard'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
