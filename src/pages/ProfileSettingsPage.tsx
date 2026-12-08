import React, { useMemo, useState } from 'react';
import { UserCog, Save } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ProfileSettingsPage: React.FC = () => {
  const { user, catalog, updateProfile } = useApp();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [academicQualification, setAcademicQualification] = useState(
    user?.academicQualification || 'Bachelor’s Degree (Undergraduate)'
  );
  const [academicStream, setAcademicStream] = useState(user?.academicStream || 'cs-it');
  const streamCourses = useMemo(
    () => catalog.courses.filter((c) => c.streamId === academicStream),
    [catalog.courses, academicStream]
  );
  const [course, setCourse] = useState(user?.course || streamCourses[0]?.name || '');
  const [specialization, setSpecialization] = useState(user?.specialization || '');
  const [currentYear, setCurrentYear] = useState(user?.currentYear || '3rd Year');
  const [graduationYear, setGraduationYear] = useState(user?.graduationYear || '2027');
  const [skillsText, setSkillsText] = useState((user?.skills || []).join(', '));
  const [interestsText, setInterestsText] = useState((user?.interests || []).join(', '));
  const [preferredLocation, setPreferredLocation] = useState(user?.preferredLocation || '');
  const [careerGoals, setCareerGoals] = useState(user?.careerGoals || '');
  const [saving, setSaving] = useState(false);

  if (!user) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await updateProfile({
      ...user,
      fullName: fullName.trim() || user.fullName,
      academicQualification,
      academicStream,
      course,
      specialization: specialization.trim(),
      currentYear,
      graduationYear,
      skills: skillsText.split(',').map((s) => s.trim()).filter(Boolean),
      interests: interestsText.split(',').map((s) => s.trim()).filter(Boolean),
      preferredLocation: preferredLocation.trim(),
      careerGoals: careerGoals.trim(),
    });
    setSaving(false);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2.5">
          <UserCog className="w-7 h-7 text-violet-500" />
          Student Profile & Career Preferences
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Updating your academic stream, course, skills, or goals dynamically updates your dashboard recommendations.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="glass-card rounded-3xl p-6 sm:p-8 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Full Name</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Email (Account ID)</label>
            <input
              type="email"
              disabled
              value={user.email}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-[#0a0e24] border border-slate-200 dark:border-indigo-500/20 text-sm text-slate-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Academic Qualification</label>
            <input
              type="text"
              value={academicQualification}
              onChange={(e) => setAcademicQualification(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Academic Stream</label>
            <select
              value={academicStream}
              onChange={(e) => {
                const id = e.target.value;
                setAcademicStream(id);
                const first = catalog.courses.find((c) => c.streamId === id);
                setCourse(first?.name || '');
              }}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
            >
              {catalog.streams.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Course</label>
            <select
              value={course}
              onChange={(e) => setCourse(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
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
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Current Year of Study</label>
            <input
              type="text"
              value={currentYear}
              onChange={(e) => setCurrentYear(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Graduation Year</label>
            <input
              type="text"
              value={graduationYear}
              onChange={(e) => setGraduationYear(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Skills (comma-separated)</label>
            <input
              type="text"
              value={skillsText}
              onChange={(e) => setSkillsText(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Interests (comma-separated)</label>
            <input
              type="text"
              value={interestsText}
              onChange={(e) => setInterestsText(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Preferred Job Location</label>
            <input
              type="text"
              value={preferredLocation}
              onChange={(e) => setPreferredLocation(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Career Goals</label>
            <input
              type="text"
              value={careerGoals}
              onChange={(e) => setCareerGoals(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
            />
          </div>
        </div>

        <button type="submit" disabled={saving} className="btn-primary text-sm py-3 px-6">
          <Save className="w-4 h-4" />
          {saving ? 'Saving Changes...' : 'Save Profile Changes'}
        </button>
      </form>
    </div>
  );
};
