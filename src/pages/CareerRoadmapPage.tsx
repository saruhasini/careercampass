import React, { useMemo, useState } from 'react';
import { Map, CheckCircle2, Circle, Sparkles, Clock, BookOpen } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CareerRoadmap } from '../types';

export const CareerRoadmapPage: React.FC = () => {
  const { catalog, user, workspace, toggleRoadmapStep } = useApp();

  const [selectedStream, setSelectedStream] = useState(user?.academicStream || catalog.streams[1]?.id || 'cs-it');
  const streamCourses = useMemo(
    () => catalog.courses.filter((c) => c.streamId === selectedStream),
    [catalog.courses, selectedStream]
  );
  const [selectedCourse, setSelectedCourse] = useState(
    user?.course || streamCourses[1]?.name || streamCourses[0]?.name || 'B.Sc Computer Science'
  );
  const [customGoal, setCustomGoal] = useState(user?.careerGoals || 'Data Analyst');
  const [generatedRoadmap, setGeneratedRoadmap] = useState<CareerRoadmap | null>(null);

  const activeRoadmap: CareerRoadmap = useMemo(() => {
    if (generatedRoadmap) return generatedRoadmap;

    const exact = catalog.roadmaps.find(
      (r) =>
        r.streamId === selectedStream &&
        (r.courseName.toLowerCase() === selectedCourse.toLowerCase() ||
          r.careerGoal.toLowerCase().includes(customGoal.toLowerCase()))
    );
    if (exact) return exact;

    const byStream = catalog.roadmaps.find((r) => r.streamId === selectedStream);
    return byStream || catalog.roadmaps[0];
  }, [generatedRoadmap, catalog.roadmaps, selectedStream, selectedCourse, customGoal]);

  const completedIds = workspace.roadmapProgress[activeRoadmap.id] || [];
  const progressPct = Math.round(
    (completedIds.length / Math.max(1, activeRoadmap.steps.length)) * 100
  );

  const handleGenerateCustomRoadmap = (e: React.FormEvent) => {
    e.preventDefault();
    const goalClean = customGoal.trim() || 'Industry Specialist';
    const matchingPreset = catalog.roadmaps.find(
      (r) =>
        r.streamId === selectedStream &&
        r.careerGoal.toLowerCase().includes(goalClean.toLowerCase())
    );
    if (matchingPreset) {
      setGeneratedRoadmap(matchingPreset);
      return;
    }

    const courseObj = catalog.courses.find((c) => c.name === selectedCourse);
    const skills = courseObj?.topSkills || ['Core Concepts', 'Applied Tools', 'Industry Standards'];

    const dynamicId = `custom-${selectedStream}-${selectedCourse.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${goalClean.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

    setGeneratedRoadmap({
      id: dynamicId,
      streamId: selectedStream,
      courseName: selectedCourse,
      careerGoal: goalClean,
      summary: `Personalized 8-step career roadmap tailored for ${selectedCourse} students targeting ${goalClean}.`,
      steps: [
        {
          id: `${dynamicId}-1`,
          order: 1,
          title: `Strengthen ${selectedCourse} Core Foundations`,
          description: `Review core curriculum principles and build clarity on how ${selectedCourse} applies to ${goalClean}.`,
          estimatedTime: '2 Weeks',
          resources: ['Course Notes', 'Career Explorer'],
          milestoneType: 'Foundation',
        },
        {
          id: `${dynamicId}-2`,
          order: 2,
          title: `Master ${skills[0] || 'Primary Technical Skill'}`,
          description: `Gain hands-on fluency in ${skills[0] || 'core tools'} through guided exercises.`,
          estimatedTime: '3 Weeks',
          resources: ['Learning Hub Courses'],
          milestoneType: 'Core Skill',
        },
        {
          id: `${dynamicId}-3`,
          order: 3,
          title: `Develop ${skills[1] || 'Analytical & Workflow Tools'}`,
          description: `Practice industry workflows and documentation expectations for ${goalClean}.`,
          estimatedTime: '3 Weeks',
          resources: ['Industry Standards & Labs'],
          milestoneType: 'Core Skill',
        },
        {
          id: `${dynamicId}-4`,
          order: 4,
          title: `Earn a Stream-Relevant Certification`,
          description: `Validate your readiness with a recognized certification from the Learning Hub.`,
          estimatedTime: '4 Weeks',
          resources: ['Learning & Certification Hub'],
          milestoneType: 'Core Skill',
        },
        {
          id: `${dynamicId}-5`,
          order: 5,
          title: `Complete 2 Practical Capstone Projects`,
          description: `Build measurable real-world case studies solving problems relevant to ${goalClean}.`,
          estimatedTime: '4 Weeks',
          resources: ['Portfolio / GitHub / Case Study Deck'],
          milestoneType: 'Project',
        },
        {
          id: `${dynamicId}-6`,
          order: 6,
          title: 'Build a Role-Targeted Professional Resume',
          description: `Quantify your projects, coursework, and ${skills.join(', ')} skills in the Resume Builder.`,
          estimatedTime: '1 Week',
          resources: ['AI Resume Builder'],
          milestoneType: 'Career Prep',
        },
        {
          id: `${dynamicId}-7`,
          order: 7,
          title: 'Complete Skill Assessment & Mock Interviews',
          description: 'Identify weak spots via stream assessments and practice HR & technical answers.',
          estimatedTime: '2 Weeks',
          resources: ['Skill Assessment', 'Interview Prep'],
          milestoneType: 'Career Prep',
        },
        {
          id: `${dynamicId}-8`,
          order: 8,
          title: `Apply for ${goalClean} Internships & Entry Roles`,
          description: 'Shortlist verified companies, track internship statuses, and submit tailored applications.',
          estimatedTime: 'Ongoing',
          resources: ['Internships & Job Opportunities'],
          milestoneType: 'Application',
        },
      ],
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2.5">
          <Map className="w-7 h-7 text-cyan-500" />
          Career Roadmap Generator
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Generate personalized step-by-step roadmaps based on your course and career goals, and track every completed milestone.
        </p>
      </div>

      {/* Generator Controls */}
      <form onSubmit={handleGenerateCustomRoadmap} className="glass-card rounded-2xl p-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
        <div className="md:col-span-4">
          <label className="block text-xs font-semibold mb-1">Academic Stream</label>
          <select
            value={selectedStream}
            onChange={(e) => {
              const id = e.target.value;
              setSelectedStream(id);
              const first = catalog.courses.find((c) => c.streamId === id);
              setSelectedCourse(first?.name || '');
              setGeneratedRoadmap(null);
            }}
            className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
          >
            {catalog.streams.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <label className="block text-xs font-semibold mb-1">Academic Course</label>
          <select
            value={selectedCourse}
            onChange={(e) => {
              setSelectedCourse(e.target.value);
              setGeneratedRoadmap(null);
            }}
            className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
          >
            {streamCourses.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <label className="block text-xs font-semibold mb-1">Career Goal</label>
          <input
            type="text"
            value={customGoal}
            onChange={(e) => setCustomGoal(e.target.value)}
            placeholder="e.g., Data Analyst"
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
          />
        </div>

        <div className="md:col-span-2">
          <button type="submit" className="btn-primary w-full py-2.5 text-sm">
            <Sparkles className="w-4 h-4" /> Generate
          </button>
        </div>
      </form>

      {/* Preset Stream Quick Pills */}
      <div className="flex flex-wrap gap-2">
        {catalog.roadmaps.map((rm) => (
          <button
            key={rm.id}
            type="button"
            onClick={() => {
              setSelectedStream(rm.streamId);
              setSelectedCourse(rm.courseName);
              setCustomGoal(rm.careerGoal);
              setGeneratedRoadmap(rm);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
              activeRoadmap.id === rm.id
                ? 'bg-violet-600 text-white border-violet-600'
                : 'glass-card hover:border-violet-400'
            }`}
          >
            {rm.courseName} → {rm.careerGoal}
          </button>
        ))}
      </div>

      {/* Active Roadmap Timeline */}
      <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-indigo-500/20 pb-5">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-cyan-400">
              {activeRoadmap.courseName} → {activeRoadmap.careerGoal}
            </span>
            <h2 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
              Step-by-Step Career Roadmap
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">{activeRoadmap.summary}</p>
          </div>
          <div className="min-w-[180px] p-4 rounded-2xl bg-slate-50 dark:bg-[#0d1230] border border-slate-200/70 dark:border-indigo-500/20">
            <div className="flex justify-between text-xs font-bold mb-1.5">
              <span>Progress</span>
              <span className="text-violet-600 dark:text-cyan-300">{progressPct}%</span>
            </div>
            <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              {completedIds.length} of {activeRoadmap.steps.length} milestones completed
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {activeRoadmap.steps.map((step) => {
            const done = completedIds.includes(step.id);
            return (
              <div
                key={step.id}
                onClick={() => void toggleRoadmapStep(activeRoadmap.id, step.id)}
                className={`cursor-pointer p-4 sm:p-5 rounded-2xl border transition-all flex items-start gap-4 ${
                  done
                    ? 'bg-emerald-500/10 border-emerald-500/35'
                    : 'bg-slate-50 dark:bg-[#0d1230] border-slate-200/80 dark:border-indigo-500/20 hover:border-violet-400'
                }`}
              >
                <div className="pt-0.5 shrink-0">
                  {done ? (
                    <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                  ) : (
                    <Circle className="w-6 h-6 text-slate-400" />
                  )}
                </div>
                <div className="flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-violet-500/15 text-violet-700 dark:text-cyan-300">
                        Step {step.order}
                      </span>
                      <span className="text-[11px] font-medium text-slate-500">{step.milestoneType}</span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                      <Clock className="w-3.5 h-3.5" /> {step.estimatedTime}
                    </span>
                  </div>
                  <h3
                    className={`font-display font-bold text-base ${
                      done ? 'line-through text-slate-500 dark:text-slate-400' : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {step.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{step.description}</p>
                  <p className="text-[11px] text-violet-600 dark:text-cyan-400 flex items-center gap-1 pt-0.5">
                    <BookOpen className="w-3.5 h-3.5" /> Resources: {step.resources.join(' • ')}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
