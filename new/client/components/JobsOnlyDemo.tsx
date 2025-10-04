// Jobs-Only Demo Component
// Demonstrates usage of the simplified jobs-only database service

import React, { useState, useEffect } from 'react'
import JobsOnlyDatabaseService from '@/lib/jobs-only-database'
import type { Job, Company, Recruiter, CreateJobInput, CreateCompanyInput, CreateRecruiterInput } from '../../types/jobs-only'

interface JobsOnlyDemoProps {
  className?: string
}

export default function JobsOnlyDemo({ className = '' }: JobsOnlyDemoProps) {
  const [jobs, setJobs] = useState<Job[]>([])
  const [companies, setCompanies] = useState<Company[]>([])
  const [recruiters, setRecruiters] = useState<Recruiter[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [stats, setStats] = useState<any>(null)
  const [activeTab, setActiveTab] = useState<'jobs' | 'companies' | 'recruiters' | 'stats'>('jobs')

  // Load data on component mount
  useEffect(() => {
    loadAllData()
  }, [])

  const loadAllData = async () => {
    setLoading(true)
    setError(null)
    
    try {
      // Load jobs
      const jobsResponse = await JobsOnlyDatabaseService.getJobs(1, 20)
      setJobs(jobsResponse.data)
      
      // Load companies
      const companiesResponse = await JobsOnlyDatabaseService.getCompanies(1, 20)
      setCompanies(companiesResponse.data)
      
      // Load recruiters
      const recruitersResponse = await JobsOnlyDatabaseService.getRecruiters(1, 20)
      setRecruiters(recruitersResponse.data)
      
      // Load stats
      const statsResponse = await JobsOnlyDatabaseService.getJobStats()
      if (statsResponse.success) {
        setStats(statsResponse.data)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  const createSampleCompany = async () => {
    const sampleCompany: CreateCompanyInput = {
      name: 'Sample Tech Corp',
      description: 'A sample technology company for demonstration',
      industry: 'Technology',
      company_size: 'medium',
      website_url: 'https://sampletechcorp.com',
      headquarters: 'San Francisco, CA',
      founded_year: 2020
    }
    
    const result = await JobsOnlyDatabaseService.createCompany(sampleCompany)
    if (result.success) {
      alert('Sample company created successfully!')
      loadAllData()
    } else {
      alert(`Failed to create company: ${result.error}`)
    }
  }

  const createSampleRecruiter = async () => {
    if (companies.length === 0) {
      alert('Please create a company first')
      return
    }
    
    const sampleRecruiter: CreateRecruiterInput = {
      email: `recruiter${Date.now()}@example.com`,
      first_name: 'John',
      last_name: 'Doe',
      company_id: companies[0].id,
      designation: 'Senior Recruiter',
      department: 'Human Resources',
      phone: '+1-555-0123'
    }
    
    const result = await JobsOnlyDatabaseService.createRecruiter(sampleRecruiter)
    if (result.success) {
      alert('Sample recruiter created successfully!')
      loadAllData()
    } else {
      alert(`Failed to create recruiter: ${result.error}`)
    }
  }

  const createSampleJob = async () => {
    if (companies.length === 0 || recruiters.length === 0) {
      alert('Please create a company and recruiter first')
      return
    }
    
    const sampleJob: CreateJobInput = {
      company_id: companies[0].id,
      recruiter_id: recruiters[0].id,
      title: 'Senior Software Engineer',
      description: 'We are looking for a Senior Software Engineer to join our dynamic team.',
      requirements: 'Bachelor\'s degree in Computer Science, 5+ years of experience',
      responsibilities: 'Design and develop software applications, mentor junior developers',
      job_type: 'full-time',
      experience_level: 'senior',
      min_experience: 5,
      max_experience: 10,
      salary_min: 120000,
      salary_max: 180000,
      currency: 'USD',
      location: 'San Francisco, CA',
      remote_allowed: true,
      skills_required: ['JavaScript', 'React', 'Node.js', 'Python', 'AWS'],
      application_deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
    }
    
    const result = await JobsOnlyDatabaseService.createJob(sampleJob)
    if (result.success) {
      alert('Sample job created successfully!')
      loadAllData()
    } else {
      alert(`Failed to create job: ${result.error}`)
    }
  }

  const renderJobs = () => (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Jobs ({jobs.length})</h3>
        <button
          onClick={createSampleJob}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          Create Sample Job
        </button>
      </div>
      <div className="grid gap-4">
        {jobs.map((job) => (
          <div key={job.id} className="border rounded-lg p-4 bg-white shadow-sm">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="font-semibold text-lg">{job.title}</h4>
                <p className="text-gray-600">{job.company?.name}</p>
                <p className="text-sm text-gray-500">{job.location}</p>
                {job.remote_allowed && (
                  <span className="inline-block px-2 py-1 text-xs bg-green-100 text-green-800 rounded mt-1">
                    Remote OK
                  </span>
                )}
              </div>
              <div className="text-right">
                <p className="font-semibold">
                  {job.salary_min && job.salary_max
                    ? `${job.currency} ${job.salary_min.toLocaleString()} - ${job.salary_max.toLocaleString()}`
                    : 'Salary not specified'}
                </p>
                <p className="text-sm text-gray-500 capitalize">{job.job_type}</p>
                <p className="text-sm text-gray-500 capitalize">{job.experience_level}</p>
              </div>
            </div>
            <p className="mt-2 text-gray-700">{job.description}</p>
            {job.skills_required && job.skills_required.length > 0 && (
              <div className="mt-2">
                <p className="text-sm font-medium text-gray-600">Skills:</p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {job.skills_required.map((skill, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )

  const renderCompanies = () => (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Companies ({companies.length})</h3>
        <button
          onClick={createSampleCompany}
          className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
        >
          Create Sample Company
        </button>
      </div>
      <div className="grid gap-4">
        {companies.map((company) => (
          <div key={company.id} className="border rounded-lg p-4 bg-white shadow-sm">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="font-semibold text-lg">{company.name}</h4>
                <p className="text-gray-600">{company.industry}</p>
                <p className="text-sm text-gray-500">{company.headquarters}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500 capitalize">{company.company_size}</p>
                {company.founded_year && (
                  <p className="text-sm text-gray-500">Founded {company.founded_year}</p>
                )}
              </div>
            </div>
            {company.description && (
              <p className="mt-2 text-gray-700">{company.description}</p>
            )}
            {company.website_url && (
              <a
                href={company.website_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-500 hover:text-blue-700 text-sm mt-2 inline-block"
              >
                Visit Website
              </a>
            )}
          </div>
        ))}
      </div>
    </div>
  )

  const renderRecruiters = () => (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Recruiters ({recruiters.length})</h3>
        <button
          onClick={createSampleRecruiter}
          className="px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600"
        >
          Create Sample Recruiter
        </button>
      </div>
      <div className="grid gap-4">
        {recruiters.map((recruiter) => (
          <div key={recruiter.id} className="border rounded-lg p-4 bg-white shadow-sm">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="font-semibold text-lg">
                  {recruiter.first_name} {recruiter.last_name}
                </h4>
                <p className="text-gray-600">{recruiter.designation}</p>
                <p className="text-sm text-gray-500">{recruiter.company?.name}</p>
                <p className="text-sm text-gray-500">{recruiter.department}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600">{recruiter.email}</p>
                {recruiter.phone && (
                  <p className="text-sm text-gray-500">{recruiter.phone}</p>
                )}
                <span
                  className={`inline-block px-2 py-1 text-xs rounded mt-1 ${
                    recruiter.is_active
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}
                >
                  {recruiter.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )

  const renderStats = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Statistics</h3>
      {stats ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-blue-100 p-4 rounded-lg">
            <h4 className="font-semibold text-blue-800">Total Jobs</h4>
            <p className="text-2xl font-bold text-blue-900">{stats.totalJobs}</p>
          </div>
          <div className="bg-green-100 p-4 rounded-lg">
            <h4 className="font-semibold text-green-800">Active Jobs</h4>
            <p className="text-2xl font-bold text-green-900">{stats.activeJobs}</p>
          </div>
          <div className="bg-purple-100 p-4 rounded-lg">
            <h4 className="font-semibold text-purple-800">Companies</h4>
            <p className="text-2xl font-bold text-purple-900">{stats.totalCompanies}</p>
          </div>
          <div className="bg-orange-100 p-4 rounded-lg">
            <h4 className="font-semibold text-orange-800">Recruiters</h4>
            <p className="text-2xl font-bold text-orange-900">{stats.totalRecruiters}</p>
          </div>
        </div>
      ) : (
        <p className="text-gray-500">Loading statistics...</p>
      )}
    </div>
  )

  if (loading) {
    return (
      <div className={`p-6 ${className}`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading jobs-only data...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className={`p-6 ${className}`}>
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          <strong className="font-bold">Error: </strong>
          <span className="block sm:inline">{error}</span>
          <button
            onClick={loadAllData}
            className="mt-2 px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className={`p-6 ${className}`}>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Jobs-Only Database Demo</h2>
        <p className="text-gray-600">
          Demonstration of the simplified jobs-only database schema and operations.
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          {[
            { key: 'jobs', label: 'Jobs', icon: '💼' },
            { key: 'companies', label: 'Companies', icon: '🏢' },
            { key: 'recruiters', label: 'Recruiters', icon: '👥' },
            { key: 'stats', label: 'Statistics', icon: '📊' }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                activeTab === tab.key
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="min-h-96">
        {activeTab === 'jobs' && renderJobs()}
        {activeTab === 'companies' && renderCompanies()}
        {activeTab === 'recruiters' && renderRecruiters()}
        {activeTab === 'stats' && renderStats()}
      </div>

      {/* Refresh Button */}
      <div className="mt-6 text-center">
        <button
          onClick={loadAllData}
          className="px-6 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
        >
          Refresh All Data
        </button>
      </div>
    </div>
  )
}