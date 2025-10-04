#!/usr/bin/env node

/**
 * Clerk API Key Verification Script
 * Run this after updating your Clerk keys to verify they work
 * Usage: node verify-clerk-fix.js
 */

require('dotenv').config();

const CLERK_SECRET_KEY = process.env.CLERK_SECRET_KEY;
const VITE_CLERK_PUBLISHABLE_KEY = process.env.VITE_CLERK_PUBLISHABLE_KEY;

console.log('🔍 Verifying Clerk API Keys...');
console.log('=' .repeat(50));

// Check if keys are set
if (!CLERK_SECRET_KEY) {
  console.log('❌ CLERK_SECRET_KEY is not set in .env file');
  process.exit(1);
}

if (!VITE_CLERK_PUBLISHABLE_KEY) {
  console.log('❌ VITE_CLERK_PUBLISHABLE_KEY is not set in .env file');
  process.exit(1);
}

// Check key formats
if (!CLERK_SECRET_KEY.startsWith('sk_')) {
  console.log('❌ CLERK_SECRET_KEY should start with "sk_"');
  process.exit(1);
}

if (!VITE_CLERK_PUBLISHABLE_KEY.startsWith('pk_')) {
  console.log('❌ VITE_CLERK_PUBLISHABLE_KEY should start with "pk_"');
  process.exit(1);
}

console.log('✅ Environment variables are set correctly');
console.log(`📋 Publishable Key: ${VITE_CLERK_PUBLISHABLE_KEY.substring(0, 20)}...`);
console.log(`🔐 Secret Key: ${CLERK_SECRET_KEY.substring(0, 20)}...`);
console.log('');

// Test API connectivity
console.log('🌐 Testing Clerk API connectivity...');

fetch('https://api.clerk.com/v1/users', {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${CLERK_SECRET_KEY}`,
    'Content-Type': 'application/json'
  }
})
.then(response => {
  console.log(`📡 API Response Status: ${response.status} ${response.statusText}`);
  
  if (response.status === 200) {
    console.log('✅ SUCCESS: Clerk API keys are valid and working!');
    console.log('🎉 You can now run your application and TestSprite tests');
    console.log('');
    console.log('Next steps:');
    console.log('1. Restart your development server: npm run dev');
    console.log('2. Test authentication in your app');
    console.log('3. Re-run TestSprite tests to verify all issues are resolved');
  } else if (response.status === 401) {
    console.log('❌ FAILED: Invalid Clerk Secret Key');
    console.log('🔧 Please check your CLERK_SECRET_KEY in the .env file');
    console.log('📖 Refer to CRITICAL_FIX_GUIDE.md for instructions');
  } else {
    console.log(`❌ FAILED: Unexpected response (${response.status})`);
    console.log('🔧 Please check your Clerk configuration');
  }
})
.catch(error => {
  console.log('❌ FAILED: Network error connecting to Clerk API');
  console.log('Error:', error.message);
  console.log('🔧 Please check your internet connection and try again');
});