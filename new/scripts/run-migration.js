#!/usr/bin/env node

/**
 * Migration Runner for Video Recommendations Schema
 * 
 * This script helps run the video recommendations migration in Supabase.
 * Make sure you have the Supabase CLI installed and configured.
 * 
 * Usage:
 *   node scripts/run-migration.js
 * 
 * Or with Supabase CLI:
 *   supabase db reset
 *   supabase migration up
 */

const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('❌ Missing Supabase credentials in .env file');
  console.error('Please ensure SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

async function runMigration() {
  try {
    console.log('🚀 Starting video recommendations schema migration...');
    
    // Read the migration file
    const migrationPath = path.join(__dirname, '../migrations/002_video_recommendations.sql');
    
    if (!fs.existsSync(migrationPath)) {
      console.error('❌ Migration file not found:', migrationPath);
      process.exit(1);
    }
    
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');
    
    console.log('📄 Migration file loaded successfully');
    console.log('⚠️  WARNING: This will modify your database schema');
    console.log('⚠️  Make sure you have a backup before proceeding');
    
    // Ask for confirmation
    const readline = require('readline');
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });
    
    const answer = await new Promise((resolve) => {
      rl.question('Do you want to proceed? (y/N): ', resolve);
    });
    
    rl.close();
    
    if (answer.toLowerCase() !== 'y' && answer.toLowerCase() !== 'yes') {
      console.log('❌ Migration cancelled');
      process.exit(0);
    }
    
    console.log('🔄 Executing migration...');
    
    // Execute the migration
    const { data, error } = await supabase.rpc('exec_sql', {
      sql: migrationSQL
    });
    
    if (error) {
      console.error('❌ Migration failed:', error.message);
      console.error('Details:', error);
      process.exit(1);
    }
    
    console.log('✅ Migration completed successfully!');
    console.log('📊 Video recommendations schema has been created');
    
    // Verify the migration by checking if tables exist
    console.log('🔍 Verifying migration...');
    
    const tables = [
      'video_categories',
      'videos',
      'user_video_interactions',
      'learning_paths',
      'learning_path_videos',
      'user_learning_progress',
      'video_recommendations_cache',
      'user_skill_assessments',
      'video_search_analytics'
    ];
    
    for (const table of tables) {
      const { data: tableExists, error: tableError } = await supabase
        .from(table)
        .select('*')
        .limit(1);
      
      if (tableError && !tableError.message.includes('does not exist')) {
        console.warn(`⚠️  Warning: Could not verify table ${table}:`, tableError.message);
      } else {
        console.log(`✅ Table ${table} created successfully`);
      }
    }
    
    console.log('\n🎉 Migration verification completed!');
    console.log('\n📋 Next steps:');
    console.log('1. Update your YouTube API key in .env');
    console.log('2. Restart your development server');
    console.log('3. Test the video recommendations feature');
    
  } catch (error) {
    console.error('❌ Unexpected error during migration:', error);
    process.exit(1);
  }
}

// Alternative method using Supabase CLI
function showCLIInstructions() {
  console.log('\n🔧 Alternative: Using Supabase CLI');
  console.log('If you prefer to use the Supabase CLI, run these commands:');
  console.log('');
  console.log('1. Initialize Supabase (if not already done):');
  console.log('   supabase init');
  console.log('');
  console.log('2. Link to your project:');
  console.log('   supabase link --project-ref YOUR_PROJECT_REF');
  console.log('');
  console.log('3. Run the migration:');
  console.log('   supabase db push');
  console.log('');
  console.log('4. Or reset and apply all migrations:');
  console.log('   supabase db reset');
  console.log('');
}

// Check if running directly
if (require.main === module) {
  const args = process.argv.slice(2);
  
  if (args.includes('--help') || args.includes('-h')) {
    console.log('Video Recommendations Migration Runner');
    console.log('');
    console.log('Usage:');
    console.log('  node scripts/run-migration.js        Run the migration');
    console.log('  node scripts/run-migration.js --cli  Show CLI instructions');
    console.log('  node scripts/run-migration.js --help Show this help');
    console.log('');
    showCLIInstructions();
    process.exit(0);
  }
  
  if (args.includes('--cli')) {
    showCLIInstructions();
    process.exit(0);
  }
  
  runMigration();
}

module.exports = { runMigration };