import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  AcademicStream,
  AssessmentQuestion,
  AssessmentResult,
  Career,
  Company,
  Course,
  InternshipAppStatus,
  InternshipOpportunity,
  JobOpportunity,
  LearningResource,
  PageRoute,
  ResumeData,
  SearchHistoryRecord,
  StudentProfile,
} from '../types';
import {
  CatalogState,
  dbService,
  getDefaultCatalog,
  getEmptyWorkspace,
  RegistrationPayload,
  StudentWorkspace,
} from '../services/database';

interface NavigateOptions {
  searchQuery?: string;
  streamId?: string;
  courseName?: string;
  careerId?: string;
}

interface AppContextValue {
  route: PageRoute;
  navigate: (route: PageRoute, opts?: NavigateOptions) => void;
  globalSearchQuery: string;
  setGlobalSearchQuery: (q: string) => void;
  selectedStreamFilter: string;
  setSelectedStreamFilter: (s: string) => void;
  selectedCourseFilter: string;
  setSelectedCourseFilter: (c: string) => void;
  focusedCareerId: string | null;
  setFocusedCareerId: (id: string | null) => void;

  darkMode: boolean;
  toggleDarkMode: () => void;
  connectionMode: 'supabase' | 'demo';
  loading: boolean;
  authError: string | null;
  clearAuthError: () => void;

  user: StudentProfile | null;
  register: (payload: RegistrationPayload) => Promise<boolean>;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  updateProfile: (profile: StudentProfile) => Promise<void>;

  catalog: CatalogState;
  addOrUpdateStream: (stream: AcademicStream) => Promise<void>;
  addOrUpdateCourse: (course: Course) => Promise<void>;
  addOrUpdateCareer: (career: Career) => Promise<void>;
  addOrUpdateCompany: (company: Company) => Promise<void>;
  addOrUpdateJob: (job: JobOpportunity) => Promise<void>;
  addOrUpdateInternship: (internship: InternshipOpportunity) => Promise<void>;
  addAssessmentQuestion: (streamId: string, question: AssessmentQuestion) => Promise<void>;
  addOrUpdateLearningResource: (resource: LearningResource) => Promise<void>;
  deleteCatalogItem: (
    kind: 'careers' | 'companies' | 'jobs' | 'internships' | 'learningResources',
    id: string
  ) => Promise<void>;
  syncStarterCatalogToSupabase: () => Promise<void>;

  workspace: StudentWorkspace;
  toggleSaveJob: (jobId: string, jobTitle?: string) => Promise<void>;
  toggleSaveInternship: (internshipId: string, title?: string) => Promise<void>;
  updateInternshipStatus: (internshipId: string, status: InternshipAppStatus) => Promise<void>;
  saveAssessmentResult: (result: AssessmentResult) => Promise<void>;
  saveResume: (resume: ResumeData) => Promise<void>;
  logActivity: (
    entry: Omit<SearchHistoryRecord, 'id' | 'userId' | 'createdAt'>
  ) => Promise<void>;
  deleteSearchRecord: (id: string) => Promise<void>;
  clearSearchHistory: () => Promise<void>;
  toggleLearningCompleted: (resourceId: string) => Promise<void>;
  toggleRoadmapStep: (roadmapId: string, stepId: string) => Promise<void>;

  toast: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [route, setRoute] = useState<PageRoute>('landing');
  const [globalSearchQuery, setGlobalSearchQuery] = useState('');
  const [selectedStreamFilter, setSelectedStreamFilter] = useState('all');
  const [selectedCourseFilter, setSelectedCourseFilter] = useState('all');
  const [focusedCareerId, setFocusedCareerId] = useState<string | null>(null);

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('career_compass_theme');
    return saved ? saved === 'dark' : false;
  });

  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [user, setUser] = useState<StudentProfile | null>(null);
  const [catalog, setCatalog] = useState<CatalogState>(getDefaultCatalog());
  const [workspace, setWorkspace] = useState<StudentWorkspace>(getEmptyWorkspace());
  const [toast, setToast] = useState<string | null>(null);

  const connectionMode = dbService.getMode();

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    localStorage.setItem('career_compass_theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [loadedCatalog, profile] = await Promise.all([
          dbService.loadCatalog(),
          dbService.restoreSession(),
        ]);
        if (!active) return;
        setCatalog(loadedCatalog);
        if (profile) {
          setUser(profile);
          setSelectedStreamFilter(profile.academicStream || 'all');
          const ws = await dbService.loadWorkspace(profile.userId);
          if (active) setWorkspace(ws);
          setRoute(profile.role === 'admin' ? 'admin' : 'dashboard');
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3400);
  };

  const toggleDarkMode = () => setDarkMode((d) => !d);
  const clearAuthError = () => setAuthError(null);

  const navigate = (nextRoute: PageRoute, opts?: NavigateOptions) => {
    if (opts?.searchQuery !== undefined) setGlobalSearchQuery(opts.searchQuery);
    if (opts?.streamId !== undefined) setSelectedStreamFilter(opts.streamId);
    if (opts?.courseName !== undefined) setSelectedCourseFilter(opts.courseName);
    if (opts?.careerId !== undefined) setFocusedCareerId(opts.careerId);
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const persistWorkspace = (next: StudentWorkspace) => {
    setWorkspace(next);
    if (user && connectionMode === 'demo') {
      dbService.saveDemoWorkspace(user.userId, next);
    }
  };

  const register = async (payload: RegistrationPayload): Promise<boolean> => {
    setAuthError(null);
    const res = await dbService.register(payload);
    if (res.error || !res.user) {
      setAuthError(res.error || 'Registration failed.');
      return false;
    }
    setUser(res.user);
    setSelectedStreamFilter(res.user.academicStream || 'all');
    const ws = await dbService.loadWorkspace(res.user.userId);
    setWorkspace(ws);
    navigate('dashboard');
    showToast(`Welcome to Career Compass, ${res.user.fullName}!`);
    return true;
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    setAuthError(null);
    const res = await dbService.login(email, password);
    if (res.error || !res.user) {
      setAuthError(res.error || 'Sign in failed.');
      return false;
    }
    setUser(res.user);
    setSelectedStreamFilter(res.user.academicStream || 'all');
    const ws = await dbService.loadWorkspace(res.user.userId);
    setWorkspace(ws);
    navigate(res.user.role === 'admin' ? 'admin' : 'dashboard');
    showToast(`Welcome back, ${res.user.fullName}!`);
    return true;
  };

  const logout = async () => {
    await dbService.logout();
    setUser(null);
    setWorkspace(getEmptyWorkspace());
    setSelectedStreamFilter('all');
    setSelectedCourseFilter('all');
    navigate('landing');
    showToast('Signed out securely.');
  };

  const updateProfile = async (profile: StudentProfile) => {
    const updated = await dbService.updateProfile(profile);
    setUser(updated);
    setSelectedStreamFilter(updated.academicStream || 'all');
    showToast('Profile and career preferences updated!');
  };

  const logActivity = async (
    entry: Omit<SearchHistoryRecord, 'id' | 'userId' | 'createdAt'>
  ) => {
    if (!user) return;
    const record: SearchHistoryRecord = {
      ...entry,
      id: crypto.randomUUID(),
      userId: user.userId,
      selectedCourse: entry.selectedCourse || user.course,
      createdAt: new Date().toISOString(),
    };
    const next: StudentWorkspace = {
      ...workspace,
      searchHistory: [record, ...workspace.searchHistory].slice(0, 120),
    };
    persistWorkspace(next);
    await dbService.recordSearchHistory(record);
  };

  const deleteSearchRecord = async (id: string) => {
    if (!user) return;
    const next: StudentWorkspace = {
      ...workspace,
      searchHistory: workspace.searchHistory.filter((h) => h.id !== id),
    };
    persistWorkspace(next);
    await dbService.deleteSearchRecord(user.userId, id);
    showToast('Search record deleted.');
  };

  const clearSearchHistory = async () => {
    if (!user) return;
    const next: StudentWorkspace = { ...workspace, searchHistory: [] };
    persistWorkspace(next);
    await dbService.clearSearchHistory(user.userId);
    showToast('Search history cleared.');
  };

  const toggleSaveJob = async (jobId: string, jobTitle?: string) => {
    if (!user) {
      showToast('Please sign in to bookmark job opportunities.');
      navigate('auth');
      return;
    }
    const alreadySaved = workspace.savedJobIds.includes(jobId);
    const savedJobIds = alreadySaved
      ? workspace.savedJobIds.filter((id) => id !== jobId)
      : [...workspace.savedJobIds, jobId];

    const historyEntry: SearchHistoryRecord | null = !alreadySaved
      ? {
          id: crypto.randomUUID(),
          userId: user.userId,
          keywords: jobTitle || 'Saved Job',
          category: 'Jobs',
          actionType: 'save_job',
          selectedCourse: user.course,
          targetId: jobId,
          targetTitle: jobTitle,
          targetRoute: 'jobs',
          createdAt: new Date().toISOString(),
        }
      : null;

    const next: StudentWorkspace = {
      ...workspace,
      savedJobIds,
      searchHistory: historyEntry ? [historyEntry, ...workspace.searchHistory].slice(0, 120) : workspace.searchHistory,
    };
    persistWorkspace(next);
    await dbService.setJobSaved(user.userId, jobId, !alreadySaved);
    if (historyEntry) await dbService.recordSearchHistory(historyEntry);
    showToast(alreadySaved ? 'Removed from saved jobs.' : 'Job bookmarked to your dashboard!');
  };

  const toggleSaveInternship = async (internshipId: string, title?: string) => {
    if (!user) {
      showToast('Please sign in to save and track internships.');
      navigate('auth');
      return;
    }
    const exists = workspace.savedInternships.some((s) => s.internshipId === internshipId);
    const savedInternships = exists
      ? workspace.savedInternships.filter((s) => s.internshipId !== internshipId)
      : [
          ...workspace.savedInternships,
          { internshipId, status: 'Saved' as InternshipAppStatus, updatedAt: new Date().toISOString() },
        ];

    const historyEntry: SearchHistoryRecord | null = !exists
      ? {
          id: crypto.randomUUID(),
          userId: user.userId,
          keywords: title || 'Saved Internship',
          category: 'Internships',
          actionType: 'save_internship',
          selectedCourse: user.course,
          targetId: internshipId,
          targetTitle: title,
          targetRoute: 'internships',
          createdAt: new Date().toISOString(),
        }
      : null;

    const next: StudentWorkspace = {
      ...workspace,
      savedInternships,
      searchHistory: historyEntry ? [historyEntry, ...workspace.searchHistory].slice(0, 120) : workspace.searchHistory,
    };
    persistWorkspace(next);
    await dbService.setInternshipSaved(user.userId, internshipId, exists ? null : 'Saved');
    if (historyEntry) await dbService.recordSearchHistory(historyEntry);
    showToast(exists ? 'Removed from internship tracker.' : 'Internship added to your tracker!');
  };

  const updateInternshipStatus = async (internshipId: string, status: InternshipAppStatus) => {
    if (!user) return;
    const savedInternships = workspace.savedInternships.map((s) =>
      s.internshipId === internshipId ? { ...s, status, updatedAt: new Date().toISOString() } : s
    );
    persistWorkspace({ ...workspace, savedInternships });
    await dbService.setInternshipSaved(user.userId, internshipId, status);
    showToast(`Internship status updated to "${status}".`);
  };

  const saveAssessmentResult = async (result: AssessmentResult) => {
    const next: StudentWorkspace = {
      ...workspace,
      assessmentResults: [result, ...workspace.assessmentResults],
    };
    persistWorkspace(next);
    await dbService.saveAssessmentResult(result);
    showToast(`Assessment saved (${result.percentage}% overall readiness)!`);
  };

  const saveResume = async (resume: ResumeData) => {
    persistWorkspace({ ...workspace, resume });
    await dbService.saveResume(resume);
    showToast('Resume saved to your account!');
  };

  const toggleLearningCompleted = async (resourceId: string) => {
    if (!user) {
      showToast('Sign in to track completed learning resources.');
      navigate('auth');
      return;
    }
    const already = workspace.completedLearningIds.includes(resourceId);
    const completedLearningIds = already
      ? workspace.completedLearningIds.filter((id) => id !== resourceId)
      : [...workspace.completedLearningIds, resourceId];

    persistWorkspace({ ...workspace, completedLearningIds });
    await dbService.setLearningCompleted(user.userId, resourceId, !already);
    showToast(already ? 'Marked as in progress.' : 'Marked learning resource completed!');
  };

  const toggleRoadmapStep = async (roadmapId: string, stepId: string) => {
    if (!user) {
      showToast('Sign in to save your roadmap milestones.');
      navigate('auth');
      return;
    }
    const currentSteps = workspace.roadmapProgress[roadmapId] || [];
    const done = currentSteps.includes(stepId);
    const updatedSteps = done ? currentSteps.filter((id) => id !== stepId) : [...currentSteps, stepId];

    persistWorkspace({
      ...workspace,
      roadmapProgress: {
        ...workspace.roadmapProgress,
        [roadmapId]: updatedSteps,
      },
    });
    await dbService.saveRoadmapProgress(user.userId, roadmapId, updatedSteps);
  };

  // Admin Catalog Mutations
  const addOrUpdateStream = async (stream: AcademicStream) => {
    const next = await dbService.upsertStream(stream, catalog);
    setCatalog(next);
    showToast(`Stream "${stream.name}" saved.`);
  };

  const addOrUpdateCourse = async (course: Course) => {
    const next = await dbService.upsertCourse(course, catalog);
    setCatalog(next);
    showToast(`Course "${course.name}" saved.`);
  };

  const addOrUpdateCareer = async (career: Career) => {
    const next = await dbService.upsertCareer(career, catalog);
    setCatalog(next);
    showToast(`Career "${career.title}" saved.`);
  };

  const addOrUpdateCompany = async (company: Company) => {
    const next = await dbService.upsertCompany(company, catalog);
    setCatalog(next);
    showToast(`Company "${company.name}" saved.`);
  };

  const addOrUpdateJob = async (job: JobOpportunity) => {
    const next = await dbService.upsertJob(job, catalog);
    setCatalog(next);
    showToast(`Job role "${job.title}" saved.`);
  };

  const addOrUpdateInternship = async (internship: InternshipOpportunity) => {
    const next = await dbService.upsertInternship(internship, catalog);
    setCatalog(next);
    showToast(`Internship "${internship.title}" saved.`);
  };

  const addAssessmentQuestion = async (streamId: string, question: AssessmentQuestion) => {
    const next = await dbService.addAssessmentQuestion(streamId, question, catalog);
    setCatalog(next);
    showToast('Assessment question added.');
  };

  const addOrUpdateLearningResource = async (resource: LearningResource) => {
    const next = await dbService.upsertLearningResource(resource, catalog);
    setCatalog(next);
    showToast(`Learning resource "${resource.title}" saved.`);
  };

  const deleteCatalogItem = async (
    kind: 'careers' | 'companies' | 'jobs' | 'internships' | 'learningResources',
    id: string
  ) => {
    const next = await dbService.deleteCatalogItem(kind, id, catalog);
    setCatalog(next);
    showToast('Catalog entry removed.');
  };

  const syncStarterCatalogToSupabase = async () => {
    const res = await dbService.syncStarterCatalogToSupabase(catalog);
    if (res.ok) showToast('Starter catalog synced to Supabase PostgreSQL!');
    else showToast(res.error || 'Sync failed.');
  };

  return (
    <AppContext.Provider
      value={{
        route,
        navigate,
        globalSearchQuery,
        setGlobalSearchQuery,
        selectedStreamFilter,
        setSelectedStreamFilter,
        selectedCourseFilter,
        setSelectedCourseFilter,
        focusedCareerId,
        setFocusedCareerId,
        darkMode,
        toggleDarkMode,
        connectionMode,
        loading,
        authError,
        clearAuthError,
        user,
        register,
        login,
        logout,
        updateProfile,
        catalog,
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
        workspace,
        toggleSaveJob,
        toggleSaveInternship,
        updateInternshipStatus,
        saveAssessmentResult,
        saveResume,
        logActivity,
        deleteSearchRecord,
        clearSearchHistory,
        toggleLearningCompleted,
        toggleRoadmapStep,
        toast,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
