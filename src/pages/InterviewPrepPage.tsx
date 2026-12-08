import React, { useMemo, useState } from 'react';
import { MessageSquare, Eye, EyeOff, Sparkles, CheckCircle2, Lightbulb, Mic } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const InterviewPrepPage: React.FC = () => {
  const { catalog, user } = useApp();
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [streamFilter, setStreamFilter] = useState(user?.academicStream || 'all');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [activeMockId, setActiveMockId] = useState<string>(catalog.interviewQuestions[0]?.id || '');
  const [mockDraft, setMockDraft] = useState('');
  const [feedback, setFeedback] = useState<{
    score: number;
    matchedKeywords: string[];
    missingKeywords: string[];
    notes: string[];
  } | null>(null);

  const filteredQuestions = useMemo(() => {
    return catalog.interviewQuestions.filter((q) => {
      if (categoryFilter !== 'all' && q.category !== categoryFilter) return false;
      if (streamFilter !== 'all' && q.streamId !== 'all' && q.streamId !== streamFilter) return false;
      return true;
    });
  }, [catalog.interviewQuestions, categoryFilter, streamFilter]);

  const activeMockQuestion =
    catalog.interviewQuestions.find((q) => q.id === activeMockId) || filteredQuestions[0];

  const evaluateMockAnswer = () => {
    if (!activeMockQuestion) return;
    const lower = mockDraft.toLowerCase();
    const words = mockDraft.trim().split(/\s+/).filter(Boolean);
    const matchedKeywords = activeMockQuestion.keywords.filter((k) => lower.includes(k));
    const missingKeywords = activeMockQuestion.keywords.filter((k) => !lower.includes(k));

    const kwScore = Math.round(
      (matchedKeywords.length / Math.max(1, activeMockQuestion.keywords.length)) * 60
    );
    const lengthScore = words.length >= 45 ? 40 : Math.round((words.length / 45) * 40);
    const total = Math.min(100, kwScore + lengthScore);

    const notes: string[] = [];
    if (words.length < 30) {
      notes.push('Expand your answer with a concrete example or measurable outcome (aim for 50–100 words).');
    } else {
      notes.push('Good answer depth and pacing for a 60-second interview response.');
    }
    if (missingKeywords.length > 0) {
      notes.push(`Try weaving in domain concepts such as: ${missingKeywords.slice(0, 3).join(', ')}.`);
    } else {
      notes.push('Strong concept coverage across all expected keywords!');
    }

    setFeedback({ score: total, matchedKeywords, missingKeywords, notes });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2.5">
          <MessageSquare className="w-7 h-7 text-cyan-500" />
          Interview Preparation & Mock Practice
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Practice HR, technical, course-specific, and industry questions with sample answers and real-time response feedback.
        </p>
      </div>

      {/* Interactive Mock Interview Studio */}
      {activeMockQuestion && (
        <div className="glass-card rounded-3xl p-6 space-y-4 border-violet-500/30">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-cyan-300">
              <Mic className="w-4 h-4" /> Mock Interview Simulator
            </span>
            <select
              value={activeMockQuestion.id}
              onChange={(e) => {
                setActiveMockId(e.target.value);
                setMockDraft('');
                setFeedback(null);
              }}
              className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-xs max-w-full"
            >
              {catalog.interviewQuestions.map((q) => (
                <option key={q.id} value={q.id}>
                  [{q.category}] {q.question.slice(0, 70)}...
                </option>
              ))}
            </select>
          </div>

          <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
            "{activeMockQuestion.question}"
          </h2>

          <textarea
            rows={4}
            value={mockDraft}
            onChange={(e) => setMockDraft(e.target.value)}
            placeholder="Draft your interview response here (use STAR method or concrete examples)..."
            className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-slate-500">
              Word count: {mockDraft.trim() ? mockDraft.trim().split(/\s+/).length : 0}
            </span>
            <button
              type="button"
              disabled={!mockDraft.trim()}
              onClick={evaluateMockAnswer}
              className="btn-primary text-xs py-2.5 px-5"
            >
              <Sparkles className="w-4 h-4" /> Analyze My Answer
            </button>
          </div>

          {feedback && (
            <div className="p-4 rounded-2xl bg-gradient-to-br from-violet-600/10 to-cyan-500/10 border border-violet-500/25 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-display font-bold text-sm text-slate-900 dark:text-white">
                  Performance Feedback
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-violet-600 text-white">
                  Readiness Score: {feedback.score}/100
                </span>
              </div>
              <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-200">
                {feedback.notes.map((n) => (
                  <li key={n} className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-cyan-500 shrink-0 mt-0.5" />
                    <span>{n}</span>
                  </li>
                ))}
              </ul>
              {feedback.matchedKeywords.length > 0 && (
                <p className="text-[11px] text-emerald-600 dark:text-emerald-300">
                  Matched Concepts: {feedback.matchedKeywords.join(', ')}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Question Bank Filters */}
      <div className="glass-card rounded-2xl p-4 flex flex-col sm:flex-row gap-3">
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
        >
          <option value="all">All Categories (HR, Technical, Course, Industry)</option>
          <option value="HR">HR Questions</option>
          <option value="Technical">Technical Questions</option>
          <option value="Course-Specific">Course-Specific Questions</option>
          <option value="Industry-Specific">Industry-Specific Questions</option>
        </select>

        <select
          value={streamFilter}
          onChange={(e) => setStreamFilter(e.target.value)}
          className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm"
        >
          <option value="all">All Academic Streams</option>
          {catalog.streams.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      {/* Question Bank List */}
      <div className="space-y-4">
        {filteredQuestions.map((q) => {
          const revealed = Boolean(revealedIds[q.id]);
          return (
            <div key={q.id} className="glass-card rounded-2xl p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-violet-500/15 text-violet-700 dark:text-cyan-300">
                  {q.category}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveMockId(q.id);
                      setMockDraft('');
                      setFeedback(null);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="text-xs font-semibold text-cyan-600 dark:text-cyan-300 hover:underline"
                  >
                    Practice This →
                  </button>
                  <button
                    type="button"
                    onClick={() => setRevealedIds((p) => ({ ...p, [q.id]: !revealed }))}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-violet-600 dark:text-violet-300"
                  >
                    {revealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    {revealed ? 'Hide Answer' : 'Show Sample Answer & Tips'}
                  </button>
                </div>
              </div>

              <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">{q.question}</h3>

              {revealed && (
                <div className="space-y-3 pt-2 border-t border-slate-200/70 dark:border-indigo-500/20">
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0d1230] text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                    <strong className="block text-violet-600 dark:text-cyan-300 mb-1">Sample Answer:</strong>
                    {q.sampleAnswer}
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                      <Lightbulb className="w-3.5 h-3.5 text-amber-500" /> Interview Tips
                    </p>
                    <ul className="text-xs text-slate-600 dark:text-slate-400 space-y-1">
                      {q.tips.map((t) => (
                        <li key={t}>• {t}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
