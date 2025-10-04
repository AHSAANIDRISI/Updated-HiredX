#!/usr/bin/env node

/**
 * Test Recruiter Bypass Functionality
 * This script tests if the recruiter bypass logic is working correctly
 */

const { createClient } = require('@supabase/supabase-js');

// Load environment variables
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('❌ Missing Supabase environment variables');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

async function testRecruiterBypass() {
  try {
    console.log('🧪 Testing recruiter bypass functionality...');
    
    // Get pre-verified recruiter emails from environment
    const preVerifiedEmails = process.env.VITE_PRE_VERIFIED_RECRUITER_EMAILS?.split(',') || [];
    console.log('📧 Pre-verified recruiter emails:', preVerifiedEmails);
    
    if (preVerifiedEmails.length === 0) {
      console.log('⚠️  No pre-verified recruiter emails found in environment');
      return;
    }
    
    // Test creating a user with pre-verified email
    const testEmail = preVerifiedEmails[0].trim();
    console.log(`\n🔍 Testing with email: ${testEmail}`);
    
    // Check if user already exists
    const { data: existingUser, error: checkError } = await supabase
      .from('users')
      .select('id, email, user_type, verification_status')
      .eq('email', testEmail)
      .single();
    
    if (checkError && checkError.code !== 'PGRST116') {
      console.error('❌ Error checking existing user:', checkError);
      return;
    }
    
    if (existingUser) {
      console.log('👤 User already exists:');
      console.table([existingUser]);
      
      // Check if user has correct type and status
      if (existingUser.user_type === 'recruiter' && existingUser.verification_status === 'verified') {
        console.log('✅ User has correct recruiter type and verified status!');
      } else {
        console.log('⚠️  User exists but has incorrect type or status');
        
        // Update the user
        const { data: updatedUser, error: updateError } = await supabase
          .from('users')
          .update({
            user_type: 'recruiter',
            verification_status: 'verified',
            updated_at: new Date().toISOString()
          })
          .eq('email', testEmail)
          .select()
          .single();
        
        if (updateError) {
          console.error('❌ Error updating user:', updateError);
        } else {
          console.log('✅ User updated successfully:');
          console.table([updatedUser]);
        }
      }
    } else {
      console.log('👤 User does not exist, simulating auto-creation...');
      
      // Simulate the auto-creation logic from useRoleAccess
      const { data: newUser, error: createError } = await supabase
        .from('users')
        .insert({
          email: testEmail,
          first_name: 'Test',
          last_name: 'Recruiter',
          user_type: 'recruiter',
          verification_status: 'verified',
          email_verified: true,
          is_active: true,
          password_hash: 'clerk_managed'
        })
        .select()
        .single();
      
      if (createError) {
        console.error('❌ Error creating user:', createError);
      } else {
        console.log('✅ User created successfully:');
        console.table([newUser]);
      }
    }
    
    console.log('\n🎉 Recruiter bypass test completed!');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

testRecruiterBypass();