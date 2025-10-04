// Jobs-Only Database Service
// Simplified database operations for jobs-only schema

import { supabase } from './supabase'
import type {
  Company,
  Recruiter,
  Job,
  CreateCompanyInput,
  CreateRecruiterInput,
  CreateJobInput,
  UpdateJobInput,
  JobFilters,
  CompanyFilters,
  RecruiterFilters,
  PaginatedResponse,
  JobsResponse,
  CompaniesResponse,
  RecruitersResponse
} from '../../types/jobs-only'

// Generic API response type
export interface ApiResponse<T> {
  data: T | null
  error: string | null
  success: boolean
}

export class JobsOnlyDatabaseService {
  // Company operations
  static async createCompany(companyData: CreateCompanyInput): Promise<ApiResponse<Company>> {
    try {
      const { data, error } = await supabase
        .from('companies')
        .insert(companyData)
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

  static async getCompanies(page = 1, limit = 10, filters?: CompanyFilters): Promise<CompaniesResponse> {
    try {
      let query = supabase
        .from('companies')
        .select('*', { count: 'exact' })
        .order('name')

      // Apply filters
      if (filters?.industry) {
        query = query.eq('industry', filters.industry)
      }
      if (filters?.company_size) {
        query = query.eq('company_size', filters.company_size)
      }
      if (filters?.headquarters) {
        query = query.ilike('headquarters', `%${filters.headquarters}%`)
      }

      // Apply pagination
      const from = (page - 1) * limit
      const to = from + limit - 1
      query = query.range(from, to)

      const { data, error, count } = await query
      
      return {
        data: data || [],
        count: count || 0,
        page,
        limit,
        total_pages: Math.ceil((count || 0) / limit)
      }
    } catch (err) {
      return {
        data: [],
        count: 0,
        page,
        limit,
        total_pages: 0
      }
    }
  }

  static async getCompanyById(id: string): Promise<ApiResponse<Company>> {
    try {
      const { data, error } = await supabase
        .from('companies')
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

  static async updateCompany(id: string, updates: Partial<CreateCompanyInput>): Promise<ApiResponse<Company>> {
    try {
      const { data, error } = await supabase
        .from('companies')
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

  static async deleteCompany(id: string): Promise<ApiResponse<boolean>> {
    try {
      const { error } = await supabase
        .from('companies')
        .delete()
        .eq('id', id)
      
      return {
        data: !error,
        error: error?.message || null,
        success: !error
      }
    } catch (err) {
      return {
        data: false,
        error: err instanceof Error ? err.message : 'Unknown error',
        success: false
      }
    }
  }

  // Recruiter operations
  static async createRecruiter(recruiterData: CreateRecruiterInput): Promise<ApiResponse<Recruiter>> {
    try {
      const { data, error } = await supabase
        .from('recruiters')
        .insert({ ...recruiterData, is_active: true })
        .select(`
          *,
          company:companies(*)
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

  static async getRecruiters(page = 1, limit = 10, filters?: RecruiterFilters): Promise<RecruitersResponse> {
    try {
      let query = supabase
        .from('recruiters')
        .select(`
          *,
          company:companies(*)
        `, { count: 'exact' })
        .order('created_at', { ascending: false })

      // Apply filters
      if (filters?.company_id) {
        query = query.eq('company_id', filters.company_id)
      }
      if (filters?.department) {
        query = query.eq('department', filters.department)
      }
      if (filters?.is_active !== undefined) {
        query = query.eq('is_active', filters.is_active)
      }

      // Apply pagination
      const from = (page - 1) * limit
      const to = from + limit - 1
      query = query.range(from, to)

      const { data, error, count } = await query
      
      return {
        data: data || [],
        count: count || 0,
        page,
        limit,
        total_pages: Math.ceil((count || 0) / limit)
      }
    } catch (err) {
      return {
        data: [],
        count: 0,
        page,
        limit,
        total_pages: 0
      }
    }
  }

  static async getRecruiterById(id: string): Promise<ApiResponse<Recruiter>> {
    try {
      const { data, error } = await supabase
        .from('recruiters')
        .select(`
          *,
          company:companies(*)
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

  static async getRecruiterByEmail(email: string): Promise<ApiResponse<Recruiter>> {
    try {
      const { data, error } = await supabase
        .from('recruiters')
        .select(`
          *,
          company:companies(*)
        `)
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

  static async updateRecruiter(id: string, updates: Partial<CreateRecruiterInput>): Promise<ApiResponse<Recruiter>> {
    try {
      const { data, error } = await supabase
        .from('recruiters')
        .update(updates)
        .eq('id', id)
        .select(`
          *,
          company:companies(*)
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

  static async deactivateRecruiter(id: string): Promise<ApiResponse<Recruiter>> {
    try {
      const { data, error } = await supabase
        .from('recruiters')
        .update({ is_active: false })
        .eq('id', id)
        .select(`
          *,
          company:companies(*)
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
      let finalJobData = { ...jobData }
      
      // Handle company_name and company_logo_url if provided
      if (jobData.company_name && !jobData.company_id) {
        // First, check if company already exists
        const { data: existingCompanies } = await supabase
          .from('companies')
          .select('id, name')
          .eq('name', jobData.company_name)
          .limit(1)
        
        if (existingCompanies && existingCompanies.length > 0) {
          // Use existing company
          finalJobData.company_id = existingCompanies[0].id
        } else {
          // Create new company
          const companyData: CreateCompanyInput = {
            name: jobData.company_name,
            logo_url: jobData.company_logo_url || undefined
          }
          
          const companyResult = await this.createCompany(companyData)
          if (companyResult.success && companyResult.data) {
            finalJobData.company_id = companyResult.data.id
          } else {
            return {
              data: null,
              error: `Failed to create company: ${companyResult.error}`,
              success: false
            }
          }
        }
      }
      
      // Remove company_name and company_logo_url from final data as they're not database fields
      const { company_name, company_logo_url, ...jobDataForDB } = finalJobData
      
      const { data, error } = await supabase
        .from('jobs')
        .insert({ ...jobDataForDB, is_active: true })
        .select(`
          *,
          company:companies(*),
          recruiter:recruiters(*, company:companies(*))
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

  static async getJobs(page = 1, limit = 10, filters?: JobFilters): Promise<JobsResponse> {
    try {
      let query = supabase
        .from('jobs')
        .select(`
          *,
          company:companies(*),
          recruiter:recruiters(*, company:companies(*))
        `, { count: 'exact' })
        .order('created_at', { ascending: false })

      // Apply filters
      if (filters?.is_active !== undefined) {
        query = query.eq('is_active', filters.is_active)
      } else {
        query = query.eq('is_active', true) // Default to active jobs only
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
      if (filters?.remote_allowed !== undefined) {
        query = query.eq('remote_allowed', filters.remote_allowed)
      }
      if (filters?.company_id) {
        query = query.eq('company_id', filters.company_id)
      }
      if (filters?.skills && filters.skills.length > 0) {
        query = query.overlaps('skills_required', filters.skills)
      }
      if (filters?.salary_min) {
        query = query.gte('salary_min', filters.salary_min)
      }
      if (filters?.salary_max) {
        query = query.lte('salary_max', filters.salary_max)
      }

      // Apply pagination
      const from = (page - 1) * limit
      const to = from + limit - 1
      query = query.range(from, to)

      const { data, error, count } = await query
      
      return {
        data: data || [],
        count: count || 0,
        page,
        limit,
        total_pages: Math.ceil((count || 0) / limit)
      }
    } catch (err) {
      return {
        data: [],
        count: 0,
        page,
        limit,
        total_pages: 0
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
          recruiter:recruiters(*, company:companies(*))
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

  static async getJobsByCompany(companyId: string, page = 1, limit = 10): Promise<JobsResponse> {
    try {
      const { data, error, count } = await supabase
        .from('jobs')
        .select(`
          *,
          company:companies(*),
          recruiter:recruiters(*, company:companies(*))
        `, { count: 'exact' })
        .eq('company_id', companyId)
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .range((page - 1) * limit, page * limit - 1)
      
      return {
        data: data || [],
        count: count || 0,
        page,
        limit,
        total_pages: Math.ceil((count || 0) / limit)
      }
    } catch (err) {
      return {
        data: [],
        count: 0,
        page,
        limit,
        total_pages: 0
      }
    }
  }

  static async getJobsByRecruiter(recruiterId: string, page = 1, limit = 10): Promise<JobsResponse> {
    try {
      const { data, error, count } = await supabase
        .from('jobs')
        .select(`
          *,
          company:companies(*),
          recruiter:recruiters(*, company:companies(*))
        `, { count: 'exact' })
        .eq('recruiter_id', recruiterId)
        .order('created_at', { ascending: false })
        .range((page - 1) * limit, page * limit - 1)
      
      return {
        data: data || [],
        count: count || 0,
        page,
        limit,
        total_pages: Math.ceil((count || 0) / limit)
      }
    } catch (err) {
      return {
        data: [],
        count: 0,
        page,
        limit,
        total_pages: 0
      }
    }
  }

  static async updateJob(id: string, updates: UpdateJobInput): Promise<ApiResponse<Job>> {
    try {
      const { data, error } = await supabase
        .from('jobs')
        .update(updates)
        .eq('id', id)
        .select(`
          *,
          company:companies(*),
          recruiter:recruiters(*, company:companies(*))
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

  static async deactivateJob(id: string): Promise<ApiResponse<Job>> {
    try {
      const { data, error } = await supabase
        .from('jobs')
        .update({ is_active: false })
        .eq('id', id)
        .select(`
          *,
          company:companies(*),
          recruiter:recruiters(*, company:companies(*))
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

  static async deleteJob(id: string): Promise<ApiResponse<boolean>> {
    try {
      const { error } = await supabase
        .from('jobs')
        .delete()
        .eq('id', id)
      
      return {
        data: !error,
        error: error?.message || null,
        success: !error
      }
    } catch (err) {
      return {
        data: false,
        error: err instanceof Error ? err.message : 'Unknown error',
        success: false
      }
    }
  }

  // Utility functions
  static async searchJobs(searchTerm: string, page = 1, limit = 10): Promise<JobsResponse> {
    try {
      const { data, error, count } = await supabase
        .from('jobs')
        .select(`
          *,
          company:companies(*),
          recruiter:recruiters(*, company:companies(*))
        `, { count: 'exact' })
        .eq('is_active', true)
        .or(`title.ilike.%${searchTerm}%,description.ilike.%${searchTerm}%,requirements.ilike.%${searchTerm}%`)
        .order('created_at', { ascending: false })
        .range((page - 1) * limit, page * limit - 1)
      
      return {
        data: data || [],
        count: count || 0,
        page,
        limit,
        total_pages: Math.ceil((count || 0) / limit)
      }
    } catch (err) {
      return {
        data: [],
        count: 0,
        page,
        limit,
        total_pages: 0
      }
    }
  }

  static async getJobStats(): Promise<ApiResponse<{
    totalJobs: number
    activeJobs: number
    totalCompanies: number
    totalRecruiters: number
    jobsByType: Record<string, number>
    jobsByExperience: Record<string, number>
  }>> {
    try {
      // Get total jobs
      const { count: totalJobs } = await supabase
        .from('jobs')
        .select('*', { count: 'exact', head: true })
      
      // Get active jobs
      const { count: activeJobs } = await supabase
        .from('jobs')
        .select('*', { count: 'exact', head: true })
        .eq('is_active', true)
      
      // Get total companies
      const { count: totalCompanies } = await supabase
        .from('companies')
        .select('*', { count: 'exact', head: true })
      
      // Get total recruiters
      const { count: totalRecruiters } = await supabase
        .from('recruiters')
        .select('*', { count: 'exact', head: true })
        .eq('is_active', true)
      
      // Get jobs by type
      const { data: jobTypeData } = await supabase
        .from('jobs')
        .select('job_type')
        .eq('is_active', true)
      
      const jobsByType = jobTypeData?.reduce((acc, job) => {
        if (job.job_type) {
          acc[job.job_type] = (acc[job.job_type] || 0) + 1
        }
        return acc
      }, {} as Record<string, number>) || {}
      
      // Get jobs by experience level
      const { data: experienceData } = await supabase
        .from('jobs')
        .select('experience_level')
        .eq('is_active', true)
      
      const jobsByExperience = experienceData?.reduce((acc, job) => {
        if (job.experience_level) {
          acc[job.experience_level] = (acc[job.experience_level] || 0) + 1
        }
        return acc
      }, {} as Record<string, number>) || {}
      
      return {
        data: {
          totalJobs: totalJobs || 0,
          activeJobs: activeJobs || 0,
          totalCompanies: totalCompanies || 0,
          totalRecruiters: totalRecruiters || 0,
          jobsByType,
          jobsByExperience
        },
        error: null,
        success: true
      }
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Unknown error',
        success: false
      }
    }
  }
}

export default JobsOnlyDatabaseService