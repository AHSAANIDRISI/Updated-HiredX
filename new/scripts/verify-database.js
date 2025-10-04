#!/usr/bin/env node

// Database Verification Script for Judges
// Run with: node scripts/verify-database.js

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase configuration in .env file');
  console.log('Please ensure SUPABASE_URL and SUPABASE_ANON_KEY are set');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function verifyDatabase() {
  console.log('🔍 Verifying HiredX Database Setup...');
  console.log('=' .repeat(50));

  try {
    // Test 1: Connection test
    console.log('1. Testing database connection...');
    const { data: testData, error: testError } = await supabase
      .from('_test_table')
      .select('*')
      .limit(1);
    
    if (testError) {
      console.log('❌ Connection test failed:', testError.message);
      return false;
    }
    console.log('✅ Database connection successful');

    // Test 2: Check core tables
    console.log('\n2. Checking core tables...');
    const tables = ['users', 'companies', 'jobs', 'students', 'recruiters', 'applications'];
    
    for (const table of tables) {
      const { count, error } = await supabase
        .from(table)
        .select('*', { count: 'exact', head: true });
      
      if (error) {
        console.log(`❌ Table '${table}' not found or accessible`);
        return false;
      }
      console.log(`✅ Table '${table}' exists (${count} records)`);
    }

    // Test 3: Check sample data
    console.log('\n3. Verifying sample data...');
    
    const { data: users, error: usersError } = await supabase
      .from('users')
      .select('email, user_type')
      .limit(5);
    
    if (usersError || !users || users.length === 0) {
      console.log('❌ No sample users found');
      return false;
    }
    
    console.log('✅ Sample users found:');
    users.forEach(user => {
      console.log(`   - ${user.email} (${user.user_type})`);
    });

    // Test 4: Check companies and jobs
    const { data: companies } = await supabase
      .from('companies')
      .select('name')
      .limit(3);
    
    const { data: jobs } = await supabase
      .from('jobs')
      .select('title, job_type')
      .limit(3);
    
    if (companies && companies.length > 0) {
      console.log('\n✅ Sample companies:');
      companies.forEach(company => {
        console.log(`   - ${company.name}`);
      });
    }
    
    if (jobs && jobs.length > 0) {
      console.log('\n✅ Sample jobs:');
      jobs.forEach(job => {
        console.log(`   - ${job.title} (${job.job_type})`);
      });
    }

    console.log('\n' + '=' .repeat(50));
    console.log('🎉 Database verification completed successfully!');
    console.log('✅ All core tables are present and accessible');
    console.log('✅ Sample data is loaded and ready for demo');
    console.log('✅ The application should work correctly for judges');
    
    return true;

  } catch (error) {
    console.error('❌ Verification failed:', error.message);
    return false;
  }
}

// Run verification
verifyDatabase().then(success => {
  if (!success) {
    console.log('\n📋 Next steps:');
    console.log('1. Ensure you have run the minimal-supabase-setup.sql script');
    console.log('2. Check your .env file has correct Supabase credentials');
    console.log('3. Verify your Supabase project is active and accessible');
    process.exit(1);
  }
}).catch(error => {
  console.error('❌ Script execution failed:', error);
  process.exit(1);
});