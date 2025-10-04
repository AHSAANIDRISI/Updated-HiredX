// Database service functions for HiredX Platform
import { supabase } from './supabase'
import type {
  User,
  Student,
  Job,
  Application,
  Resume,
  Company,
  College,
  MockInterview,
  Notification,
  CreateUserInput,
  CreateStudentInput,
  CreateJobInput,
  CreateApplicationInput,
  CreateResumeInput,
  UpdateUserInput,
  UpdateStudentInput,
  UpdateJobInput,
  UpdateApplicationInput,
  UpdateResumeInput,
  ApiResponse,
  PaginatedResponse
} from '@/types/database'

// Generic database operations
export class DatabaseService {
  // User operations
  static async createUser(userData: CreateUserInput): Promise<ApiResponse<User>> {
    try {
      const { data, error } = await supabase
        .from('users')
        .insert(userData)
        .select()
        .single()
      
      return {
        data,
        error: error?.message || null,
        success: !error
      }
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Unknown error',
        success: false
      }
    }
  }

  static async getUserById(id: string): Promise<ApiResponse<User>> {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', id)
        .single()
      
      return {
        data,
        error: error?.message || null,
        success: !error
      }
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Unknown error',
        success: false
      }
    }
  }

  static async getUserByEmail(email: string): Promise<ApiResponse<User>> {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('email', email)
        .single()
      
      return {
        data,
        error: error?.message || null,
        success: !error
      }
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Unknown error',
        success: false
      }
    }
  }

  static async updateUser(id: string, updates: UpdateUserInput): Promise<ApiResponse<User>> {
    try {
      const { data, error } = await supabase
        .from('users')
        .update(updates)
        .eq('id', id)
        .select()
        .single()
      
      return {
        data,
        error: error?.message || null,
        success: !error
      }
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Unknown error',
        success: false
      }
    }
  }

  // Student operations
  static async createStudent(studentData: CreateStudentInput): Promise<ApiResponse<Student>> {
    try {
      const { data, error } = await supabase
        .from('students')
        .insert(studentData)
        .select(`
          *,
          user:users(*),
          college:colleges(*)
        `)
        .single()
      
      return {
        data,
        error: error?.message || null,
        success: !error
      }
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Unknown error',
        success: false
      }
    }
  }

  static async getStudentByUserId(userId: string): Promise<ApiResponse<Student>> {
    try {
      const { data, error } = await supabase
        .from('students')
        .select(`
          *,
          user:users(*),
          college:colleges(*)
        `)
        .eq('user_id', userId)
        .single()
      
      return {
        data,
        error: error?.message || null,
        success: !error
      }
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Unknown error',
        success: false
      }
    }
  }

  static async updateStudent(id: string, updates: UpdateStudentInput): Promise<ApiResponse<Student>> {
    try {
      const { data, error } = await supabase
        .from('students')
        .update(updates)
        .eq('id', id)
        .select(`
          *,
          user:users(*),
          college:colleges(*)
        `)
        .single()
      
      return {
        data,
        error: error?.message || null,
        success: !error
      }
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Unknown error',
        success: false
      }
    }
  }

  // Job operations
  static async createJob(jobData: CreateJobInput): Promise<ApiResponse<Job>> {
    try {
      const { data, error } = await supabase
        .from('jobs')
        .insert({ ...jobData, is_active: true })
        .select(`
          *,
          company:companies(*),
          recruiter:recruiters(*, user:users(*))
        `)
        .single()
      
      return {
        data,
        error: error?.message || null,
        success: !error
      }
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Unknown error',
        success: false
      }
    }
  }

  static async getJobs(page = 1, limit = 10, filters?: {
    company_id?: string
    job_type?: string
    experience_level?: string
    location?: string
    skills?: string[]
  }): Promise<PaginatedResponse<Job>> {
    try {
      let query = supabase
        .from('jobs')
        .select(`
          *,
          company:companies(*),
          recruiter:recruiters(*, user:users(*))
        `, { count: 'exact' })
        .eq('is_active', true)
        .order('created_at', { ascending: false })

      // Apply filters
      if (filters?.company_id) {
        query = query.eq('company_id', filters.company_id)
      }
      if (filters?.job_type) {
        query = query.eq('job_type', filters.job_type)
      }
      if (filters?.experience_level) {
        query = query.eq('experience_level', filters.experience_level)
      }
      if (filters?.location) {
        query = query.ilike('location', `%${filters.location}%`)
      }
      if (filters?.skills && filters.skills.length > 0) {
        query = query.overlaps('skills_required', filters.skills)
      }

      // Apply pagination
      const from = (page - 1) * limit
      const to = from + limit - 1
      query = query.range(from, to)

      const { data, error, count } = await query
      
      return {
        data: data || [],
        total: count || 0,
        page,
        limit,
        hasMore: (count || 0) > page * limit
      }
    } catch (err) {
      return {
        data: [],
        total: 0,
        page,
        limit,
        hasMore: false
      }
    }
  }

  static async getJobById(id: string): Promise<ApiResponse<Job>> {
    try {
      const { data, error } = await supabase
        .from('jobs')
        .select(`
          *,
          company:companies(*),
          recruiter:recruiters(*, user:users(*))
        `)
        .eq('id', id)
        .single()
      
      return {
        data,
        error: error?.message || null,
        success: !error
      }
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Unknown error',
        success: false
      }
    }
  }

  // Application operations
  static async createApplication(applicationData: CreateApplicationInput): Promise<ApiResponse<Application>> {
    try {
      const { data, error } = await supabase
        .from('applications')
        .insert({ ...applicationData, status: 'applied' })
        .select(`
          *,
          job:jobs(*, company:companies(*)),
          student:students(*, user:users(*)),
          resume:resumes(*)
        `)
        .single()
      
      return {
        data,
        error: error?.message || null,
        success: !error
      }
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Unknown error',
        success: false
      }
    }
  }

  static async getApplicationsByStudent(studentId: string): Promise<ApiResponse<Application[]>> {
    try {
      const { data, error } = await supabase
        .from('applications')
        .select(`
          *,
          job:jobs(*, company:companies(*)),
          resume:resumes(*)
        `)
        .eq('student_id', studentId)
        .order('applied_at', { ascending: false })
      
      return {
        data: data || [],
        error: error?.message || null,
        success: !error
      }
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Unknown error',
        success: false
      }
    }
  }

  static async updateApplicationStatus(id: string, status: string): Promise<ApiResponse<Application>> {
    try {
      const { data, error } = await supabase
        .from('applications')
        .update({ status })
        .eq('id', id)
        .select(`
          *,
          job:jobs(*, company:companies(*)),
          student:students(*, user:users(*)),
          resume:resumes(*)
        `)
        .single()
      
      return {
        data,
        error: error?.message || null,
        success: !error
      }
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Unknown error',
        success: false
      }
    }
  }

  // Resume operations
  static async createResume(resumeData: CreateResumeInput): Promise<ApiResponse<Resume>> {
    try {
      const { data, error } = await supabase
        .from('resumes')
        .insert({ ...resumeData, version: 1, is_primary: false })
        .select()
        .single()
      
      return {
        data,
        error: error?.message || null,
        success: !error
      }
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Unknown error',
        success: false
      }
    }
  }

  static async getResumesByStudent(studentId: string): Promise<ApiResponse<Resume[]>> {
    try {
      const { data, error } = await supabase
        .from('resumes')
        .select('*')
        .eq('student_id', studentId)
        .order('created_at', { ascending: false })
      
      return {
        data: data || [],
        error: error?.message || null,
        success: !error
      }
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Unknown error',
        success: false
      }
    }
  }

  static async setPrimaryResume(studentId: string, resumeId: string): Promise<ApiResponse<Resume>> {
    try {
      // First, set all resumes for this student to non-primary
      await supabase
        .from('resumes')
        .update({ is_primary: false })
        .eq('student_id', studentId)

      // Then set the selected resume as primary
      const { data, error } = await supabase
        .from('resumes')
        .update({ is_primary: true })
        .eq('id', resumeId)
        .eq('student_id', studentId)
        .select()
        .single()
      
      return {
        data,
        error: error?.message || null,
        success: !error
      }
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Unknown error',
        success: false
      }
    }
  }

  // Verification operations
  static async getVerificationRequests(status?: 'pending' | 'approved' | 'rejected'): Promise<ApiResponse<any[]>> {
    try {
      let query = supabase
        .from('verification_requests')
        .select('*')
        .order('created_at', { ascending: false })
      
      if (status) {
        query = query.eq('status', status)
      }
      
      const { data, error } = await query
      
      return {
        data: data || [],
        error: error?.message || null,
        success: !error
      }
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Unknown error',
        success: false
      }
    }
  }

  static async createVerificationRequest(requestData: {
    userId: string;
    requestedRole: 'recruiter' | 'tpo';
    fullName: string;
    email: string;
    phone: string;
    organizationName: string;
    organizationType: 'company' | 'college' | 'university';
    designation: string;
    department: string;
    employeeId: string;
    officePhone: string;
    officeEmail: string;
    linkedinUrl: string;
    organizationWebsite: string;
    yearsOfExperience: number;
    previousCompanies: string;
    specialization: string;
    additionalNotes: string;
  }): Promise<ApiResponse<any>> {
    try {
      const { data, error } = await supabase
        .from('verification_requests')
        .insert({
          user_id: requestData.userId,
          requested_role: requestData.requestedRole,
          full_name: requestData.fullName,
          email: requestData.email,
          phone: requestData.phone,
          organization_name: requestData.organizationName,
          organization_type: requestData.organizationType,
          designation: requestData.designation,
          department: requestData.department,
          employee_id: requestData.employeeId,
          office_phone: requestData.officePhone,
          office_email: requestData.officeEmail,
          linkedin_url: requestData.linkedinUrl,
          organization_website: requestData.organizationWebsite,
          years_of_experience: requestData.yearsOfExperience,
          previous_companies: requestData.previousCompanies ? [requestData.previousCompanies] : [],
          specialization: requestData.specialization,
          additional_notes: requestData.additionalNotes,
          status: 'pending'
        })
        .select()
        .single()
      
      return {
        data,
        error: error?.message || null,
        success: !error
      }
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Unknown error',
        success: false
      }
    }
  }

  static async updateVerificationRequestStatus(
    id: string, 
    status: 'approved' | 'rejected', 
    reviewedBy: string, 
    reviewNotes?: string
  ): Promise<ApiResponse<any>> {
    try {
      const { data, error } = await supabase
        .from('verification_requests')
        .update({
          status,
          reviewed_by: reviewedBy,
          review_notes: reviewNotes,
          reviewed_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single()
      
      return {
        data,
        error: error?.message || null,
        success: !error
      }
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Unknown error',
        success: false
      }
    }
  }

  // Company operations
  static async getCompanies(): Promise<ApiResponse<Company[]>> {
    try {
      const { data, error } = await supabase
        .from('companies')
        .select('*')
        .order('name')
      
      return {
        data: data || [],
        error: error?.message || null,
        success: !error
      }
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Unknown error',
        success: false
      }
    }
  }

  // College operations
  static async getColleges(): Promise<ApiResponse<College[]>> {
    try {
      const { data, error } = await supabase
        .from('colleges')
        .select('*')
        .order('name')
      
      return {
        data: data || [],
        error: error?.message || null,
        success: !error
      }
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Unknown error',
        success: false
      }
    }
  }

  // Notification operations
  static async createNotification(userId: string, title: string, message: string, type: string, actionUrl?: string): Promise<ApiResponse<Notification>> {
    try {
      const { data, error } = await supabase
        .from('notifications')
        .insert({
          user_id: userId,
          title,
          message,
          type,
          action_url: actionUrl,
          is_read: false
        })
        .select()
        .single()
      
      return {
        data,
        error: error?.message || null,
        success: !error
      }
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Unknown error',
        success: false
      }
    }
  }

  static async getNotificationsByUser(userId: string, unreadOnly = false): Promise<ApiResponse<Notification[]>> {
    try {
      let query = supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })

      if (unreadOnly) {
        query = query.eq('is_read', false)
      }

      const { data, error } = await query
      
      return {
        data: data || [],
        error: error?.message || null,
        success: !error
      }
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Unknown error',
        success: false
      }
    }
  }

  static async markNotificationAsRead(id: string): Promise<ApiResponse<Notification>> {
    try {
      const { data, error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('id', id)
        .select()
        .single()
      
      return {
        data,
        error: error?.message || null,
        success: !error
      }
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Unknown error',
        success: false
      }
    }
  }

  // Analytics operations
  static async trackEvent(userId: string, eventType: string, eventData?: Record<string, any>): Promise<void> {
    try {
      await supabase
        .from('analytics_events')
        .insert({
          user_id: userId,
          event_type: eventType,
          event_data: eventData || {},
          session_id: crypto.randomUUID(),
          created_at: new Date().toISOString()
        })
    } catch (err) {
      console.error('Failed to track event:', err)
    }
  }
}

export default DatabaseService