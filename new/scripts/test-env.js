// Test environment variables
console.log('Environment variables test:');
console.log('GEMINI_API_KEY:', process.env.GEMINI_API_KEY ? 'SET' : 'NOT SET');
console.log('SUPABASE_URL:', process.env.SUPABASE_URL ? 'SET' : 'NOT SET');
console.log('SUPABASE_ANON_KEY:', process.env.SUPABASE_ANON_KEY ? 'SET' : 'NOT SET');
console.log('NODE_ENV:', process.env.NODE_ENV);
console.log('Current working directory:', process.cwd());

// Try to load dotenv manually
try {
  const dotenv = await import('dotenv');
  const result = dotenv.config({ path: './.env' });
  console.log('\nManual dotenv load result:', result.error ? result.error.message : 'SUCCESS');
  console.log('GEMINI_API_KEY after manual load:', process.env.GEMINI_API_KEY ? 'SET' : 'NOT SET');
} catch (error) {
  console.error('Error loading dotenv:', error.message);
}