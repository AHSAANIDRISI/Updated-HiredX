// Database Types for HiredX Platform
// Generated from database-schema.sql

export type UserType = 'student' | 'tpo' | 'recruiter' | 'admin'
export type JobType = 'full-time' | 'part-time' | 'internship' | 'contract'
export type ExperienceLevel = 'entry' | 'junior' | 'mid' | 'senior' | 'lead'
export type CompanySize = 'startup' | 'small' | 'medium' | 'large' | 'enterprise'
export type CollegeType = 'government' | 'private' | 'deemed'
export type ApplicationStatus = 'applied' | 'screening' | 'interview' | 'selected' | 'rejected' | 'withdrawn'
export type InterviewType = 'technical' | 'hr' | 'behavioral' | 'case-study'
export type DifficultyLevel = 'easy' | 'medium' | 'hard'
export type InterviewStatus = 'scheduled' | 'completed' | 'cancelled' | 'rescheduled'
export type NotificationType = 'application' | 'interview' | 'job' | 'system' | 'reminder'
export type PartnershipType = 'placement' | 'internship' | 'training' | 'research'
export type SkillCategory = 'technical' | 'soft' | 'language' | 'certification'

// Base User interface
export interface User {
  id: string
  email: string
  password_hash?: string
  user_type: UserType
  first_name: string
  last_name: string
  phone?: string
  profile_picture_url?: string
  is_verified: boolean
  is_active: boolean
  created_at: string
  updated_at: string
}

// Student interface
export interface Student {
  id: string
  user_id: string
  student_id?: string
  college_id?: string
  course?: string
  branch?: string
  year_of_study?: number
  graduation_year?: number
  cgpa?: number
  skills?: string[]
  linkedin_url?: string
  github_url?: string
  portfolio_url?: string
  bio?: string
  location?: string
  created_at: string
  updated_at: string
  // Relations
  user?: User
  college?: College
  resumes?: Resume[]
  applications?: Application[]
  mock_interviews?: MockInterview[]
}

// College interface
export interface College {
  id: string
  name: string
  code?: string
  address?: string
  city?: string
  state?: string
  country: string
  website_url?: string
  established_year?: number
  type?: CollegeType
  created_at: string
  updated_at: string
  // Relations
  students?: Student[]
  tpos?: TPO[]
  partnerships?: CollegeCompanyPartnership[]
}

// TPO (Training and Placement Officer) interface
export interface TPO {
  id: string
  user_id: string
  college_id?: string
  employee_id?: string
  department?: string
  designation?: string
  office_phone?: string
  created_at: string
  updated_at: string
  // Relations
  user?: User
  college?: College
}

// Company interface
export interface Company {
  id: string
  name: string
  description?: string
  industry?: string
  company_size?: CompanySize
  website_url?: string
  logo_url?: string
  headquarters?: string
  founded_year?: number
  created_at: string
  updated_at: string
  // Relations
  recruiters?: Recruiter[]
  jobs?: Job[]
  partnerships?: CollegeCompanyPartnership[]
}

// Recruiter interface
export interface Recruiter {
  id: string
  user_id: string
  company_id?: string
  employee_id?: string
  designation?: string
  department?: string
  office_phone?: string
  created_at: string
  updated_at: string
  // Relations
  user?: User
  company?: Company
  jobs?: Job[]
}

// Job interface
export interface Job {
  id: string
  company_id?: string
  recruiter_id?: string
  title: string
  description: string
  requirements?: string
  responsibilities?: string
  job_type?: JobType
  experience_level?: ExperienceLevel
  min_experience: number
  max_experience?: number
  salary_min?: number
  salary_max?: number
  currency: string
  location?: string
  remote_allowed: boolean
  skills_required?: string[]
  application_deadline?: string
  is_active: boolean
  created_at: string
  updated_at: string
  // Relations
  company?: Company
  recruiter?: Recruiter
  applications?: Application[]
  interview_schedules?: InterviewSchedule[]
}

// Resume interface
export interface Resume {
  id: string
  student_id: string
  title?: string
  file_url?: string
  file_name?: string
  file_size?: number
  parsed_content?: Record<string, any>
  ai_score?: number
  ai_feedback?: Record<string, any>
  is_primary: boolean
  version: number
  created_at: string
  updated_at: string
  // Relations
  student?: Student
  applications?: Application[]
}

// Application interface
export interface Application {
  id: string
  job_id?: string
  student_id?: string
  resume_id?: string
  cover_letter?: string
  status: ApplicationStatus
  applied_at: string
  updated_at: string
  // Relations
  job?: Job
  student?: Student
  resume?: Resume
  interview_schedules?: InterviewSchedule[]
}

// Mock Interview interface
export interface MockInterview {
  id: string
  student_id?: string
  interview_type?: InterviewType
  difficulty_level?: DifficultyLevel
  duration_minutes?: number
  questions?: Record<string, any>
  responses?: Record<string, any>
  ai_score?: number
  ai_feedback?: Record<string, any>
  completed_at?: string
  created_at: string
  // Relations
  student?: Student
}

// Interview Schedule interface
export interface InterviewSchedule {
  id: string
  application_id?: string
  interviewer_name?: string
  interviewer_email?: string
  interview_type?: string
  scheduled_at: string
  duration_minutes: number
  meeting_link?: string
  notes?: string
  status: InterviewStatus
  created_at: string
  updated_at: string
  // Relations
  application?: Application
}

// Notification interface
export interface Notification {
  id: string
  user_id?: string
  title: string
  message: string
  type?: NotificationType
  is_read: boolean
  action_url?: string
  created_at: string
  // Relations
  user?: User
}

// Analytics Event interface
export interface AnalyticsEvent {
  id: string
  user_id?: string
  event_type: string
  event_data?: Record<string, any>
  session_id?: string
  ip_address?: string
  user_agent?: string
  created_at: string
  // Relations
  user?: User
}

// College Company Partnership interface
export interface CollegeCompanyPartnership {
  id: string
  college_id?: string
  company_id?: string
  partnership_type?: PartnershipType
  start_date?: string
  end_date?: string
  is_active: boolean
  created_at: string
  // Relations
  college?: College
  company?: Company
}

// Skills Master interface
export interface SkillsMaster {
  id: string
  name: string
  category?: SkillCategory
  description?: string
  is_trending: boolean
  created_at: string
}

// Database helper types
export type Tables = {
  users: User
  students: Student
  colleges: College
  tpos: TPO
  companies: Company
  recruiters: Recruiter
  jobs: Job
  resumes: Resume
  applications: Application
  mock_interviews: MockInterview
  interview_schedules: InterviewSchedule
  notifications: Notification
  analytics_events: AnalyticsEvent
  college_company_partnerships: CollegeCompanyPartnership
  skills_master: SkillsMaster
}

// Supabase Database type
export type Database = {
  public: {
    Tables: Tables
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: {
      user_type: UserType
      job_type: JobType
      experience_level: ExperienceLevel
      company_size: CompanySize
      college_type: CollegeType
      application_status: ApplicationStatus
      interview_type: InterviewType
      difficulty_level: DifficultyLevel
      interview_status: InterviewStatus
      notification_type: NotificationType
      partnership_type: PartnershipType
      skill_category: SkillCategory
    }
  }
}

// Helper types for API responses
export type ApiResponse<T> = {
  data: T | null
  error: string | null
  success: boolean
}

export type PaginatedResponse<T> = {
  data: T[]
  total: number
  page: number
  limit: number
  hasMore: boolean
}

// Form types for creating/updating records
export type CreateUserInput = Omit<User, 'id' | 'created_at' | 'updated_at' | 'is_verified' | 'is_active'>
export type UpdateUserInput = Partial<Omit<User, 'id' | 'created_at' | 'updated_at'>>

export type CreateStudentInput = Omit<Student, 'id' | 'created_at' | 'updated_at'>
export type UpdateStudentInput = Partial<Omit<Student, 'id' | 'created_at' | 'updated_at'>>

export type CreateJobInput = Omit<Job, 'id' | 'created_at' | 'updated_at' | 'is_active'>
export type UpdateJobInput = Partial<Omit<Job, 'id' | 'created_at' | 'updated_at'>>

export type CreateApplicationInput = Omit<Application, 'id' | 'applied_at' | 'updated_at' | 'status'>
export type UpdateApplicationInput = Partial<Omit<Application, 'id' | 'applied_at' | 'updated_at'>>

export type CreateResumeInput = Omit<Resume, 'id' | 'created_at' | 'updated_at' | 'version' | 'is_primary'>
export type UpdateResumeInput = Partial<Omit<Resume, 'id' | 'created_at' | 'updated_at'>>