// Debug script to check jobs in database
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Supabase credentials from environment
const supabaseUrl = process.env.VITE_SUPABASE_URL || 'https://pkwurhgfoqmmucedgtik.supabase.co';
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBrd3VyaGdmb3FtbXVjZWRndGlrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY5MDU5OTUsImV4cCI6MjA3MjQ4MTk5NX0.nIs0SL_8RBBkMSBPkQH0hsQi40qWqJPclK4YtTcePDc';

const supabase = createClient(supabaseUrl, supabaseKey);

async function debugJobs() {
  try {
    console.log('🔍 Checking jobs in database...');
    
    // Check if jobs table exists and get all jobs
    const { data: jobs, error, count } = await supabase
      .from('jobs')
      .select(`
        *,
        company:companies(*),
        recruiter:recruiters(*)
      `, { count: 'exact' })
      .eq('is_active', true)
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('❌ Error fetching jobs:', error);
      return;
    }
    
    console.log(`✅ Found ${count || 0} active jobs in database`);
    
    if (jobs && jobs.length > 0) {
      console.log('📋 Jobs found:');
      jobs.forEach((job, index) => {
        console.log(`${index + 1}. ${job.title} at ${job.company?.name || 'Unknown Company'}`);
        console.log(`   Location: ${job.location || 'Not specified'}`);
        console.log(`   Created: ${job.created_at}`);
        console.log('---');
      });
    } else {
      console.log('📭 No jobs found in database');
      
      // Check if companies exist
      const { data: companies, error: compError } = await supabase
        .from('companies')
        .select('*')
        .limit(5);
        
      if (compError) {
        console.error('❌ Error checking companies:', compError);
      } else {
        console.log(`📊 Found ${companies?.length || 0} companies in database`);
      }
    }
    
  } catch (err) {
    console.error('💥 Unexpected error:', err);
  }
}

debugJobs();