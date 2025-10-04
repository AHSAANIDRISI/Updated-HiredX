import React, { useState, useEffect } from 'react'
import DatabaseService from '@/lib/database'
import type { User, Student, Job, Application, Company, College } from '@/types/database'

interface TableData {
  users: User[]
  students: Student[]
  jobs: Job[]
  applications: Application[]
  companies: Company[]
  colleges: College[]
}

const DatabaseManager: React.FC = () => {
  const [activeTab, setActiveTab] = useState<keyof TableData>('users')
  const [data, setData] = useState<TableData>({
    users: [],
    students: [],
    jobs: [],
    applications: [],
    companies: [],
    colleges: []
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadData = async (table: keyof TableData) => {
    setLoading(true)
    setError(null)
    
    try {
      let result
      switch (table) {
        case 'companies':
          result = await DatabaseService.getCompanies()
          break
        case 'colleges':
          result = await DatabaseService.getColleges()
          break
        case 'jobs':
          result = await DatabaseService.getJobs(1, 50)
          setData(prev => ({ ...prev, [table]: result.data }))
          setLoading(false)
          return
        default:
          // For other tables, we'll need to implement specific methods
          setData(prev => ({ ...prev, [table]: [] }))
          setLoading(false)
          return
      }
      
      if (result.success && result.data) {
        setData(prev => ({ ...prev, [table]: result.data }))
      } else {
        setError(result.error || 'Failed to load data')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData(activeTab)
  }, [activeTab])

  const renderTable = () => {
    const currentData = data[activeTab]
    
    if (loading) {
      return (
        <div className="flex items-center justify-center p-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-2">Loading {activeTab}...</span>
        </div>
      )
    }

    if (error) {
      return (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <div className="text-red-600">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Error loading data</h3>
              <p className="text-sm text-red-700 mt-1">{error}</p>
            </div>
          </div>
          <button
            onClick={() => loadData(activeTab)}
            className="mt-3 bg-red-600 text-white px-4 py-2 rounded-md text-sm hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      )
    }

    if (!currentData || currentData.length === 0) {
      return (
        <div className="text-center py-8 text-gray-500">
          <div className="text-4xl mb-4">📊</div>
          <p>No {activeTab} found</p>
          <button
            onClick={() => loadData(activeTab)}
            className="mt-3 bg-blue-600 text-white px-4 py-2 rounded-md text-sm hover:bg-blue-700"
          >
            Refresh
          </button>
        </div>
      )
    }

    // Render table based on active tab
    switch (activeTab) {
      case 'companies':
        return renderCompaniesTable(currentData as Company[])
      case 'colleges':
        return renderCollegesTable(currentData as College[])
      case 'jobs':
        return renderJobsTable(currentData as Job[])
      default:
        return (
          <div className="text-center py-8 text-gray-500">
            <p>Table view for {activeTab} not implemented yet</p>
          </div>
        )
    }
  }

  const renderCompaniesTable = (companies: Company[]) => (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Industry</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Size</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Founded</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {companies.map((company) => (
            <tr key={company.id} className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="flex items-center">
                  {company.logo_url && (
                    <img className="h-8 w-8 rounded-full mr-3" src={company.logo_url} alt={company.name} />
                  )}
                  <div>
                    <div className="text-sm font-medium text-gray-900">{company.name}</div>
                    {company.website_url && (
                      <a href={company.website_url} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 hover:underline">
                        Website
                      </a>
                    )}
                  </div>
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{company.industry}</td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                  {company.company_size}
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{company.headquarters}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{company.founded_year}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )

  const renderCollegesTable = (colleges: College[]) => (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Established</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {colleges.map((college) => (
            <tr key={college.id} className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="flex items-center">
                  <div>
                    <div className="text-sm font-medium text-gray-900">{college.name}</div>
                    {college.website_url && (
                      <a href={college.website_url} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 hover:underline">
                        Website
                      </a>
                    )}
                  </div>
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                  {college.type}
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{college.city}, {college.state}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{college.established_year}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )

  const renderJobsTable = (jobs: Job[]) => (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Company</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Level</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Salary</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {jobs.map((job) => (
            <tr key={job.id} className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm font-medium text-gray-900">{job.title}</div>
                <div className="text-sm text-gray-500">{job.skills_required?.slice(0, 3).join(', ')}</div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {job.company?.name || 'Unknown'}
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-purple-100 text-purple-800">
                  {job.job_type}
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
                  {job.experience_level}
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {job.location}
                {job.remote_allowed && <span className="ml-1 text-green-600">(Remote)</span>}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {job.salary_min && job.salary_max ? (
                  `$${job.salary_min.toLocaleString()} - $${job.salary_max.toLocaleString()}`
                ) : (
                  'Not specified'
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )

  const tabs: { key: keyof TableData; label: string; icon: string }[] = [
    { key: 'users', label: 'Users', icon: '👥' },
    { key: 'students', label: 'Students', icon: '🎓' },
    { key: 'jobs', label: 'Jobs', icon: '💼' },
    { key: 'applications', label: 'Applications', icon: '📝' },
    { key: 'companies', label: 'Companies', icon: '🏢' },
    { key: 'colleges', label: 'Colleges', icon: '🏫' }
  ]

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Database Manager</h1>
        <p className="text-gray-600">View and manage your HiredX platform database tables</p>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                activeTab === tab.key
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
              <span className="bg-gray-100 text-gray-600 py-0.5 px-2 rounded-full text-xs">
                {data[tab.key].length}
              </span>
            </button>
          ))}
        </nav>
      </div>

      {/* Table Content */}
      <div className="bg-white shadow-lg rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <h2 className="text-lg font-semibold text-gray-900 capitalize">{activeTab}</h2>
          <button
            onClick={() => loadData(activeTab)}
            disabled={loading}
            className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm hover:bg-blue-700 disabled:opacity-50 flex items-center space-x-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span>Refresh</span>
          </button>
        </div>
        
        {renderTable()}
      </div>

      {/* Database Schema Info */}
      <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-blue-900 mb-3">📋 Database Schema</h3>
        <p className="text-blue-800 mb-4">
          Your database schema includes tables for users, students, recruiters, jobs, applications, resumes, companies, colleges, and more.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="bg-white p-4 rounded-lg border border-blue-200">
            <h4 className="font-medium text-blue-900 mb-2">🗄️ Core Tables</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• users, students, recruiters</li>
              <li>• jobs, applications, resumes</li>
              <li>• companies, colleges</li>
            </ul>
          </div>
          <div className="bg-white p-4 rounded-lg border border-blue-200">
            <h4 className="font-medium text-blue-900 mb-2">🔧 Features</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Row Level Security (RLS)</li>
              <li>• Auto-updating timestamps</li>
              <li>• Foreign key constraints</li>
            </ul>
          </div>
          <div className="bg-white p-4 rounded-lg border border-blue-200">
            <h4 className="font-medium text-blue-900 mb-2">📊 Analytics</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Event tracking</li>
              <li>• Job view counts</li>
              <li>• Application metrics</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DatabaseManager