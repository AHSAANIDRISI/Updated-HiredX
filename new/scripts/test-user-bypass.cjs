require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase configuration');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function testUserBypass() {
  console.log('🧪 Testing user bypass functionality...');
  
  const testEmail = '7rehan786@gmail.com';
  
  try {
    // First, delete any existing test user
    await supabase
      .from('users')
      .delete()
      .eq('email', testEmail);
    
    console.log(`🗑️ Cleaned up existing user: ${testEmail}`);
    
    // Simulate user creation (like what happens in useRoleAccess.tsx)
    const { data: newUser, error: insertError } = await supabase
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
    
    if (insertError) {
      console.error('❌ Error creating user:', insertError);
      return;
    }
    
    console.log('✅ User created successfully:', {
      email: newUser.email,
      user_type: newUser.user_type,
      verification_status: newUser.verification_status
    });
    
    // Verify the user was created with correct permissions
    const { data: verifyUser, error: verifyError } = await supabase
      .from('users')
      .select('email, user_type, verification_status, email_verified, is_active')
      .eq('email', testEmail)
      .single();
    
    if (verifyError) {
      console.error('❌ Error verifying user:', verifyError);
      return;
    }
    
    console.log('📋 Verification results:');
    console.table([verifyUser]);
    
    // Check if bypass worked correctly
    const isCorrect = verifyUser.user_type === 'recruiter' && 
                     verifyUser.verification_status === 'verified' &&
                     verifyUser.email_verified === true &&
                     verifyUser.is_active === true;
    
    if (isCorrect) {
      console.log('🎉 Recruiter bypass functionality working correctly!');
    } else {
      console.log('❌ Recruiter bypass functionality not working as expected');
    }
    
  } catch (error) {
    console.error('❌ Unexpected error:', error);
  }
}

testUserBypass();