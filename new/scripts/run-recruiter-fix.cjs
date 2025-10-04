#!/usr/bin/env node

/**
 * Recruiter Fix Script
 * Executes the fix-pre-verified-recruiter-users.sql script
 */

const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

// Load environment variables
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('❌ Missing Supabase environment variables');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

async function runRecruiterFix() {
  try {
    console.log('🔧 Running recruiter fix script...');
    
    // Update users with pre-verified recruiter emails
    const { data, error } = await supabase
      .from('users')
      .update({
        user_type: 'recruiter',
        verification_status: 'verified',
        updated_at: new Date().toISOString()
      })
      .in('email', ['recruiter1@techcorp.com', 'recruiter2@innovate.com'])
      .neq('user_type', 'recruiter')
      .select();

    if (error) {
      console.error('❌ Error updating users:', error);
      return;
    }

    console.log('✅ Updated users:', data);
    
    // Verify the update
    const { data: verifyData, error: verifyError } = await supabase
      .from('users')
      .select('email, user_type, verification_status, updated_at')
      .in('email', ['recruiter1@techcorp.com', 'recruiter2@innovate.com']);

    if (verifyError) {
      console.error('❌ Error verifying update:', verifyError);
      return;
    }

    console.log('📋 Verification results:');
    console.table(verifyData);
    console.log('🎉 Pre-verified recruiter users updated successfully!');
    
  } catch (error) {
    console.error('❌ Script failed:', error);
  }
}

runRecruiterFix();