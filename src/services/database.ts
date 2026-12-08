import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { ACADEMIC_STREAMS, INITIAL_COURSES } from '../data/streamsAndCourses';
import { INITIAL_CAREERS } from '../data/careers';
import { INITIAL_COMPANIES } from '../data/companies';
import { INITIAL_INTERNSHIPS, INITIAL_JOBS } from '../data/opportunities';
import { INITIAL_ASSESSMENTS } from '../data/assessments';
import {
  INITIAL_INTERVIEW_QUESTIONS,
  INITIAL_LEARNING_RESOURCES,
  INITIAL_ROADMAPS,
} from '../data/learningAndRoadmaps';
import {
  AcademicStream,
  AssessmentQuestion,
  AssessmentResult,
  Career,
  CareerRoadmap,
  Company,
  Course,
  InternshipAppStatus,
  InternshipOpportunity,
  InterviewQuestion,
  JobOpportunity,
  LearningResource,
  ResumeData,
  SavedInternshipRecord,
  SearchHistoryRecord,
  SkillAssessmentTest,
  StudentProfile,
  UserRole,
} from '../types';

export interface RegistrationPayload {
  fullName: string;
  email: string;
  password: string;
  academicQualification: string;
  academicStream: string;
  course: string;
  specialization: string;
  currentYear: string;
  graduationYear: string;
  skills: string[];
  interests: string[];
  preferredLocation: string;
  careerGoals: string;
}

export interface CatalogState {
  streams: AcademicStream[];
  courses: Course[];
  careers: Career[];
  companies: Company[];
  jobs: JobOpportunity[];
  internships: InternshipOpportunity[];
  assessments: SkillAssessmentTest[];
  learningResources: LearningResource[];
  roadmaps: CareerRoadmap[];
  interviewQuestions: InterviewQuestion[];
}

export interface StudentWorkspace {
  savedJobIds: string[];
  savedInternships: SavedInternshipRecord[];
  assessmentResults: AssessmentResult[];
  resume: ResumeData | null;
  searchHistory: SearchHistoryRecord[];
  completedLearningIds: string[];
  roadmapProgress: Record<string, string[]>;
}

const STORAGE_KEYS = {
  users: 'career_compass_users_v1',
  session: 'career_compass_session_v1',
  profiles: 'career_compass_profiles_v1',
  catalog: 'career_compass_catalog_v1',
  workspaces: 'career_compass_workspaces_v1',
};

interface StoredDemoUser {
  id: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  createdAt: string;
}

async function hashPassword(password: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(`career_compass_salt_${password}`);
    const digest = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return btoa(password);
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

export function getDefaultCatalog(): CatalogState {
  return {
    streams: ACADEMIC_STREAMS,
    courses: INITIAL_COURSES,
    careers: INITIAL_CAREERS,
    companies: INITIAL_COMPANIES,
    jobs: INITIAL_JOBS,
    internships: INITIAL_INTERNSHIPS,
    assessments: INITIAL_ASSESSMENTS,
    learningResources: INITIAL_LEARNING_RESOURCES,
    roadmaps: INITIAL_ROADMAPS,
    interviewQuestions: INITIAL_INTERVIEW_QUESTIONS,
  };
}

export function getEmptyWorkspace(): StudentWorkspace {
  return {
    savedJobIds: [],
    savedInternships: [],
    assessmentResults: [],
    resume: null,
    searchHistory: [],
    completedLearningIds: [],
    roadmapProgress: {},
  };
}

async function ensureDemoSeeded(): Promise<void> {
  const users = readJson<StoredDemoUser[]>(STORAGE_KEYS.users, []);
  if (users.length > 0) return;

  const now = new Date().toISOString();
  const seededUsers: StoredDemoUser[] = [
    {
      id: 'demo-student-1',
      email: 'student@careercompass.demo',
      passwordHash: await hashPassword('Student@123'),
      role: 'student',
      createdAt: now,
    },
    {
      id: 'demo-admin-1',
      email: 'admin@careercompass.demo',
      passwordHash: await hashPassword('Admin@123'),
      role: 'admin',
      createdAt: now,
    },
  ];
  writeJson(STORAGE_KEYS.users, seededUsers);

  const seededProfiles: StudentProfile[] = [
    {
      id: 'profile-student-1',
      userId: 'demo-student-1',
      role: 'student',
      fullName: 'Aarav Sharma',
      email: 'student@careercompass.demo',
      academicQualification: 'Bachelor’s Degree (Undergraduate)',
      academicStream: 'cs-it',
      course: 'B.Sc Computer Science',
      specialization: 'Data Science & Analytics',
      currentYear: '3rd Year',
      graduationYear: '2027',
      skills: ['Python', 'SQL', 'Excel', 'Statistics', 'Tableau'],
      interests: ['Data Analytics', 'Product Insights', 'Business Intelligence'],
      preferredLocation: 'Bengaluru',
      careerGoals: 'Data Analyst',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'profile-admin-1',
      userId: 'demo-admin-1',
      role: 'admin',
      fullName: 'Platform Administrator',
      email: 'admin@careercompass.demo',
      academicQualification: 'Master’s / Management',
      academicStream: 'cs-it',
      course: 'Software Engineering',
      specialization: 'Career Tech Operations',
      currentYear: 'Graduate',
      graduationYear: '2024',
      skills: ['Career Guidance', 'Curriculum Design', 'Platform Analytics'],
      interests: ['Student Success', 'Workforce Trends'],
      preferredLocation: 'Remote',
      careerGoals: 'Career Platform Director',
      createdAt: now,
      updatedAt: now,
    },
  ];
  writeJson(STORAGE_KEYS.profiles, seededProfiles);

  const workspaces: Record<string, StudentWorkspace> = {
    'demo-student-1': {
      savedJobIds: ['job-sample-data-1'],
      savedInternships: [
        {
          internshipId: 'intern-sample-cs-1',
          status: 'Saved',
          updatedAt: now,
        },
      ],
      assessmentResults: [],
      resume: null,
      searchHistory: [
        {
          id: 'hist-seed-1',
          userId: 'demo-student-1',
          keywords: 'Data Analyst',
          category: 'Careers',
          actionType: 'search',
          selectedCourse: 'B.Sc Computer Science',
          targetTitle: 'Data Analyst',
          targetRoute: 'careers',
          createdAt: now,
        },
      ],
      completedLearningIds: [],
      roadmapProgress: {
        'road-cs-data-analyst': ['step-da-1', 'step-da-2'],
      },
    },
  };
  writeJson(STORAGE_KEYS.workspaces, workspaces);
}

function getDemoCatalog(): CatalogState {
  const defaults = getDefaultCatalog();
  const saved = readJson<Partial<CatalogState> | null>(STORAGE_KEYS.catalog, null);
  if (!saved) {
    writeJson(STORAGE_KEYS.catalog, defaults);
    return defaults;
  }
  return {
    streams: saved.streams?.length ? saved.streams : defaults.streams,
    courses: saved.courses?.length ? saved.courses : defaults.courses,
    careers: saved.careers?.length ? saved.careers : defaults.careers,
    companies: saved.companies?.length ? saved.companies : defaults.companies,
    jobs: saved.jobs?.length ? saved.jobs : defaults.jobs,
    internships: saved.internships?.length ? saved.internships : defaults.internships,
    assessments: saved.assessments?.length ? saved.assessments : defaults.assessments,
    learningResources: saved.learningResources?.length ? saved.learningResources : defaults.learningResources,
    roadmaps: saved.roadmaps?.length ? saved.roadmaps : defaults.roadmaps,
    interviewQuestions: saved.interviewQuestions?.length ? saved.interviewQuestions : defaults.interviewQuestions,
  };
}

function saveDemoCatalog(catalog: CatalogState): void {
  writeJson(STORAGE_KEYS.catalog, catalog);
}

function mapSupabaseProfile(row: Record<string, unknown>, role: UserRole): StudentProfile {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    role,
    fullName: String(row.full_name || ''),
    email: String(row.email || ''),
    academicQualification: String(row.academic_qualification || ''),
    academicStream: String(row.academic_stream || 'cs-it'),
    course: String(row.course || ''),
    specialization: String(row.specialization || ''),
    currentYear: String(row.current_year || ''),
    graduationYear: String(row.graduation_year || ''),
    skills: Array.isArray(row.skills) ? (row.skills as string[]) : [],
    interests: Array.isArray(row.interests) ? (row.interests as string[]) : [],
    preferredLocation: String(row.preferred_location || ''),
    careerGoals: String(row.career_goals || ''),
    createdAt: String(row.created_at || new Date().toISOString()),
    updatedAt: String(row.updated_at || new Date().toISOString()),
  };
}

export const dbService = {
  getMode(): 'supabase' | 'demo' {
    return isSupabaseConfigured && supabase ? 'supabase' : 'demo';
  },

  async restoreSession(): Promise<StudentProfile | null> {
    if (this.getMode() === 'supabase' && supabase) {
      const { data } = await supabase.auth.getSession();
      const authUser = data.session?.user;
      if (!authUser) return null;

      const [{ data: userRow }, { data: profileRow }] = await Promise.all([
        supabase.from('users').select('role').eq('id', authUser.id).maybeSingle(),
        supabase.from('student_profiles').select('*').eq('user_id', authUser.id).maybeSingle(),
      ]);

      if (!profileRow) return null;
      const role = (userRow?.role as UserRole) || 'student';
      return mapSupabaseProfile(profileRow as Record<string, unknown>, role);
    }

    await ensureDemoSeeded();
    const sessionUserId = localStorage.getItem(STORAGE_KEYS.session);
    if (!sessionUserId) return null;
    const profiles = readJson<StudentProfile[]>(STORAGE_KEYS.profiles, []);
    return profiles.find((p) => p.userId === sessionUserId) || null;
  },

  async register(payload: RegistrationPayload): Promise<{ user?: StudentProfile; error?: string }> {
    const email = payload.email.trim().toLowerCase();
    if (!payload.fullName.trim()) return { error: 'Full name is required.' };
    if (!email.includes('@')) return { error: 'Please enter a valid email address.' };
    if (payload.password.length < 6) return { error: 'Password must be at least 6 characters.' };

    if (this.getMode() === 'supabase' && supabase) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password: payload.password,
        options: { data: { full_name: payload.fullName.trim() } },
      });
      if (error || !data.user) {
        return { error: error?.message || 'Unable to register account.' };
      }

      const uid = data.user.id;
      await supabase.from('users').upsert({ id: uid, email, role: 'student' });

      const profileInsert = {
        user_id: uid,
        full_name: payload.fullName.trim(),
        email,
        academic_qualification: payload.academicQualification,
        academic_stream: payload.academicStream,
        course: payload.course,
        specialization: payload.specialization.trim(),
        current_year: payload.currentYear,
        graduation_year: payload.graduationYear,
        skills: payload.skills,
        interests: payload.interests,
        preferred_location: payload.preferredLocation.trim(),
        career_goals: payload.careerGoals.trim(),
      };

      const { data: inserted, error: profErr } = await supabase
        .from('student_profiles')
        .upsert(profileInsert, { onConflict: 'user_id' })
        .select('*')
        .single();

      if (profErr || !inserted) {
        return { error: profErr?.message || 'Account created, but failed to save student profile.' };
      }

      return { user: mapSupabaseProfile(inserted as Record<string, unknown>, 'student') };
    }

    await ensureDemoSeeded();
    const users = readJson<StoredDemoUser[]>(STORAGE_KEYS.users, []);
    if (users.some((u) => u.email.toLowerCase() === email)) {
      return { error: 'An account with this email already exists. Please sign in.' };
    }

    const now = new Date().toISOString();
    const uid = `user-${crypto.randomUUID()}`;
    const newUser: StoredDemoUser = {
      id: uid,
      email,
      passwordHash: await hashPassword(payload.password),
      role: 'student',
      createdAt: now,
    };
    writeJson(STORAGE_KEYS.users, [...users, newUser]);

    const profile: StudentProfile = {
      id: `profile-${crypto.randomUUID()}`,
      userId: uid,
      role: 'student',
      fullName: payload.fullName.trim(),
      email,
      academicQualification: payload.academicQualification,
      academicStream: payload.academicStream,
      course: payload.course,
      specialization: payload.specialization.trim(),
      currentYear: payload.currentYear,
      graduationYear: payload.graduationYear,
      skills: payload.skills,
      interests: payload.interests,
      preferredLocation: payload.preferredLocation.trim(),
      careerGoals: payload.careerGoals.trim(),
      createdAt: now,
      updatedAt: now,
    };

    const profiles = readJson<StudentProfile[]>(STORAGE_KEYS.profiles, []);
    writeJson(STORAGE_KEYS.profiles, [...profiles, profile]);
    localStorage.setItem(STORAGE_KEYS.session, uid);
    return { user: profile };
  },

  async login(emailInput: string, password: string): Promise<{ user?: StudentProfile; error?: string }> {
    const email = emailInput.trim().toLowerCase();
    if (!email || !password) return { error: 'Please enter both email and password.' };

    if (this.getMode() === 'supabase' && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error || !data.user) {
        return { error: error?.message || 'Invalid email or password.' };
      }
      const uid = data.user.id;
      const [{ data: userRow }, { data: profileRow }] = await Promise.all([
        supabase.from('users').select('role').eq('id', uid).maybeSingle(),
        supabase.from('student_profiles').select('*').eq('user_id', uid).maybeSingle(),
      ]);

      const role = (userRow?.role as UserRole) || 'student';
      if (!profileRow) {
        const fallback = {
          user_id: uid,
          full_name: email.split('@')[0],
          email,
          academic_stream: 'cs-it',
          course: 'B.Sc Computer Science',
        };
        const { data: created } = await supabase
          .from('student_profiles')
          .upsert(fallback, { onConflict: 'user_id' })
          .select('*')
          .single();
        if (created) return { user: mapSupabaseProfile(created as Record<string, unknown>, role) };
        return { error: 'Profile could not be loaded.' };
      }

      return { user: mapSupabaseProfile(profileRow as Record<string, unknown>, role) };
    }

    await ensureDemoSeeded();
    const users = readJson<StoredDemoUser[]>(STORAGE_KEYS.users, []);
    const matched = users.find((u) => u.email.toLowerCase() === email);
    if (!matched) return { error: 'No account found for this email.' };

    const hash = await hashPassword(password);
    if (matched.passwordHash !== hash) {
      return { error: 'Incorrect password. Please try again.' };
    }

    const profiles = readJson<StudentProfile[]>(STORAGE_KEYS.profiles, []);
    const profile = profiles.find((p) => p.userId === matched.id);
    if (!profile) return { error: 'Profile record not found.' };

    localStorage.setItem(STORAGE_KEYS.session, matched.id);
    return { user: profile };
  },

  async logout(): Promise<void> {
    if (this.getMode() === 'supabase' && supabase) {
      await supabase.auth.signOut();
    } else {
      localStorage.removeItem(STORAGE_KEYS.session);
    }
  },

  async updateProfile(profile: StudentProfile): Promise<StudentProfile> {
    const updated: StudentProfile = { ...profile, updatedAt: new Date().toISOString() };

    if (this.getMode() === 'supabase' && supabase) {
      await supabase
        .from('student_profiles')
        .update({
          full_name: updated.fullName,
          academic_qualification: updated.academicQualification,
          academic_stream: updated.academicStream,
          course: updated.course,
          specialization: updated.specialization,
          current_year: updated.currentYear,
          graduation_year: updated.graduationYear,
          skills: updated.skills,
          interests: updated.interests,
          preferred_location: updated.preferredLocation,
          career_goals: updated.careerGoals,
          updated_at: updated.updatedAt,
        })
        .eq('user_id', updated.userId);
      return updated;
    }

    const profiles = readJson<StudentProfile[]>(STORAGE_KEYS.profiles, []);
    writeJson(
      STORAGE_KEYS.profiles,
      profiles.map((p) => (p.userId === updated.userId ? updated : p))
    );
    return updated;
  },

  async loadCatalog(): Promise<CatalogState> {
    const defaults = getDefaultCatalog();
    if (this.getMode() === 'supabase' && supabase) {
      try {
        const [
          streamsRes,
          coursesRes,
          careersRes,
          companiesRes,
          jobsRes,
          internshipsRes,
          assessmentsRes,
          learningRes,
          roadmapsRes,
        ] = await Promise.all([
          supabase.from('academic_streams').select('*'),
          supabase.from('courses').select('*'),
          supabase.from('careers').select('*'),
          supabase.from('companies').select('*'),
          supabase.from('jobs').select('*'),
          supabase.from('internships').select('*'),
          supabase.from('skill_assessments').select('*'),
          supabase.from('learning_resources').select('*'),
          supabase.from('career_roadmaps').select('*'),
        ]);

        return {
          streams: streamsRes.data?.length
            ? (streamsRes.data as AcademicStream[])
            : defaults.streams,
          courses: coursesRes.data?.length
            ? coursesRes.data.map((r) => ({
                id: r.id,
                streamId: r.stream_id,
                streamName: r.stream_name,
                name: r.name,
                degreeLevel: r.degree_level,
                duration: r.duration,
                overview: r.overview,
                topSkills: r.top_skills || [],
              }))
            : defaults.courses,
          careers: careersRes.data?.length
            ? careersRes.data.map((r) => ({
                id: r.id,
                title: r.title,
                streamId: r.stream_id,
                streamName: r.stream_name,
                courses: r.courses || [],
                industry: r.industry,
                description: r.description,
                responsibilities: r.responsibilities || [],
                qualifications: r.qualifications || [],
                technicalSkills: r.technical_skills || [],
                softSkills: r.soft_skills || [],
                salaryRange: r.salary_range,
                entrySalary: r.entry_salary,
                experiencedSalary: r.experienced_salary,
                minSalaryLpa: Number(r.min_salary_lpa || 0),
                maxSalaryLpa: Number(r.max_salary_lpa || 0),
                futureScope: r.future_scope,
                industryDemand: r.industry_demand,
                careerGrowth: r.career_growth,
                workplaceEnvironment: r.workplace_environment,
                advantages: r.advantages || [],
                challenges: r.challenges || [],
                bestCompanies: r.best_companies || [],
                recommendedCertifications: r.recommended_certifications || [],
                locations: r.locations || [],
                verificationStatus: r.verification_status || 'verified',
              }))
            : defaults.careers,
          companies: companiesRes.data?.length
            ? companiesRes.data.map((r) => ({
                id: r.id,
                name: r.name,
                logoText: r.logo_text,
                logoColor: r.logo_color,
                industry: r.industry,
                streams: r.streams || [],
                description: r.description,
                website: r.website,
                locations: r.locations || [],
                workplaceEnvironment: r.workplace_environment,
                availableRoles: r.available_roles || [],
                requiredQualifications: r.required_qualifications || [],
                requiredSkills: r.required_skills || [],
                internshipPrograms: r.internship_programs || [],
                applicationUrl: r.application_url,
                verificationStatus: r.verification_status || 'verified',
              }))
            : defaults.companies,
          jobs: jobsRes.data?.length
            ? jobsRes.data.map((r) => ({
                id: r.id,
                title: r.title,
                companyId: r.company_id,
                companyName: r.company_name,
                streamId: r.stream_id,
                courses: r.courses || [],
                description: r.description,
                qualifications: r.qualifications || [],
                requiredSkills: r.required_skills || [],
                salaryRange: r.salary_range,
                location: r.location,
                workMode: r.work_mode,
                experience: r.experience,
                applicationUrl: r.application_url,
                postedLabel: r.posted_label,
                verificationStatus: r.verification_status || 'sample',
                sampleNotice: r.sample_notice || undefined,
              }))
            : defaults.jobs,
          internships: internshipsRes.data?.length
            ? internshipsRes.data.map((r) => ({
                id: r.id,
                title: r.title,
                companyName: r.company_name,
                streamId: r.stream_id,
                eligibleCourses: r.eligible_courses || [],
                requiredSkills: r.required_skills || [],
                compensation: r.compensation,
                stipendLabel: r.stipend_label,
                location: r.location,
                duration: r.duration,
                deadline: r.deadline,
                applicationUrl: r.application_url,
                description: r.description,
                verificationStatus: r.verification_status || 'sample',
                sampleNotice: r.sample_notice || undefined,
              }))
            : defaults.internships,
          assessments: assessmentsRes.data?.length
            ? assessmentsRes.data.map((r) => ({
                id: r.id,
                streamId: r.stream_id,
                streamName: r.stream_name,
                title: r.title,
                description: r.description,
                durationMinutes: Number(r.duration_minutes || 12),
                questions: r.questions || [],
              }))
            : defaults.assessments,
          learningResources: learningRes.data?.length
            ? learningRes.data.map((r) => ({
                id: r.id,
                title: r.title,
                provider: r.provider,
                platform: r.platform,
                type: r.type,
                streamIds: r.stream_ids || [],
                duration: r.duration,
                difficulty: r.difficulty,
                cost: r.cost,
                isFree: Boolean(r.is_free),
                skillsCovered: r.skills_covered || [],
                url: r.url,
                description: r.description,
              }))
            : defaults.learningResources,
          roadmaps: roadmapsRes.data?.length
            ? roadmapsRes.data.map((r) => ({
                id: r.id,
                streamId: r.stream_id,
                courseName: r.course_name,
                careerGoal: r.career_goal,
                summary: r.summary,
                steps: r.steps || [],
              }))
            : defaults.roadmaps,
          interviewQuestions: defaults.interviewQuestions,
        };
      } catch {
        return defaults;
      }
    }
    return getDemoCatalog();
  },

  async loadWorkspace(userId: string): Promise<StudentWorkspace> {
    if (this.getMode() === 'supabase' && supabase) {
      const [jobsRes, internRes, assessRes, resumeRes, histRes, learnRes, roadRes] = await Promise.all([
        supabase.from('saved_jobs').select('job_id').eq('user_id', userId),
        supabase.from('saved_internships').select('internship_id, status, updated_at').eq('user_id', userId),
        supabase
          .from('assessment_results')
          .select('*')
          .eq('user_id', userId)
          .order('completed_at', { ascending: false }),
        supabase.from('resumes').select('payload').eq('user_id', userId).maybeSingle(),
        supabase
          .from('search_history')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false })
          .limit(100),
        supabase.from('learning_progress').select('resource_id').eq('user_id', userId),
        supabase.from('roadmap_progress').select('roadmap_id, completed_step_ids').eq('user_id', userId),
      ]);

      const roadmapProgress: Record<string, string[]> = {};
      (roadRes.data || []).forEach((r) => {
        roadmapProgress[String(r.roadmap_id)] = (r.completed_step_ids as string[]) || [];
      });

      return {
        savedJobIds: (jobsRes.data || []).map((r) => String(r.job_id)),
        savedInternships: (internRes.data || []).map((r) => ({
          internshipId: String(r.internship_id),
          status: r.status as InternshipAppStatus,
          updatedAt: String(r.updated_at),
        })),
        assessmentResults: (assessRes.data || []).map((r) => ({
          id: String(r.id),
          userId: String(r.user_id),
          assessmentId: String(r.assessment_id),
          streamId: String(r.stream_id),
          streamName: String(r.stream_name),
          overallScore: Number(r.overall_score),
          totalQuestions: Number(r.total_questions),
          percentage: Number(r.percentage),
          dimensionScores: r.dimension_scores || [],
          strengths: r.strengths || [],
          weaknesses: r.weaknesses || [],
          suggestions: r.suggestions || [],
          recommendedCareers: r.recommended_careers || [],
          recommendedLearning: r.recommended_learning || [],
          completedAt: String(r.completed_at),
        })),
        resume: (resumeRes.data?.payload as ResumeData) || null,
        searchHistory: (histRes.data || []).map((r) => ({
          id: String(r.id),
          userId: String(r.user_id),
          keywords: String(r.keywords),
          category: r.category,
          actionType: r.action_type,
          selectedCourse: r.selected_course || undefined,
          targetId: r.target_id || undefined,
          targetTitle: r.target_title || undefined,
          targetRoute: r.target_route,
          createdAt: String(r.created_at),
        })),
        completedLearningIds: (learnRes.data || []).map((r) => String(r.resource_id)),
        roadmapProgress,
      };
    }

    const all = readJson<Record<string, StudentWorkspace>>(STORAGE_KEYS.workspaces, {});
    return all[userId] || getEmptyWorkspace();
  },

  saveDemoWorkspace(userId: string, ws: StudentWorkspace): void {
    const all = readJson<Record<string, StudentWorkspace>>(STORAGE_KEYS.workspaces, {});
    all[userId] = ws;
    writeJson(STORAGE_KEYS.workspaces, all);
  },

  async setJobSaved(userId: string, jobId: string, save: boolean): Promise<void> {
    if (this.getMode() === 'supabase' && supabase) {
      if (save) {
        await supabase.from('saved_jobs').upsert({ user_id: userId, job_id: jobId }, { onConflict: 'user_id,job_id' });
      } else {
        await supabase.from('saved_jobs').delete().eq('user_id', userId).eq('job_id', jobId);
      }
    }
  },

  async setInternshipSaved(
    userId: string,
    internshipId: string,
    status: InternshipAppStatus | null
  ): Promise<void> {
    if (this.getMode() === 'supabase' && supabase) {
      if (status) {
        await supabase.from('saved_internships').upsert(
          {
            user_id: userId,
            internship_id: internshipId,
            status,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id,internship_id' }
        );
      } else {
        await supabase.from('saved_internships').delete().eq('user_id', userId).eq('internship_id', internshipId);
      }
    }
  },

  async saveAssessmentResult(result: AssessmentResult): Promise<void> {
    if (this.getMode() === 'supabase' && supabase) {
      await supabase.from('assessment_results').insert({
        id: result.id,
        user_id: result.userId,
        assessment_id: result.assessmentId,
        stream_id: result.streamId,
        stream_name: result.streamName,
        overall_score: result.overallScore,
        total_questions: result.totalQuestions,
        percentage: result.percentage,
        dimension_scores: result.dimensionScores,
        strengths: result.strengths,
        weaknesses: result.weaknesses,
        suggestions: result.suggestions,
        recommended_careers: result.recommendedCareers,
        recommended_learning: result.recommendedLearning,
        completed_at: result.completedAt,
      });
    }
  },

  async saveResume(resume: ResumeData): Promise<void> {
    if (this.getMode() === 'supabase' && supabase) {
      await supabase.from('resumes').upsert(
        {
          user_id: resume.userId,
          template: resume.template,
          payload: resume,
          updated_at: resume.updatedAt,
        },
        { onConflict: 'user_id' }
      );
    }
  },

  async recordSearchHistory(item: SearchHistoryRecord): Promise<void> {
    if (this.getMode() === 'supabase' && supabase) {
      await supabase.from('search_history').insert({
        id: item.id,
        user_id: item.userId,
        keywords: item.keywords,
        category: item.category,
        action_type: item.actionType,
        selected_course: item.selectedCourse || null,
        target_id: item.targetId || null,
        target_title: item.targetTitle || null,
        target_route: item.targetRoute,
        created_at: item.createdAt,
      });
    }
  },

  async deleteSearchRecord(userId: string, id: string): Promise<void> {
    if (this.getMode() === 'supabase' && supabase) {
      await supabase.from('search_history').delete().eq('user_id', userId).eq('id', id);
    }
  },

  async clearSearchHistory(userId: string): Promise<void> {
    if (this.getMode() === 'supabase' && supabase) {
      await supabase.from('search_history').delete().eq('user_id', userId);
    }
  },

  async setLearningCompleted(userId: string, resourceId: string, completed: boolean): Promise<void> {
    if (this.getMode() === 'supabase' && supabase) {
      if (completed) {
        await supabase
          .from('learning_progress')
          .upsert({ user_id: userId, resource_id: resourceId }, { onConflict: 'user_id,resource_id' });
      } else {
        await supabase.from('learning_progress').delete().eq('user_id', userId).eq('resource_id', resourceId);
      }
    }
  },

  async saveRoadmapProgress(userId: string, roadmapId: string, completedStepIds: string[]): Promise<void> {
    if (this.getMode() === 'supabase' && supabase) {
      await supabase.from('roadmap_progress').upsert(
        {
          user_id: userId,
          roadmap_id: roadmapId,
          completed_step_ids: completedStepIds,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,roadmap_id' }
      );
    }
  },

  // Admin Operations
  async listStudents(): Promise<StudentProfile[]> {
    if (this.getMode() === 'supabase' && supabase) {
      const [{ data: usersData }, { data: profilesData }] = await Promise.all([
        supabase.from('users').select('id, role'),
        supabase.from('student_profiles').select('*').order('created_at', { ascending: false }),
      ]);
      const roleMap = new Map<string, UserRole>();
      (usersData || []).forEach((u) => roleMap.set(String(u.id), u.role as UserRole));
      return (profilesData || []).map((row) =>
        mapSupabaseProfile(row as Record<string, unknown>, roleMap.get(String(row.user_id)) || 'student')
      );
    }

    await ensureDemoSeeded();
    return readJson<StudentProfile[]>(STORAGE_KEYS.profiles, []);
  },

  async upsertStream(stream: AcademicStream, catalog: CatalogState): Promise<CatalogState> {
    const exists = catalog.streams.some((s) => s.id === stream.id);
    const next: CatalogState = {
      ...catalog,
      streams: exists
        ? catalog.streams.map((s) => (s.id === stream.id ? stream : s))
        : [...catalog.streams, stream],
    };
    if (this.getMode() === 'supabase' && supabase) {
      await supabase.from('academic_streams').upsert(stream);
    } else {
      saveDemoCatalog(next);
    }
    return next;
  },

  async upsertCourse(course: Course, catalog: CatalogState): Promise<CatalogState> {
    const exists = catalog.courses.some((c) => c.id === course.id);
    const next: CatalogState = {
      ...catalog,
      courses: exists
        ? catalog.courses.map((c) => (c.id === course.id ? course : c))
        : [...catalog.courses, course],
    };
    if (this.getMode() === 'supabase' && supabase) {
      await supabase.from('courses').upsert({
        id: course.id,
        stream_id: course.streamId,
        stream_name: course.streamName,
        name: course.name,
        degree_level: course.degreeLevel,
        duration: course.duration,
        overview: course.overview,
        top_skills: course.topSkills,
      });
    } else {
      saveDemoCatalog(next);
    }
    return next;
  },

  async upsertCareer(career: Career, catalog: CatalogState): Promise<CatalogState> {
    const exists = catalog.careers.some((c) => c.id === career.id);
    const next: CatalogState = {
      ...catalog,
      careers: exists
        ? catalog.careers.map((c) => (c.id === career.id ? career : c))
        : [career, ...catalog.careers],
    };
    if (this.getMode() === 'supabase' && supabase) {
      await supabase.from('careers').upsert({
        id: career.id,
        title: career.title,
        stream_id: career.streamId,
        stream_name: career.streamName,
        courses: career.courses,
        industry: career.industry,
        description: career.description,
        responsibilities: career.responsibilities,
        qualifications: career.qualifications,
        technical_skills: career.technicalSkills,
        soft_skills: career.softSkills,
        salary_range: career.salaryRange,
        entry_salary: career.entrySalary,
        experienced_salary: career.experiencedSalary,
        min_salary_lpa: career.minSalaryLpa,
        max_salary_lpa: career.maxSalaryLpa,
        future_scope: career.futureScope,
        industry_demand: career.industryDemand,
        career_growth: career.careerGrowth,
        workplace_environment: career.workplaceEnvironment,
        advantages: career.advantages,
        challenges: career.challenges,
        best_companies: career.bestCompanies,
        recommended_certifications: career.recommendedCertifications,
        locations: career.locations,
        verification_status: career.verificationStatus,
      });
    } else {
      saveDemoCatalog(next);
    }
    return next;
  },

  async upsertCompany(company: Company, catalog: CatalogState): Promise<CatalogState> {
    const exists = catalog.companies.some((c) => c.id === company.id);
    const next: CatalogState = {
      ...catalog,
      companies: exists
        ? catalog.companies.map((c) => (c.id === company.id ? company : c))
        : [company, ...catalog.companies],
    };
    if (this.getMode() === 'supabase' && supabase) {
      await supabase.from('companies').upsert({
        id: company.id,
        name: company.name,
        logo_text: company.logoText,
        logo_color: company.logoColor,
        industry: company.industry,
        streams: company.streams,
        description: company.description,
        website: company.website,
        locations: company.locations,
        workplace_environment: company.workplaceEnvironment,
        available_roles: company.availableRoles,
        required_qualifications: company.requiredQualifications,
        required_skills: company.requiredSkills,
        internship_programs: company.internshipPrograms,
        application_url: company.applicationUrl,
        verification_status: company.verificationStatus,
      });
    } else {
      saveDemoCatalog(next);
    }
    return next;
  },

  async upsertJob(job: JobOpportunity, catalog: CatalogState): Promise<CatalogState> {
    const exists = catalog.jobs.some((j) => j.id === job.id);
    const next: CatalogState = {
      ...catalog,
      jobs: exists ? catalog.jobs.map((j) => (j.id === job.id ? job : j)) : [job, ...catalog.jobs],
    };
    if (this.getMode() === 'supabase' && supabase) {
      await supabase.from('jobs').upsert({
        id: job.id,
        title: job.title,
        company_id: job.companyId,
        company_name: job.companyName,
        stream_id: job.streamId,
        courses: job.courses,
        description: job.description,
        qualifications: job.qualifications,
        required_skills: job.requiredSkills,
        salary_range: job.salaryRange,
        location: job.location,
        work_mode: job.workMode,
        experience: job.experience,
        application_url: job.applicationUrl,
        posted_label: job.postedLabel,
        verification_status: job.verificationStatus,
        sample_notice: job.sampleNotice || null,
      });
    } else {
      saveDemoCatalog(next);
    }
    return next;
  },

  async upsertInternship(internship: InternshipOpportunity, catalog: CatalogState): Promise<CatalogState> {
    const exists = catalog.internships.some((i) => i.id === internship.id);
    const next: CatalogState = {
      ...catalog,
      internships: exists
        ? catalog.internships.map((i) => (i.id === internship.id ? internship : i))
        : [internship, ...catalog.internships],
    };
    if (this.getMode() === 'supabase' && supabase) {
      await supabase.from('internships').upsert({
        id: internship.id,
        title: internship.title,
        company_name: internship.companyName,
        stream_id: internship.streamId,
        eligible_courses: internship.eligibleCourses,
        required_skills: internship.requiredSkills,
        compensation: internship.compensation,
        stipend_label: internship.stipendLabel,
        location: internship.location,
        duration: internship.duration,
        deadline: internship.deadline,
        application_url: internship.applicationUrl,
        description: internship.description,
        verification_status: internship.verificationStatus,
        sample_notice: internship.sampleNotice || null,
      });
    } else {
      saveDemoCatalog(next);
    }
    return next;
  },

  async addAssessmentQuestion(
    streamId: string,
    question: AssessmentQuestion,
    catalog: CatalogState
  ): Promise<CatalogState> {
    const nextAssessments = catalog.assessments.map((test) =>
      test.streamId === streamId ? { ...test, questions: [...test.questions, question] } : test
    );
    const next: CatalogState = { ...catalog, assessments: nextAssessments };
    const updatedTest = nextAssessments.find((t) => t.streamId === streamId);
    if (this.getMode() === 'supabase' && supabase && updatedTest) {
      await supabase
        .from('skill_assessments')
        .update({ questions: updatedTest.questions })
        .eq('id', updatedTest.id);
    } else {
      saveDemoCatalog(next);
    }
    return next;
  },

  async upsertLearningResource(resource: LearningResource, catalog: CatalogState): Promise<CatalogState> {
    const exists = catalog.learningResources.some((r) => r.id === resource.id);
    const next: CatalogState = {
      ...catalog,
      learningResources: exists
        ? catalog.learningResources.map((r) => (r.id === resource.id ? resource : r))
        : [resource, ...catalog.learningResources],
    };
    if (this.getMode() === 'supabase' && supabase) {
      await supabase.from('learning_resources').upsert({
        id: resource.id,
        title: resource.title,
        provider: resource.provider,
        platform: resource.platform,
        type: resource.type,
        stream_ids: resource.streamIds,
        duration: resource.duration,
        difficulty: resource.difficulty,
        cost: resource.cost,
        is_free: resource.isFree,
        skills_covered: resource.skillsCovered,
        url: resource.url,
        description: resource.description,
      });
    } else {
      saveDemoCatalog(next);
    }
    return next;
  },

  async deleteCatalogItem(
    kind: 'careers' | 'companies' | 'jobs' | 'internships' | 'learningResources',
    id: string,
    catalog: CatalogState
  ): Promise<CatalogState> {
    const next: CatalogState = {
      ...catalog,
      [kind]: (catalog[kind] as Array<{ id: string }>).filter((x) => x.id !== id),
    };
    const tableMap = {
      careers: 'careers',
      companies: 'companies',
      jobs: 'jobs',
      internships: 'internships',
      learningResources: 'learning_resources',
    };
    if (this.getMode() === 'supabase' && supabase) {
      await supabase.from(tableMap[kind]).delete().eq('id', id);
    } else {
      saveDemoCatalog(next);
    }
    return next;
  },

  async syncStarterCatalogToSupabase(catalog: CatalogState): Promise<{ ok: boolean; error?: string }> {
    if (this.getMode() !== 'supabase' || !supabase) {
      return { ok: false, error: 'Supabase is not configured.' };
    }
    try {
      await supabase.from('academic_streams').upsert(catalog.streams);
      await supabase.from('courses').upsert(
        catalog.courses.map((c) => ({
          id: c.id,
          stream_id: c.streamId,
          stream_name: c.streamName,
          name: c.name,
          degree_level: c.degreeLevel,
          duration: c.duration,
          overview: c.overview,
          top_skills: c.topSkills,
        }))
      );
      await supabase.from('careers').upsert(
        catalog.careers.map((c) => ({
          id: c.id,
          title: c.title,
          stream_id: c.streamId,
          stream_name: c.streamName,
          courses: c.courses,
          industry: c.industry,
          description: c.description,
          responsibilities: c.responsibilities,
          qualifications: c.qualifications,
          technical_skills: c.technicalSkills,
          soft_skills: c.softSkills,
          salary_range: c.salaryRange,
          entry_salary: c.entrySalary,
          experienced_salary: c.experiencedSalary,
          min_salary_lpa: c.minSalaryLpa,
          max_salary_lpa: c.maxSalaryLpa,
          future_scope: c.futureScope,
          industry_demand: c.industryDemand,
          career_growth: c.careerGrowth,
          workplace_environment: c.workplaceEnvironment,
          advantages: c.advantages,
          challenges: c.challenges,
          best_companies: c.bestCompanies,
          recommended_certifications: c.recommendedCertifications,
          locations: c.locations,
          verification_status: c.verificationStatus,
        }))
      );
      await supabase.from('companies').upsert(
        catalog.companies.map((c) => ({
          id: c.id,
          name: c.name,
          logo_text: c.logoText,
          logo_color: c.logoColor,
          industry: c.industry,
          streams: c.streams,
          description: c.description,
          website: c.website,
          locations: c.locations,
          workplace_environment: c.workplaceEnvironment,
          available_roles: c.availableRoles,
          required_qualifications: c.requiredQualifications,
          required_skills: c.requiredSkills,
          internship_programs: c.internshipPrograms,
          application_url: c.applicationUrl,
          verification_status: c.verificationStatus,
        }))
      );
      await supabase.from('jobs').upsert(
        catalog.jobs.map((j) => ({
          id: j.id,
          title: j.title,
          company_id: j.companyId,
          company_name: j.companyName,
          stream_id: j.streamId,
          courses: j.courses,
          description: j.description,
          qualifications: j.qualifications,
          required_skills: j.requiredSkills,
          salary_range: j.salaryRange,
          location: j.location,
          work_mode: j.workMode,
          experience: j.experience,
          application_url: j.applicationUrl,
          posted_label: j.postedLabel,
          verification_status: j.verificationStatus,
          sample_notice: j.sampleNotice || null,
        }))
      );
      await supabase.from('internships').upsert(
        catalog.internships.map((i) => ({
          id: i.id,
          title: i.title,
          company_name: i.companyName,
          stream_id: i.streamId,
          eligible_courses: i.eligibleCourses,
          required_skills: i.requiredSkills,
          compensation: i.compensation,
          stipend_label: i.stipendLabel,
          location: i.location,
          duration: i.duration,
          deadline: i.deadline,
          application_url: i.applicationUrl,
          description: i.description,
          verification_status: i.verificationStatus,
          sample_notice: i.sampleNotice || null,
        }))
      );
      await supabase.from('skill_assessments').upsert(
        catalog.assessments.map((a) => ({
          id: a.id,
          stream_id: a.streamId,
          stream_name: a.streamName,
          title: a.title,
          description: a.description,
          duration_minutes: a.durationMinutes,
          questions: a.questions,
        }))
      );
      await supabase.from('learning_resources').upsert(
        catalog.learningResources.map((r) => ({
          id: r.id,
          title: r.title,
          provider: r.provider,
          platform: r.platform,
          type: r.type,
          stream_ids: r.streamIds,
          duration: r.duration,
          difficulty: r.difficulty,
          cost: r.cost,
          is_free: r.isFree,
          skills_covered: r.skillsCovered,
          url: r.url,
          description: r.description,
        }))
      );
      await supabase.from('career_roadmaps').upsert(
        catalog.roadmaps.map((r) => ({
          id: r.id,
          stream_id: r.streamId,
          course_name: r.courseName,
          career_goal: r.careerGoal,
          summary: r.summary,
          steps: r.steps,
        }))
      );
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'Sync failed' };
    }
  },
};
