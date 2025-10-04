// Jobs-Only Database Test Utility
// Provides test functions for the simplified jobs-only database schema

import JobsOnlyDatabaseService from '../client/lib/jobs-only-database'
import type { 
  Job, 
  Company, 
  Recruiter, 
  CreateJobInput, 
  CreateCompanyInput, 
  CreateRecruiterInput 
} from '../types/jobs-only'

/**
 * Test utility class for jobs-only database operations
 */
export class JobsOnlyTestUtils {
  /**
   * Create a test company with sample data
   */
  static async createTestCompany(overrides: Partial<CreateCompanyInput> = {}): Promise<Company | null> {
    const defaultCompany: CreateCompanyInput = {
      name: `Test Company ${Date.now()}`,
      description: 'A test company created for automated testing',
      industry: 'Technology',
      company_size: 'medium',
      website_url: 'https://testcompany.example.com',
      headquarters: 'Test City, TC',
      founded_year: 2020,
      ...overrides
    }

    const result = await JobsOnlyDatabaseService.createCompany(defaultCompany)
    return result.success ? result.data : null
  }

  /**
   * Create a test recruiter with sample data
   */
  static async createTestRecruiter(
    companyId: string, 
    overrides: Partial<CreateRecruiterInput> = {}
  ): Promise<Recruiter | null> {
    const timestamp = Date.now()
    const defaultRecruiter: CreateRecruiterInput = {
      email: `test.recruiter.${timestamp}@example.com`,
      first_name: 'Test',
      last_name: 'Recruiter',
      company_id: companyId,
      designation: 'Senior Recruiter',
      department: 'Human Resources',
      phone: '+1-555-0123',
      ...overrides
    }

    const result = await JobsOnlyDatabaseService.createRecruiter(defaultRecruiter)
    return result.success ? result.data : null
  }

  /**
   * Create a test job with sample data
   */
  static async createTestJob(
    companyId: string,
    recruiterId: string,
    overrides: Partial<CreateJobInput> = {}
  ): Promise<Job | null> {
    const defaultJob: CreateJobInput = {
      company_id: companyId,
      recruiter_id: recruiterId,
      title: 'Test Software Engineer',
      description: 'A test job posting created for automated testing purposes.',
      requirements: 'Bachelor\'s degree in Computer Science or related field',
      responsibilities: 'Develop and maintain software applications for testing',
      job_type: 'full-time',
      experience_level: 'mid',
      min_experience: 2,
      max_experience: 5,
      salary_min: 80000,
      salary_max: 120000,
      currency: 'USD',
      location: 'Test City, TC',
      remote_allowed: true,
      skills_required: ['JavaScript', 'TypeScript', 'React', 'Node.js'],
      application_deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      ...overrides
    }

    const result = await JobsOnlyDatabaseService.createJob(defaultJob)
    return result.success ? result.data : null
  }

  /**
   * Create a complete test setup with company, recruiter, and job
   */
  static async createCompleteTestSetup(overrides: {
    company?: Partial<CreateCompanyInput>
    recruiter?: Partial<CreateRecruiterInput>
    job?: Partial<CreateJobInput>
  } = {}): Promise<{
    company: Company | null
    recruiter: Recruiter | null
    job: Job | null
    success: boolean
    error?: string
  }> {
    try {
      // Create company
      const company = await this.createTestCompany(overrides.company)
      if (!company) {
        return {
          company: null,
          recruiter: null,
          job: null,
          success: false,
          error: 'Failed to create test company'
        }
      }

      // Create recruiter
      const recruiter = await this.createTestRecruiter(company.id, overrides.recruiter)
      if (!recruiter) {
        return {
          company,
          recruiter: null,
          job: null,
          success: false,
          error: 'Failed to create test recruiter'
        }
      }

      // Create job
      const job = await this.createTestJob(company.id, recruiter.id, overrides.job)
      if (!job) {
        return {
          company,
          recruiter,
          job: null,
          success: false,
          error: 'Failed to create test job'
        }
      }

      return {
        company,
        recruiter,
        job,
        success: true
      }
    } catch (error) {
      return {
        company: null,
        recruiter: null,
        job: null,
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      }
    }
  }

  /**
   * Test job search functionality
   */
  static async testJobSearch(searchTerm: string = 'Engineer'): Promise<{
    results: Job[]
    count: number
    success: boolean
    error?: string
  }> {
    try {
      const result = await JobsOnlyDatabaseService.searchJobs(searchTerm, 1, 50)
      
      return {
        results: result.data,
        count: result.count,
        success: true
      }
    } catch (error) {
      return {
        results: [],
        count: 0,
        success: false,
        error: error instanceof Error ? error.message : 'Search failed'
      }
    }
  }

  /**
   * Test database statistics
   */
  static async testDatabaseStats(): Promise<{
    stats: any
    success: boolean
    error?: string
  }> {
    try {
      const result = await JobsOnlyDatabaseService.getJobStats()
      
      return {
        stats: result.success ? result.data : null,
        success: result.success,
        error: result.success ? undefined : (result.error || 'Unknown error')
      }
    } catch (error) {
      return {
        stats: null,
        success: false,
        error: error instanceof Error ? error.message : 'Stats retrieval failed'
      }
    }
  }

  /**
   * Clean up test data (use with caution)
   */
  static async cleanupTestData(testIds: {
    jobIds?: string[]
    recruiterIds?: string[]
    companyIds?: string[]
  }): Promise<{
    success: boolean
    errors: string[]
  }> {
    const errors: string[] = []

    try {
      // Delete jobs first (due to foreign key constraints)
      if (testIds.jobIds && testIds.jobIds.length > 0) {
        for (const jobId of testIds.jobIds) {
          const result = await JobsOnlyDatabaseService.deleteJob(jobId)
          if (!result.success) {
            errors.push(`Failed to delete job ${jobId}: ${result.error}`)
          }
        }
      }

      // Delete recruiters
      if (testIds.recruiterIds && testIds.recruiterIds.length > 0) {
        for (const recruiterId of testIds.recruiterIds) {
          // Note: deleteRecruiter method needs to be implemented in JobsOnlyDatabaseService
          // For now, we'll skip recruiter deletion
          console.warn(`Skipping recruiter deletion for ${recruiterId} - method not implemented`)
        }
      }

      // Delete companies last
      if (testIds.companyIds && testIds.companyIds.length > 0) {
        for (const companyId of testIds.companyIds) {
          const result = await JobsOnlyDatabaseService.deleteCompany(companyId)
          if (!result.success) {
            errors.push(`Failed to delete company ${companyId}: ${result.error}`)
          }
        }
      }

      return {
        success: errors.length === 0,
        errors
      }
    } catch (error) {
      errors.push(error instanceof Error ? error.message : 'Unknown cleanup error')
      return {
        success: false,
        errors
      }
    }
  }

  /**
   * Run a comprehensive test suite
   */
  static async runTestSuite(): Promise<{
    success: boolean
    results: any[]
    errors: string[]
  }> {
    const results: any[] = []
    const errors: string[] = []

    console.log('🧪 Starting Jobs-Only Database Test Suite...')

    try {
      // Test 1: Create complete setup
      console.log('📝 Test 1: Creating complete test setup...')
      const setup = await this.createCompleteTestSetup({
        company: { name: 'Test Suite Company' },
        recruiter: { first_name: 'Suite', last_name: 'Tester' },
        job: { title: 'Test Suite Engineer' }
      })
      
      results.push({ test: 'Complete Setup', success: setup.success, data: setup })
      if (!setup.success) {
        errors.push(`Setup failed: ${setup.error}`)
        return { success: false, results, errors }
      }

      // Test 2: Search functionality
      console.log('🔍 Test 2: Testing job search...')
      const searchResult = await this.testJobSearch('Engineer')
      
      results.push({ test: 'Job Search', success: searchResult.success, data: searchResult })
      if (!searchResult.success) {
        errors.push(`Search failed: ${searchResult.error}`)
      }

      // Test 3: Database statistics
      console.log('📊 Test 3: Testing database statistics...')
      const statsResult = await this.testDatabaseStats()
      
      results.push({ test: 'Database Stats', success: statsResult.success, data: statsResult })
      if (!statsResult.success) {
        errors.push(`Stats failed: ${statsResult.error}`)
      }

      // Test 4: Cleanup
      console.log('🧹 Test 4: Cleaning up test data...')
      const cleanup = await this.cleanupTestData({
        jobIds: setup.job ? [setup.job.id] : [],
        recruiterIds: setup.recruiter ? [setup.recruiter.id] : [],
        companyIds: setup.company ? [setup.company.id] : []
      })
      
      results.push({ test: 'Cleanup', success: cleanup.success, data: cleanup })
      if (!cleanup.success) {
        errors.push(`Cleanup errors: ${cleanup.errors.join(', ')}`)
      }

      console.log('✅ Test suite completed!')
      return {
        success: errors.length === 0,
        results,
        errors
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown test suite error'
      errors.push(errorMessage)
      console.error('❌ Test suite failed:', errorMessage)
      
      return {
        success: false,
        results,
        errors
      }
    }
  }
}

// Export individual test functions for convenience
export const {
  createTestCompany,
  createTestRecruiter,
  createTestJob,
  createCompleteTestSetup,
  testJobSearch,
  testDatabaseStats,
  cleanupTestData,
  runTestSuite
} = JobsOnlyTestUtils

// Default export
export default JobsOnlyTestUtils