export type UserRole = 'student' | 'admin';

export type VerificationStatus = 'verified' | 'sample';

export type PageRoute =
  | 'landing'
  | 'auth'
  | 'dashboard'
  | 'careers'
  | 'companies'
  | 'jobs'
  | 'internships'
  | 'assessments'
  | 'resume'
  | 'interview'
  | 'learning'
  | 'roadmap'
  | 'history'
  | 'profile'
  | 'admin';

export interface AcademicStream {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  color: string;
}

export interface Course {
  id: string;
  streamId: string;
  streamName: string;
  name: string;
  degreeLevel: string;
  duration: string;
  overview: string;
  topSkills: string[];
}

export interface StudentProfile {
  id: string;
  userId: string;
  role: UserRole;
  fullName: string;
  email: string;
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
  createdAt: string;
  updatedAt: string;
}

export interface Career {
  id: string;
  title: string;
  streamId: string;
  streamName: string;
  courses: string[];
  industry: string;
  description: string;
  responsibilities: string[];
  qualifications: string[];
  technicalSkills: string[];
  softSkills: string[];
  salaryRange: string;
  entrySalary: string;
  experiencedSalary: string;
  minSalaryLpa: number;
  maxSalaryLpa: number;
  futureScope: string;
  industryDemand: 'Very High' | 'High' | 'Moderate' | 'Emerging';
  careerGrowth: string;
  workplaceEnvironment: string;
  advantages: string[];
  challenges: string[];
  bestCompanies: string[];
  recommendedCertifications: string[];
  locations: string[];
  verificationStatus: VerificationStatus;
}

export interface Company {
  id: string;
  name: string;
  logoText: string;
  logoColor: string;
  industry: string;
  streams: string[];
  description: string;
  website: string;
  locations: string[];
  workplaceEnvironment: string;
  availableRoles: string[];
  requiredQualifications: string[];
  requiredSkills: string[];
  internshipPrograms: string[];
  applicationUrl: string;
  verificationStatus: VerificationStatus;
}

export interface JobOpportunity {
  id: string;
  title: string;
  companyId: string;
  companyName: string;
  streamId: string;
  courses: string[];
  description: string;
  qualifications: string[];
  requiredSkills: string[];
  salaryRange: string;
  location: string;
  workMode: 'Onsite' | 'Hybrid' | 'Remote';
  experience: string;
  applicationUrl: string;
  postedLabel: string;
  verificationStatus: VerificationStatus;
  sampleNotice?: string;
}

export type InternshipAppStatus = 'Saved' | 'Applied' | 'Interviewing' | 'Offered';

export interface InternshipOpportunity {
  id: string;
  title: string;
  companyName: string;
  streamId: string;
  eligibleCourses: string[];
  requiredSkills: string[];
  compensation: 'Paid' | 'Unpaid';
  stipendLabel: string;
  location: string;
  duration: string;
  deadline: string;
  applicationUrl: string;
  description: string;
  verificationStatus: VerificationStatus;
  sampleNotice?: string;
}

export interface SavedInternshipRecord {
  internshipId: string;
  status: InternshipAppStatus;
  updatedAt: string;
}

export type SkillDimension =
  | 'Technical Knowledge'
  | 'Subject Knowledge'
  | 'Problem Solving'
  | 'Aptitude'
  | 'Logical Reasoning'
  | 'Communication'
  | 'Soft Skills';

export interface AssessmentQuestion {
  id: string;
  streamId: string;
  dimension: SkillDimension;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface SkillAssessmentTest {
  id: string;
  streamId: string;
  streamName: string;
  title: string;
  description: string;
  durationMinutes: number;
  questions: AssessmentQuestion[];
}

export interface DimensionScore {
  dimension: SkillDimension;
  score: number;
  total: number;
  percentage: number;
}

export interface AssessmentResult {
  id: string;
  userId: string;
  assessmentId: string;
  streamId: string;
  streamName: string;
  overallScore: number;
  totalQuestions: number;
  percentage: number;
  dimensionScores: DimensionScore[];
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  recommendedCareers: string[];
  recommendedLearning: string[];
  completedAt: string;
}

export type ResumeTemplate = 'executive-navy' | 'modern-violet' | 'minimal-cyan';

export interface ResumeEducation {
  degree: string;
  institution: string;
  year: string;
  gpa: string;
}

export interface ResumeProject {
  id: string;
  title: string;
  role: string;
  technologies: string;
  description: string;
}

export interface ResumeInternship {
  id: string;
  company: string;
  role: string;
  duration: string;
  highlights: string;
}

export interface ResumeData {
  id: string;
  userId: string;
  template: ResumeTemplate;
  fullName: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  portfolio: string;
  targetRole: string;
  careerObjective: string;
  education: ResumeEducation[];
  skills: string[];
  projects: ResumeProject[];
  internships: ResumeInternship[];
  certifications: string[];
  achievements: string[];
  updatedAt: string;
}

export interface InterviewQuestion {
  id: string;
  category: 'HR' | 'Technical' | 'Course-Specific' | 'Industry-Specific';
  streamId: string;
  question: string;
  sampleAnswer: string;
  tips: string[];
  keywords: string[];
}

export interface LearningResource {
  id: string;
  title: string;
  provider: string;
  platform: string;
  type: 'Free Course' | 'Paid Course' | 'Certification' | 'Skill Program';
  streamIds: string[];
  duration: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  cost: string;
  isFree: boolean;
  skillsCovered: string[];
  url: string;
  description: string;
}

export interface RoadmapStep {
  id: string;
  order: number;
  title: string;
  description: string;
  estimatedTime: string;
  resources: string[];
  milestoneType: 'Foundation' | 'Core Skill' | 'Project' | 'Career Prep' | 'Application';
}

export interface CareerRoadmap {
  id: string;
  streamId: string;
  courseName: string;
  careerGoal: string;
  summary: string;
  steps: RoadmapStep[];
}

export type ActivityCategory =
  | 'All'
  | 'Careers'
  | 'Companies'
  | 'Jobs'
  | 'Internships'
  | 'Learning'
  | 'Courses';

export type ActivityActionType =
  | 'search'
  | 'view_career'
  | 'view_company'
  | 'view_job'
  | 'view_internship'
  | 'save_job'
  | 'save_internship'
  | 'select_course';

export interface SearchHistoryRecord {
  id: string;
  userId: string;
  keywords: string;
  category: ActivityCategory;
  actionType: ActivityActionType;
  selectedCourse?: string;
  targetId?: string;
  targetTitle?: string;
  targetRoute: PageRoute;
  createdAt: string;
}
