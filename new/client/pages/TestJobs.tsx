import { useState, useEffect } from 'react';
import { DatabaseService } from '@/lib/database';
import type { Job } from '@/types/database';

export default function TestJobs() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [rawResponse, setRawResponse] = useState<any>(null);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        console.log('🔍 Testing DatabaseService.getJobs()...');
        const response = await DatabaseService.getJobs(1, 10);
        console.log('📊 Raw response:', response);
        setRawResponse(response);
        setJobs(response.data || []);
        setError(null);
      } catch (err) {
        console.error('❌ Error:', err);
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, []);

  if (loading) {
    return <div className="p-8">Loading jobs...</div>;
  }

  if (error) {
    return <div className="p-8 text-red-500">Error: {error}</div>;
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Jobs Test Page</h1>
      
      <div className="mb-6">
        <h2 className="text-lg font-semibold mb-2">Raw Response:</h2>
        <pre className="bg-gray-100 p-4 rounded text-sm overflow-auto">
          {JSON.stringify(rawResponse, null, 2)}
        </pre>
      </div>

      <div className="mb-6">
        <h2 className="text-lg font-semibold mb-2">Jobs Found: {jobs.length}</h2>
        {jobs.length === 0 ? (
          <p>No jobs found</p>
        ) : (
          <div className="space-y-4">
            {jobs.map((job, index) => (
              <div key={job.id || index} className="border p-4 rounded">
                <h3 className="font-semibold">{job.title}</h3>
                <p className="text-gray-600">Company: {job.company?.name || 'Unknown'}</p>
                <p className="text-gray-600">Location: {job.location || 'Not specified'}</p>
                <p className="text-gray-600">Description: {job.description}</p>
                <p className="text-gray-600">Created: {job.created_at}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}