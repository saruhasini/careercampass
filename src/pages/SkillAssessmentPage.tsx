import React, { useMemo, useState } from 'react';
import {
  ClipboardCheck,
  Play,
  CheckCircle2,
  XCircle,
  Award,
  TrendingUp,
  RotateCcw,
  BookOpen,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { AssessmentResult, DimensionScore, SkillAssessmentTest, SkillDimension } from '../types';
import { ALL_DIMENSIONS } from '../data/assessments';

export const SkillAssessmentPage: React.FC = () => {
  const { catalog, user, workspace, saveAssessmentResult, navigate } = useApp();

  const defaultStreamId = user?.academicStream || catalog.assessments[0]?.streamId || 'cs-it';
  const [selectedTestId, setSelectedTestId] = useState<string>(() => {
    const match = catalog.assessments.find((a) => a.streamId === defaultStreamId);
    return match?.id || catalog.assessments[0]?.id || '';
  });

  const activeTest: SkillAssessmentTest | undefined = useMemo(
    () => catalog.assessments.find((a) => a.id === selectedTestId) || catalog.assessments[0],
    [catalog.assessments, selectedTestId]
  );

  const [started, setStarted] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [latestResult, setLatestResult] = useState<AssessmentResult | null>(
    workspace.assessmentResults[0] || null
  );
  const [showReview, setShowReview] = useState(false);

  const startTest = () => {
    setAnswers({});
    setShowReview(false);
    setStarted(true);
  };

  const handleSubmitTest = async () => {
    if (!activeTest) return;

    let overallScore = 0;
    const dimStats = new Map<SkillDimension, { score: number; total: number }>();
    ALL_DIMENSIONS.forEach((d) => dimStats.set(d, { score: 0, total: 0 }));

    activeTest.questions.forEach((q) => {
      const stat = dimStats.get(q.dimension) || { score: 0, total: 0 };
      stat.total += 1;
      if (answers[q.id] === q.correctIndex) {
        overallScore += 1;
        stat.score += 1;
      }
      dimStats.set(q.dimension, stat);
    });

    const dimensionScores: DimensionScore[] = Array.from(dimStats.entries())
      .filter(([, v]) => v.total > 0)
      .map(([dimension, v]) => ({
        dimension,
        score: v.score,
        total: v.total,
        percentage: Math.round((v.score / v.total) * 100),
      }));

    const percentage = Math.round((overallScore / Math.max(1, activeTest.questions.length)) * 100);
    const strengths = dimensionScores.filter((d) => d.percentage >= 70).map((d) => d.dimension);
    const weaknesses = dimensionScores.filter((d) => d.percentage < 70).map((d) => d.dimension);

    const suggestions = weaknesses.length
      ? weaknesses.map(
          (w) => `Strengthen ${w} with targeted practice modules and scenario exercises from your stream roadmap.`
        )
      : ['Excellent cross-dimensional score! Focus on portfolio projects and mock interviews to convert offers.'];

    const streamCareers = catalog.careers
      .filter((c) => c.streamId === activeTest.streamId)
      .slice(0, 3)
      .map((c) => c.title);

    const streamLearning = catalog.learningResources
      .filter((l) => l.streamIds.includes(activeTest.streamId))
      .slice(0, 3)
      .map((l) => l.title);

    const result: AssessmentResult = {
      id: crypto.randomUUID(),
      userId: user?.userId || 'guest',
      assessmentId: activeTest.id,
      streamId: activeTest.streamId,
      streamName: activeTest.streamName,
      overallScore,
      totalQuestions: activeTest.questions.length,
      percentage,
      dimensionScores,
      strengths: strengths.length ? strengths : ['Foundational Consistency'],
      weaknesses: weaknesses.length ? weaknesses : ['No major gaps detected'],
      suggestions,
      recommendedCareers: streamCareers,
      recommendedLearning: streamLearning,
      completedAt: new Date().toISOString(),
    };

    setLatestResult(result);
    setStarted(false);
    setShowReview(true);

    if (user) {
      await saveAssessmentResult(result);
    }
  };

  const answeredCount = activeTest
    ? activeTest.questions.filter((q) => answers[q.id] !== undefined).length
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2.5">
            <ClipboardCheck className="w-7 h-7 text-violet-500" />
            Skill Assessment Center
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Stream-specific assessments measuring technical knowledge, aptitude, logical reasoning, problem solving,
            and communication.
          </p>
        </div>
      </div>

      {/* Stream Test Selector */}
      <div className="glass-card rounded-2xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex-1">
          <label className="block text-[11px] font-semibold text-slate-500 mb-1">
            Select Academic Stream Assessment
          </label>
          <select
            value={activeTest?.id || ''}
            onChange={(e) => {
              setSelectedTestId(e.target.value);
              setStarted(false);
              setShowReview(false);
            }}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0c112b] border border-slate-200 dark:border-indigo-500/25 text-sm font-medium"
          >
            {catalog.assessments.map((test) => (
              <option key={test.id} value={test.id}>
                {test.streamName} — {test.title}
              </option>
            ))}
          </select>
        </div>
        {!started && (
          <button type="button" onClick={startTest} className="btn-primary text-sm py-3 px-6 shrink-0 self-end">
            <Play className="w-4 h-4" /> Start Assessment
          </button>
        )}
      </div>

      {/* Active Test Runner */}
      {started && activeTest && (
        <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 dark:border-indigo-500/20 pb-4">
            <div>
              <span className="text-xs font-semibold text-violet-600 dark:text-cyan-300">{activeTest.streamName}</span>
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">{activeTest.title}</h2>
            </div>
            <div className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-violet-500/15 text-violet-700 dark:text-cyan-300">
              Answered: {answeredCount} / {activeTest.questions.length}
            </div>
          </div>

          <div className="space-y-6">
            {activeTest.questions.map((q, idx) => (
              <div
                key={q.id}
                className="p-5 rounded-2xl bg-slate-50 dark:bg-[#0d1230] border border-slate-200/80 dark:border-indigo-500/20 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-cyan-600 dark:text-cyan-400">
                    Question {idx + 1} • {q.dimension}
                  </span>
                </div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">{q.question}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {q.options.map((opt, optIdx) => {
                    const selected = answers[q.id] === optIdx;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                        className={`text-left p-3 rounded-xl border text-xs sm:text-sm transition-all ${
                          selected
                            ? 'bg-violet-600 text-white border-violet-600 shadow'
                            : 'bg-white dark:bg-[#111633] border-slate-200 dark:border-indigo-500/25 hover:border-violet-400'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button type="button" onClick={() => setStarted(false)} className="btn-secondary text-sm">
              Cancel
            </button>
            <button
              type="button"
              disabled={answeredCount < activeTest.questions.length}
              onClick={handleSubmitTest}
              className="btn-primary text-sm px-6 py-3"
            >
              Submit Assessment ({answeredCount}/{activeTest.questions.length})
            </button>
          </div>
        </div>
      )}

      {/* Results Breakdown */}
      {!started && latestResult && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 hero-gradient text-white rounded-3xl p-6 flex flex-col justify-between space-y-4">
              <div>
                <span className="text-xs uppercase tracking-wider text-cyan-300 font-semibold">
                  Latest Assessment Score
                </span>
                <h2 className="font-display text-xl font-bold mt-1">{latestResult.streamName}</h2>
              </div>
              <div className="py-2">
                <p className="text-5xl font-display font-extrabold">{latestResult.percentage}%</p>
                <p className="text-sm text-slate-200 mt-1">
                  {latestResult.overallScore} out of {latestResult.totalQuestions} questions correct
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={startTest}
                  className="flex-1 py-2.5 px-3 rounded-xl text-xs font-semibold bg-white text-slate-900 hover:bg-cyan-50 inline-flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Retake Test
                </button>
              </div>
            </div>

            <div className="lg:col-span-8 glass-card rounded-3xl p-6 space-y-3">
              <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-cyan-500" /> Individual Skill Scores
              </h3>
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={latestResult.dimensionScores} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#6366f122" />
                    <XAxis
                      dataKey="dimension"
                      tick={{ fill: '#94a3b8', fontSize: 10 }}
                      tickFormatter={(v: string) => v.split(' ')[0]}
                    />
                    <YAxis domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="percentage" fill="#7c3aed" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Strengths, Weaknesses, Suggestions, Careers, Learning */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <div className="glass-card rounded-2xl p-5 space-y-2.5">
              <h3 className="font-display font-bold text-sm text-emerald-600 dark:text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Strengths
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                {latestResult.strengths.map((s) => (
                  <li key={s}>• {s}</li>
                ))}
              </ul>
              <h3 className="font-display font-bold text-sm text-amber-600 dark:text-amber-300 flex items-center gap-1.5 pt-2">
                <XCircle className="w-4 h-4" /> Areas to Improve
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                {latestResult.weaknesses.map((w) => (
                  <li key={w}>• {w}</li>
                ))}
              </ul>
            </div>

            <div className="glass-card rounded-2xl p-5 space-y-2.5">
              <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                <Award className="w-4 h-4 text-violet-500" /> Improvement Suggestions
              </h3>
              <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                {latestResult.suggestions.map((sg) => (
                  <li key={sg}>• {sg}</li>
                ))}
              </ul>
            </div>

            <div className="glass-card rounded-2xl p-5 space-y-3">
              <div>
                <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white">Recommended Careers</h3>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {latestResult.recommendedCareers.map((rc) => (
                    <button
                      key={rc}
                      type="button"
                      onClick={() => navigate('careers', { searchQuery: rc })}
                      className="px-2.5 py-1 rounded-lg text-xs bg-violet-500/15 text-violet-700 dark:text-cyan-300 hover:underline"
                    >
                      {rc}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-cyan-500" /> Recommended Learning
                </h3>
                <ul className="mt-1.5 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                  {latestResult.recommendedLearning.map((rl) => (
                    <li key={rl}>• {rl}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {showReview && activeTest && (
            <div className="glass-card rounded-2xl p-5 space-y-3">
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                Question-by-Question Answer Explanations
              </h3>
              <div className="space-y-2.5">
                {activeTest.questions.map((q, i) => {
                  const chosen = answers[q.id];
                  const correct = chosen === q.correctIndex;
                  return (
                    <div
                      key={q.id}
                      className={`p-3.5 rounded-xl border text-xs ${
                        correct
                          ? 'bg-emerald-500/5 border-emerald-500/25'
                          : 'bg-rose-500/5 border-rose-500/25'
                      }`}
                    >
                      <p className="font-semibold text-slate-900 dark:text-white">
                        Q{i + 1}: {q.question}
                      </p>
                      <p className="mt-1 text-slate-600 dark:text-slate-300">
                        Your Answer: <strong>{q.options[chosen] ?? 'Not answered'}</strong> • Correct:{' '}
                        <strong className="text-emerald-600 dark:text-emerald-300">
                          {q.options[q.correctIndex]}
                        </strong>
                      </p>
                      <p className="mt-1 text-slate-500 dark:text-slate-400">{q.explanation}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Past Assessment History */}
      {workspace.assessmentResults.length > 0 && (
        <div className="glass-card rounded-2xl p-5 space-y-3">
          <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
            Saved Account Assessment History ({workspace.assessmentResults.length})
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {workspace.assessmentResults.map((res) => (
              <button
                key={res.id}
                type="button"
                onClick={() => {
                  setLatestResult(res);
                  setShowReview(false);
                }}
                className="text-left p-3.5 rounded-xl bg-slate-50 dark:bg-[#0d1230] border border-slate-200/80 dark:border-indigo-500/20 hover:border-violet-400"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">{res.streamName}</span>
                  <span className="text-sm font-extrabold text-violet-600 dark:text-cyan-300">{res.percentage}%</span>
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  {new Date(res.completedAt).toLocaleDateString()} • {res.overallScore}/{res.totalQuestions} correct
                </p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
