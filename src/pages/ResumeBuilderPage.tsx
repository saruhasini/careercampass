import React, { useMemo, useState } from 'react';
import {
  FileText,
  Download,
  Sparkles,
  Plus,
  Trash2,
  Save,
  Layout,
  Lightbulb,
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { useApp } from '../context/AppContext';
import { aiAssistantEndpoint } from '../lib/supabase';
import { ResumeData, ResumeTemplate } from '../types';

const TEMPLATE_META: Array<{ id: ResumeTemplate; label: string; accent: string }> = [
  { id: 'executive-navy', label: 'Executive Navy', accent: '#0f172a' },
  { id: 'modern-violet', label: 'Modern Violet', accent: '#6d28d9' },
  { id: 'minimal-cyan', label: 'Minimal Cyan', accent: '#0891b2' },
];

export const ResumeBuilderPage: React.FC = () => {
  const { user, workspace, saveResume, catalog, showToast } = useApp();

  const initialResume: ResumeData = useMemo(() => {
    if (workspace.resume) return workspace.resume;
    return {
      id: crypto.randomUUID(),
      userId: user?.userId || 'guest',
      template: 'executive-navy',
      fullName: user?.fullName || 'Student Name',
      email: user?.email || 'student@example.com',
      phone: '+91 98765 43210',
      location: user?.preferredLocation || 'Bengaluru, India',
      linkedin: 'linkedin.com/in/student-profile',
      portfolio: 'github.com/student-portfolio',
      targetRole: user?.careerGoals || 'Entry-Level Specialist',
      careerObjective: `Motivated ${user?.course || 'graduate'} student seeking a ${
        user?.careerGoals || 'growth-oriented'
      } role to apply analytical rigor, hands-on academic projects, and collaborative problem solving.`,
      education: [
        {
          degree: `${user?.course || 'Bachelor’s Degree'}${
            user?.specialization ? ` (${user.specialization})` : ''
          }`,
          institution: 'University / College Name',
          year: `${user?.currentYear || 'Final Year'} — Class of ${user?.graduationYear || '2027'}`,
          gpa: '8.5 CGPA',
        },
      ],
      skills: user?.skills?.length ? user.skills : ['Communication', 'Problem Solving', 'Analytical Thinking'],
      projects: [
        {
          id: crypto.randomUUID(),
          title: `${user?.course || 'Academic'} Capstone Project`,
          role: 'Project Lead',
          technologies: (user?.skills || []).slice(0, 3).join(', ') || 'Core Tools',
          description:
            'Designed and executed a structured project solving a real-world domain problem with documented methodology and measurable results.',
        },
      ],
      internships: [],
      certifications: ['Career Compass Stream Readiness Assessment'],
      achievements: ['Dean’s Merit List / Academic Project Recognition'],
      updatedAt: new Date().toISOString(),
    };
  }, [workspace.resume, user]);

  const [resume, setResume] = useState<ResumeData>(initialResume);
  const [newSkill, setNewSkill] = useState('');
  const [newCert, setNewCert] = useState('');
  const [newAch, setNewAch] = useState('');
  const [aiBusy, setAiBusy] = useState(false);

  const courseSuggestions = useMemo(() => {
    const c = catalog.courses.find(
      (cr) => cr.name.toLowerCase() === (user?.course || '').toLowerCase()
    );
    return c?.topSkills || ['Quantify project outcomes', 'Include course-specific instruments/tools', 'Add certifications'];
  }, [catalog.courses, user?.course]);

  const handleSave = async () => {
    const next = { ...resume, updatedAt: new Date().toISOString() };
    setResume(next);
    if (user) {
      await saveResume(next);
    } else {
      showToast('Sign in to save your resume permanently to your account.');
    }
  };

  const handleAiAssistObjective = async () => {
    setAiBusy(true);
    try {
      if (aiAssistantEndpoint) {
        const resp = await fetch(aiAssistantEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'resume_objective',
            course: user?.course || resume.education[0]?.degree,
            targetRole: resume.targetRole,
            skills: resume.skills,
          }),
        });
        if (resp.ok) {
          const data = (await resp.json()) as { text?: string };
          if (data.text) {
            setResume((prev) => ({ ...prev, careerObjective: data.text! }));
            showToast('AI-assisted objective updated via configured endpoint.');
            return;
          }
        }
      }

      // Deterministic course-aware smart writing fallback when no external AI proxy is configured
      const topSkills = resume.skills.slice(0, 4).join(', ') || 'analytical and technical skills';
      const degree = resume.education[0]?.degree || user?.course || 'undergraduate';
      const improved = `Detail-oriented ${degree} candidate targeting a ${
        resume.targetRole || 'specialist'
      } role. Proven hands-on foundation in ${topSkills}, backed by practical project delivery and structured problem solving. Ready to contribute measurable quality, fast learning, and cross-functional teamwork from day one.`;
      setResume((prev) => ({ ...prev, careerObjective: improved }));
      showToast('Generated tailored course-specific career objective.');
    } finally {
      setAiBusy(false);
    }
  };

  const handleDownloadPdf = () => {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 42;
    const maxWidth = pageWidth - margin * 2;
    let y = 48;

    const accentRgb: [number, number, number] =
      resume.template === 'modern-violet'
        ? [109, 40, 217]
        : resume.template === 'minimal-cyan'
        ? [8, 145, 178]
        : [15, 23, 42];

    const checkPage = (needed = 60) => {
      if (y + needed > 790) {
        doc.addPage();
        y = 48;
      }
    };

    const addSectionTitle = (title: string) => {
      checkPage(45);
      y += 8;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(...accentRgb);
      doc.text(title.toUpperCase(), margin, y);
      y += 4;
      doc.setDrawColor(...accentRgb);
      doc.setLineWidth(1);
      doc.line(margin, y, pageWidth - margin, y);
      y += 14;
      doc.setTextColor(30, 41, 59);
    };

    // Header
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    doc.setTextColor(...accentRgb);
    doc.text(resume.fullName || 'Student Resume', margin, y);
    y += 18;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(71, 85, 105);
    doc.text(`${resume.targetRole}`, margin, y);
    y += 14;
    doc.setFontSize(9);
    const contactLine = [resume.email, resume.phone, resume.location, resume.linkedin]
      .filter(Boolean)
      .join('  |  ');
    const contactWrapped = doc.splitTextToSize(contactLine, maxWidth);
    doc.text(contactWrapped, margin, y);
    y += contactWrapped.length * 12 + 4;

    // Career Objective
    if (resume.careerObjective.trim()) {
      addSectionTitle('Career Objective');
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      const lines = doc.splitTextToSize(resume.careerObjective, maxWidth);
      doc.text(lines, margin, y);
      y += lines.length * 13 + 4;
    }

    // Education
    if (resume.education.length) {
      addSectionTitle('Education');
      resume.education.forEach((ed) => {
        checkPage(36);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.text(ed.degree, margin, y);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.text(`${ed.institution}  •  ${ed.year}${ed.gpa ? `  •  ${ed.gpa}` : ''}`, margin, y + 13);
        y += 28;
      });
    }

    // Skills
    if (resume.skills.length) {
      addSectionTitle('Skills');
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      const skLines = doc.splitTextToSize(resume.skills.join('  •  '), maxWidth);
      doc.text(skLines, margin, y);
      y += skLines.length * 13 + 4;
    }

    // Projects
    if (resume.projects.length) {
      addSectionTitle('Projects');
      resume.projects.forEach((pr) => {
        checkPage(48);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.text(`${pr.title}${pr.role ? ` — ${pr.role}` : ''}`, margin, y);
        y += 12;
        if (pr.technologies) {
          doc.setFont('helvetica', 'italic');
          doc.setFontSize(8.5);
          doc.setTextColor(100, 116, 139);
          doc.text(`Tools: ${pr.technologies}`, margin, y);
          y += 12;
        }
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.5);
        doc.setTextColor(30, 41, 59);
        const descLines = doc.splitTextToSize(pr.description, maxWidth);
        doc.text(descLines, margin, y);
        y += descLines.length * 13 + 6;
      });
    }

    // Internships
    if (resume.internships.length) {
      addSectionTitle('Internship Experience');
      resume.internships.forEach((exp) => {
        checkPage(45);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.text(`${exp.role} — ${exp.company}`, margin, y);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.text(exp.duration, margin, y + 12);
        const hlLines = doc.splitTextToSize(exp.highlights, maxWidth);
        doc.setFontSize(9.5);
        doc.text(hlLines, margin, y + 24);
        y += 26 + hlLines.length * 13;
      });
    }

    // Certifications & Achievements
    if (resume.certifications.length) {
      addSectionTitle('Certifications');
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      resume.certifications.forEach((cert) => {
        checkPage(18);
        doc.text(`•  ${cert}`, margin, y);
        y += 13;
      });
    }

    if (resume.achievements.length) {
      addSectionTitle('Achievements');
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      resume.achievements.forEach((ach) => {
        checkPage(18);
        doc.text(`•  ${ach}`, margin, y);
        y += 13;
      });
    }

    const fileName = `${(resume.fullName || 'CareerCompass').replace(/\s+/g, '_')}_Resume.pdf`;
    doc.save(fileName);
    showToast(`Downloaded ${fileName}`);
  };

  const activeTemplate = TEMPLATE_META.find((t) => t.id === resume.template) || TEMPLATE_META[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2.5">
            <FileText className="w-7 h-7 text-violet-500" />
            AI Resume Builder
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Craft an ATS-friendly resume with course-specific suggestions, multiple templates, live preview, and PDF export.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={handleSave} className="btn-secondary text-xs py-2.5 px-4">
            <Save className="w-4 h-4" /> Save Resume
          </button>
          <button type="button" onClick={handleDownloadPdf} className="btn-primary text-xs py-2.5 px-4">
            <Download className="w-4 h-4" /> Download PDF
          </button>
        </div>
      </div>

      {/* Course-specific Suggestions + Template Picker */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 glass-card rounded-2xl p-4 flex items-start gap-3">
          <Lightbulb className="w-5 h-5 text-cyan-500 shrink-0 mt-0.5" />
          <div className="space-y-1.5">
            <p className="text-xs font-bold text-slate-900 dark:text-white">
              Course-Specific Resume Suggestions ({user?.course || 'General'})
            </p>
            <div className="flex flex-wrap gap-1.5">
              {courseSuggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() =>
                    !resume.skills.includes(s) && setResume((p) => ({ ...p, skills: [...p.skills, s] }))
                  }
                  className="px-2.5 py-1 rounded-lg text-[11px] bg-violet-500/10 text-violet-700 dark:text-cyan-300 hover:bg-violet-500/20"
                >
                  + Add "{s}"
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 glass-card rounded-2xl p-4 space-y-2">
          <p className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            <Layout className="w-4 h-4 text-violet-500" /> Choose Resume Template
          </p>
          <div className="grid grid-cols-3 gap-2">
            {TEMPLATE_META.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => setResume((p) => ({ ...p, template: tpl.id }))}
                className={`py-2 px-2 rounded-xl text-[11px] font-semibold border transition-all ${
                  resume.template === tpl.id
                    ? 'bg-violet-600 text-white border-violet-600'
                    : 'bg-slate-50 dark:bg-[#0d1230] border-slate-200 dark:border-indigo-500/20'
                }`}
              >
                {tpl.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Editor + Live Preview Split */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Editor */}
        <div className="xl:col-span-6 space-y-5">
          {/* Personal Info */}
          <div className="glass-card rounded-2xl p-5 space-y-3">
            <h2 className="font-display font-bold text-base text-slate-900 dark:text-white">Personal Information</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <input
                type="text"
                value={resume.fullName}
                onChange={(e) => setResume((p) => ({ ...p, fullName: e.target.value }))}
                placeholder="Full Name"
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25"
              />
              <input
                type="text"
                value={resume.targetRole}
                onChange={(e) => setResume((p) => ({ ...p, targetRole: e.target.value }))}
                placeholder="Target Role"
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25"
              />
              <input
                type="email"
                value={resume.email}
                onChange={(e) => setResume((p) => ({ ...p, email: e.target.value }))}
                placeholder="Email"
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25"
              />
              <input
                type="text"
                value={resume.phone}
                onChange={(e) => setResume((p) => ({ ...p, phone: e.target.value }))}
                placeholder="Phone"
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25"
              />
              <input
                type="text"
                value={resume.location}
                onChange={(e) => setResume((p) => ({ ...p, location: e.target.value }))}
                placeholder="Location"
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25"
              />
              <input
                type="text"
                value={resume.linkedin}
                onChange={(e) => setResume((p) => ({ ...p, linkedin: e.target.value }))}
                placeholder="LinkedIn / Portfolio URL"
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25"
              />
            </div>
          </div>

          {/* Career Objective + AI Assist */}
          <div className="glass-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display font-bold text-base text-slate-900 dark:text-white">Career Objective</h2>
              <button
                type="button"
                disabled={aiBusy}
                onClick={handleAiAssistObjective}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-violet-600 to-cyan-500 text-white"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {aiBusy ? 'Writing...' : 'AI-Assist Objective'}
              </button>
            </div>
            <textarea
              rows={3}
              value={resume.careerObjective}
              onChange={(e) => setResume((p) => ({ ...p, careerObjective: e.target.value }))}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-xs"
            />
          </div>

          {/* Education */}
          <div className="glass-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-base text-slate-900 dark:text-white">Education</h2>
              <button
                type="button"
                onClick={() =>
                  setResume((p) => ({
                    ...p,
                    education: [...p.education, { degree: '', institution: '', year: '', gpa: '' }],
                  }))
                }
                className="text-xs font-semibold text-violet-600 dark:text-cyan-400 inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
            {resume.education.map((ed, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-3 rounded-xl bg-slate-50 dark:bg-[#0d1230] text-xs">
                <input
                  value={ed.degree}
                  onChange={(e) => {
                    const next = [...resume.education];
                    next[idx] = { ...ed, degree: e.target.value };
                    setResume((p) => ({ ...p, education: next }));
                  }}
                  placeholder="Degree & Major"
                  className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#111633] border border-slate-200 dark:border-indigo-500/20"
                />
                <input
                  value={ed.institution}
                  onChange={(e) => {
                    const next = [...resume.education];
                    next[idx] = { ...ed, institution: e.target.value };
                    setResume((p) => ({ ...p, education: next }));
                  }}
                  placeholder="University / College"
                  className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#111633] border border-slate-200 dark:border-indigo-500/20"
                />
                <input
                  value={ed.year}
                  onChange={(e) => {
                    const next = [...resume.education];
                    next[idx] = { ...ed, year: e.target.value };
                    setResume((p) => ({ ...p, education: next }));
                  }}
                  placeholder="Year (e.g. 2024–2027)"
                  className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#111633] border border-slate-200 dark:border-indigo-500/20"
                />
                <input
                  value={ed.gpa}
                  onChange={(e) => {
                    const next = [...resume.education];
                    next[idx] = { ...ed, gpa: e.target.value };
                    setResume((p) => ({ ...p, education: next }));
                  }}
                  placeholder="CGPA / Percentage"
                  className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#111633] border border-slate-200 dark:border-indigo-500/20"
                />
              </div>
            ))}
          </div>

          {/* Skills */}
          <div className="glass-card rounded-2xl p-5 space-y-3">
            <h2 className="font-display font-bold text-base text-slate-900 dark:text-white">Skills</h2>
            <div className="flex gap-2">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                placeholder="Add a skill..."
                className="flex-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newSkill.trim()) return;
                  setResume((p) => ({ ...p, skills: [...p.skills, newSkill.trim()] }));
                  setNewSkill('');
                }}
                className="btn-secondary text-xs py-2"
              >
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {resume.skills.map((sk, idx) => (
                <span
                  key={`${sk}-${idx}`}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs bg-violet-500/15 text-violet-700 dark:text-cyan-300"
                >
                  {sk}
                  <button
                    type="button"
                    onClick={() =>
                      setResume((p) => ({ ...p, skills: p.skills.filter((_, i) => i !== idx) }))
                    }
                    className="hover:text-rose-500"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Projects */}
          <div className="glass-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-base text-slate-900 dark:text-white">Projects</h2>
              <button
                type="button"
                onClick={() =>
                  setResume((p) => ({
                    ...p,
                    projects: [
                      ...p.projects,
                      { id: crypto.randomUUID(), title: '', role: '', technologies: '', description: '' },
                    ],
                  }))
                }
                className="text-xs font-semibold text-violet-600 dark:text-cyan-400 inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add Project
              </button>
            </div>
            {resume.projects.map((pr, idx) => (
              <div key={pr.id} className="p-3 rounded-xl bg-slate-50 dark:bg-[#0d1230] space-y-2 text-xs">
                <div className="flex gap-2">
                  <input
                    value={pr.title}
                    onChange={(e) => {
                      const next = [...resume.projects];
                      next[idx] = { ...pr, title: e.target.value };
                      setResume((p) => ({ ...p, projects: next }));
                    }}
                    placeholder="Project Title"
                    className="flex-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#111633] border border-slate-200 dark:border-indigo-500/20"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setResume((p) => ({ ...p, projects: p.projects.filter((x) => x.id !== pr.id) }))
                    }
                    className="p-1.5 text-rose-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <input
                  value={pr.technologies}
                  onChange={(e) => {
                    const next = [...resume.projects];
                    next[idx] = { ...pr, technologies: e.target.value };
                    setResume((p) => ({ ...p, projects: next }));
                  }}
                  placeholder="Tools / Technologies"
                  className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#111633] border border-slate-200 dark:border-indigo-500/20"
                />
                <textarea
                  rows={2}
                  value={pr.description}
                  onChange={(e) => {
                    const next = [...resume.projects];
                    next[idx] = { ...pr, description: e.target.value };
                    setResume((p) => ({ ...p, projects: next }));
                  }}
                  placeholder="Describe problem solved and measurable outcome..."
                  className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#111633] border border-slate-200 dark:border-indigo-500/20"
                />
              </div>
            ))}
          </div>

          {/* Internships */}
          <div className="glass-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-base text-slate-900 dark:text-white">
                Internship Experience
              </h2>
              <button
                type="button"
                onClick={() =>
                  setResume((p) => ({
                    ...p,
                    internships: [
                      ...p.internships,
                      { id: crypto.randomUUID(), company: '', role: '', duration: '', highlights: '' },
                    ],
                  }))
                }
                className="text-xs font-semibold text-violet-600 dark:text-cyan-400 inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add Experience
              </button>
            </div>
            {resume.internships.map((exp, idx) => (
              <div key={exp.id} className="p-3 rounded-xl bg-slate-50 dark:bg-[#0d1230] space-y-2 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    value={exp.role}
                    onChange={(e) => {
                      const next = [...resume.internships];
                      next[idx] = { ...exp, role: e.target.value };
                      setResume((p) => ({ ...p, internships: next }));
                    }}
                    placeholder="Role"
                    className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#111633] border border-slate-200 dark:border-indigo-500/20"
                  />
                  <input
                    value={exp.company}
                    onChange={(e) => {
                      const next = [...resume.internships];
                      next[idx] = { ...exp, company: e.target.value };
                      setResume((p) => ({ ...p, internships: next }));
                    }}
                    placeholder="Organization"
                    className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#111633] border border-slate-200 dark:border-indigo-500/20"
                  />
                  <input
                    value={exp.duration}
                    onChange={(e) => {
                      const next = [...resume.internships];
                      next[idx] = { ...exp, duration: e.target.value };
                      setResume((p) => ({ ...p, internships: next }));
                    }}
                    placeholder="Duration"
                    className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#111633] border border-slate-200 dark:border-indigo-500/20"
                  />
                </div>
                <textarea
                  rows={2}
                  value={exp.highlights}
                  onChange={(e) => {
                    const next = [...resume.internships];
                    next[idx] = { ...exp, highlights: e.target.value };
                    setResume((p) => ({ ...p, internships: next }));
                  }}
                  placeholder="Key responsibilities and achievements..."
                  className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#111633] border border-slate-200 dark:border-indigo-500/20"
                />
              </div>
            ))}
          </div>

          {/* Certifications & Achievements */}
          <div className="glass-card rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="space-y-2">
              <h3 className="font-bold text-slate-900 dark:text-white">Certifications</h3>
              <div className="flex gap-1.5">
                <input
                  value={newCert}
                  onChange={(e) => setNewCert(e.target.value)}
                  placeholder="Add certification..."
                  className="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newCert.trim()) return;
                    setResume((p) => ({ ...p, certifications: [...p.certifications, newCert.trim()] }));
                    setNewCert('');
                  }}
                  className="btn-secondary py-1.5 px-2.5"
                >
                  +
                </button>
              </div>
              {resume.certifications.map((c, i) => (
                <div key={i} className="flex items-center justify-between bg-slate-50 dark:bg-[#0d1230] px-2.5 py-1.5 rounded-lg">
                  <span className="truncate">{c}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setResume((p) => ({ ...p, certifications: p.certifications.filter((_, idx) => idx !== i) }))
                    }
                    className="text-rose-500 ml-2"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <h3 className="font-bold text-slate-900 dark:text-white">Achievements</h3>
              <div className="flex gap-1.5">
                <input
                  value={newAch}
                  onChange={(e) => setNewAch(e.target.value)}
                  placeholder="Add achievement..."
                  className="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newAch.trim()) return;
                    setResume((p) => ({ ...p, achievements: [...p.achievements, newAch.trim()] }));
                    setNewAch('');
                  }}
                  className="btn-secondary py-1.5 px-2.5"
                >
                  +
                </button>
              </div>
              {resume.achievements.map((a, i) => (
                <div key={i} className="flex items-center justify-between bg-slate-50 dark:bg-[#0d1230] px-2.5 py-1.5 rounded-lg">
                  <span className="truncate">{a}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setResume((p) => ({ ...p, achievements: p.achievements.filter((_, idx) => idx !== i) }))
                    }
                    className="text-rose-500 ml-2"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Live Resume Paper Preview */}
        <div className="xl:col-span-6 sticky top-20">
          <div className="bg-white text-slate-800 rounded-2xl shadow-2xl border border-slate-200 p-7 sm:p-9 space-y-5 min-h-[700px]">
            <div className="border-b-2 pb-4" style={{ borderColor: activeTemplate.accent }}>
              <h2 className="font-display text-2xl font-extrabold" style={{ color: activeTemplate.accent }}>
                {resume.fullName || 'Your Full Name'}
              </h2>
              <p className="text-sm font-semibold text-slate-600 mt-0.5">{resume.targetRole}</p>
              <p className="text-xs text-slate-500 mt-1.5">
                {[resume.email, resume.phone, resume.location, resume.linkedin].filter(Boolean).join(' • ')}
              </p>
            </div>

            {resume.careerObjective && (
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider mb-1" style={{ color: activeTemplate.accent }}>
                  Career Objective
                </h3>
                <p className="text-xs leading-relaxed text-slate-700">{resume.careerObjective}</p>
              </div>
            )}

            {resume.education.length > 0 && (
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider mb-1.5" style={{ color: activeTemplate.accent }}>
                  Education
                </h3>
                <div className="space-y-1.5">
                  {resume.education.map((ed, i) => (
                    <div key={i} className="flex justify-between text-xs">
                      <div>
                        <p className="font-bold text-slate-900">{ed.degree}</p>
                        <p className="text-slate-600">{ed.institution}</p>
                      </div>
                      <div className="text-right text-slate-500">
                        <p>{ed.year}</p>
                        {ed.gpa && <p className="font-semibold">{ed.gpa}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {resume.skills.length > 0 && (
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider mb-1.5" style={{ color: activeTemplate.accent }}>
                  Skills
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {resume.skills.map((s, i) => (
                    <span key={i} className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px] font-medium">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {resume.projects.length > 0 && (
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider mb-1.5" style={{ color: activeTemplate.accent }}>
                  Projects
                </h3>
                <div className="space-y-2.5">
                  {resume.projects.map((p) => (
                    <div key={p.id} className="text-xs">
                      <p className="font-bold text-slate-900">
                        {p.title} {p.technologies && <span className="font-normal text-slate-500">| {p.technologies}</span>}
                      </p>
                      <p className="text-slate-600 mt-0.5">{p.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {resume.internships.length > 0 && (
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider mb-1.5" style={{ color: activeTemplate.accent }}>
                  Internship Experience
                </h3>
                <div className="space-y-2">
                  {resume.internships.map((exp) => (
                    <div key={exp.id} className="text-xs">
                      <div className="flex justify-between font-bold text-slate-900">
                        <span>
                          {exp.role} — {exp.company}
                        </span>
                        <span className="font-normal text-slate-500">{exp.duration}</span>
                      </div>
                      <p className="text-slate-600 mt-0.5">{exp.highlights}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {(resume.certifications.length > 0 || resume.achievements.length > 0) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                {resume.certifications.length > 0 && (
                  <div>
                    <h3 className="text-xs font-extrabold uppercase tracking-wider mb-1" style={{ color: activeTemplate.accent }}>
                      Certifications
                    </h3>
                    <ul className="text-xs text-slate-700 space-y-0.5">
                      {resume.certifications.map((c, i) => (
                        <li key={i}>• {c}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {resume.achievements.length > 0 && (
                  <div>
                    <h3 className="text-xs font-extrabold uppercase tracking-wider mb-1" style={{ color: activeTemplate.accent }}>
                      Achievements
                    </h3>
                    <ul className="text-xs text-slate-700 space-y-0.5">
                      {resume.achievements.map((a, i) => (
                        <li key={i}>• {a}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
