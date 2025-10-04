// Jobs-Only TypeScript Interfaces
// Simplified types for job-related data only

export interface Company {
  id: string;
  name: string;
  description?: string;
  industry?: string;
  company_size?: 'startup' | 'small' | 'medium' | 'large' | 'enterprise';
  website_url?: string;
  logo_url?: string;
  headquarters?: string;
  founded_year?: number;
  created_at: string;
  updated_at: string;
}

export interface Recruiter {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  company_id?: string;
  employee_id?: string;
  designation?: string;
  department?: string;
  phone?: string;
  office_phone?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  company?: Company;
}

export interface Job {
  id: string;
  company_id?: string;
  recruiter_id?: string;
  title: string;
  description: string;
  requirements?: string;
  responsibilities?: string;
  job_type?: JobType;
  experience_level?: ExperienceLevel;
  min_experience?: number;
  max_experience?: number;
  salary_min?: number;
  salary_max?: number;
  currency?: string;
  location?: string;
  remote_allowed?: boolean;
  skills_required?: string[];
  application_deadline?: string;
  is_active?: boolean;
  created_at: string;
  updated_at: string;
  company?: Company;
  recruiter?: Recruiter;
}

// Enums
export type JobType = 'full-time' | 'part-time' | 'internship' | 'contract';
export type ExperienceLevel = 'entry' | 'junior' | 'mid' | 'senior' | 'lead';
export type CompanySize = 'startup' | 'small' | 'medium' | 'large' | 'enterprise';

// Input types for creating/updating
export interface CreateJobInput {
  company_id?: string;
  recruiter_id?: string;
  title: string;
  description: string;
  requirements?: string;
  responsibilities?: string;
  job_type?: JobType;
  experience_level?: ExperienceLevel;
  min_experience?: number;
  max_experience?: number;
  salary_min?: number;
  salary_max?: number;
  currency?: string;
  location?: string;
  remote_allowed?: boolean;
  skills_required?: string[];
  application_deadline?: string;
  company_name?: string;
  company_logo_url?: string;
}

export interface UpdateJobInput extends Partial<CreateJobInput> {
  id: string;
}

export interface CreateCompanyInput {
  name: string;
  description?: string;
  industry?: string;
  company_size?: CompanySize;
  website_url?: string;
  logo_url?: string;
  headquarters?: string;
  founded_year?: number;
}

export interface CreateRecruiterInput {
  email: string;
  first_name: string;
  last_name: string;
  company_id?: string;
  employee_id?: string;
  designation?: string;
  department?: string;
  phone?: string;
  office_phone?: string;
}

// Response types
export interface PaginatedResponse<T> {
  data: T[];
  count: number;
  page: number;
  limit: number;
  total_pages: number;
}

export interface JobsResponse extends PaginatedResponse<Job> {}
export interface CompaniesResponse extends PaginatedResponse<Company> {}
export interface RecruitersResponse extends PaginatedResponse<Recruiter> {}

// Filter types
export interface JobFilters {
  job_type?: JobType;
  experience_level?: ExperienceLevel;
  location?: string;
  remote_allowed?: boolean;
  company_id?: string;
  is_active?: boolean;
  skills?: string[];
  salary_min?: number;
  salary_max?: number;
}

export interface CompanyFilters {
  industry?: string;
  company_size?: CompanySize;
  headquarters?: string;
}

export interface RecruiterFilters {
  company_id?: string;
  department?: string;
  is_active?: boolean;
}