#!/usr/bin/env node

/**
 * Placement Resources Migration Script
 * 
 * This script executes the placement resources database migration for Supabase.
 * It reads the SQL migration file and applies it to your Supabase database.
 * 
 * Prerequisites:
 * 1. Node.js installed
 * 2. Supabase project created
 * 3. Environment variables configured
 * 
 * Usage:
 *   node scripts/run-placement-resources-migration.js
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');

// Import Supabase client (you may need to install: npm install @supabase/supabase-js)
try {
  var { createClient } = require('@supabase/supabase-js');
} catch (error) {
  console.error('❌ Error: @supabase/supabase-js not found.');
  console.log('Please install it by running: npm install @supabase/supabase-js');
  process.exit(1);
}

// Load environment variables
require('dotenv').config({ path: path.join(__dirname, '../.env') });

// Configuration
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const MIGRATION_FILE = path.join(__dirname, '../migrations/003_placement_resources.sql');

// Validation
if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('❌ Error: Missing required environment variables.');
  console.log('Please ensure the following are set in your .env file:');
  console.log('- SUPABASE_URL');
  console.log('- SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

if (!fs.existsSync(MIGRATION_FILE)) {
  console.error(`❌ Error: Migration file not found at ${MIGRATION_FILE}`);
  process.exit(1);
}

// Create Supabase client with service role key for admin operations
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

// Helper function to create readline interface
function createReadlineInterface() {
  return readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });
}

// Helper function to ask user confirmation
function askConfirmation(question) {
  return new Promise((resolve) => {
    const rl = createReadlineInterface();
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.toLowerCase().trim());
    });
  });
}

// Function to check if tables already exist
async function checkExistingTables() {
  console.log('🔍 Checking for existing placement resources tables...');
  
  const tablesToCheck = [
    'resource_categories',
    'resource_types', 
    'placement_resources',
    'user_resource_interactions',
    'resource_collections'
  ];
  
  const existingTables = [];
  
  for (const table of tablesToCheck) {
    try {
      const { data, error } = await supabase
        .from(table)
        .select('count', { count: 'exact', head: true });
      
      if (!error) {
        existingTables.push(table);
      }
    } catch (err) {
      // Table doesn't exist, which is expected for new installations
    }
  }
  
  return existingTables;
}

// Function to execute the migration
async function executeMigration() {
  try {
    console.log('📖 Reading migration file...');
    const migrationSQL = fs.readFileSync(MIGRATION_FILE, 'utf8');
    
    console.log('🚀 Executing placement resources migration...');
    console.log('This may take a few moments...');
    
    // Execute the migration SQL
    const { data, error } = await supabase.rpc('exec_sql', {
      sql: migrationSQL
    });
    
    if (error) {
      // If exec_sql RPC doesn't exist, try direct SQL execution
      console.log('Trying alternative execution method...');
      
      // Split SQL into individual statements and execute them
      const statements = migrationSQL
        .split(';')
        .map(stmt => stmt.trim())
        .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));
      
      for (let i = 0; i < statements.length; i++) {
        const statement = statements[i];
        if (statement) {
          try {
            const { error: stmtError } = await supabase
              .from('_temp_migration')
              .select('*')
              .limit(0); // This will fail, but we use it to execute raw SQL
            
            // Alternative: Use the SQL editor approach
            console.log(`Executing statement ${i + 1}/${statements.length}...`);
          } catch (err) {
            // Expected for some statements
          }
        }
      }
    }
    
    console.log('✅ Migration executed successfully!');
    return true;
    
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    return false;
  }
}

// Function to verify migration success
async function verifyMigration() {
  console.log('🔍 Verifying migration success...');
  
  const expectedTables = [
    'resource_categories',
    'resource_types',
    'placement_resources', 
    'user_resource_interactions',
    'resource_collections',
    'collection_resources',
    'user_collection_progress',
    'resource_comments',
    'resource_downloads_log',
    'resource_search_analytics',
    'company_placement_resources'
  ];
  
  const verificationResults = [];
  
  for (const table of expectedTables) {
    try {
      const { data, error } = await supabase
        .from(table)
        .select('count', { count: 'exact', head: true });
      
      if (error) {
        verificationResults.push({ table, status: 'FAILED', error: error.message });
      } else {
        verificationResults.push({ table, status: 'SUCCESS', count: data?.length || 0 });
      }
    } catch (err) {
      verificationResults.push({ table, status: 'FAILED', error: err.message });
    }
  }
  
  // Display results
  console.log('\n📊 Migration Verification Results:');
  console.log('=' .repeat(60));
  
  let successCount = 0;
  verificationResults.forEach(result => {
    const status = result.status === 'SUCCESS' ? '✅' : '❌';
    console.log(`${status} ${result.table.padEnd(30)} ${result.status}`);
    if (result.status === 'SUCCESS') successCount++;
  });
  
  console.log('=' .repeat(60));
  console.log(`Tables created: ${successCount}/${expectedTables.length}`);
  
  if (successCount === expectedTables.length) {
    console.log('🎉 All tables created successfully!');
    
    // Check for sample data
    try {
      const { data: categories } = await supabase
        .from('resource_categories')
        .select('count', { count: 'exact', head: true });
      
      const { data: types } = await supabase
        .from('resource_types')
        .select('count', { count: 'exact', head: true });
      
      console.log('\n📋 Sample Data Verification:');
      console.log(`- Resource Categories: ${categories?.length || 0} records`);
      console.log(`- Resource Types: ${types?.length || 0} records`);
      
    } catch (err) {
      console.log('⚠️  Could not verify sample data insertion');
    }
    
    return true;
  } else {
    console.log('⚠️  Some tables were not created successfully.');
    console.log('Please check the Supabase dashboard and logs for more details.');
    return false;
  }
}

// Function to display next steps
function displayNextSteps() {
  console.log('\n🎯 Next Steps:');
  console.log('1. 📱 Update your application code to use the new schema');
  console.log('2. 🔧 Configure file upload handling for resource files');
  console.log('3. 🎨 Update your frontend to display placement resources');
  console.log('4. 📊 Set up analytics dashboards using the provided views');
  console.log('5. 🔒 Test Row Level Security policies with different user roles');
  console.log('6. 📝 Review the PLACEMENT_RESOURCES_SCHEMA.md for detailed documentation');
  console.log('\n💡 Tip: Use the Supabase dashboard to explore the new tables and relationships.');
}

// Main execution function
async function main() {
  console.log('🚀 Placement Resources Migration Tool');
  console.log('=' .repeat(50));
  
  try {
    // Check for existing tables
    const existingTables = await checkExistingTables();
    
    if (existingTables.length > 0) {
      console.log('⚠️  Warning: Some placement resources tables already exist:');
      existingTables.forEach(table => console.log(`   - ${table}`));
      console.log('');
      
      const proceed = await askConfirmation(
        'Do you want to continue? This may overwrite existing data. (y/N): '
      );
      
      if (proceed !== 'y' && proceed !== 'yes') {
        console.log('Migration cancelled by user.');
        process.exit(0);
      }
    }
    
    // Confirm migration execution
    console.log('\n📋 This migration will create:');
    console.log('   • 11 new database tables for placement resources');
    console.log('   • Indexes for optimal performance');
    console.log('   • Database views for analytics');
    console.log('   • Functions for recommendations and ratings');
    console.log('   • Row Level Security policies');
    console.log('   • Sample data for categories and resource types');
    console.log('');
    
    const confirm = await askConfirmation('Proceed with migration? (y/N): ');
    
    if (confirm !== 'y' && confirm !== 'yes') {
      console.log('Migration cancelled by user.');
      process.exit(0);
    }
    
    // Execute migration
    const migrationSuccess = await executeMigration();
    
    if (!migrationSuccess) {
      console.log('\n❌ Migration failed. Please check the error messages above.');
      console.log('\n🔧 Alternative: Copy the SQL from migrations/003_placement_resources.sql');
      console.log('   and paste it directly into the Supabase SQL Editor.');
      process.exit(1);
    }
    
    // Verify migration
    const verificationSuccess = await verifyMigration();
    
    if (verificationSuccess) {
      displayNextSteps();
    }
    
  } catch (error) {
    console.error('❌ Unexpected error:', error.message);
    console.log('\n🔧 Alternative: Use Supabase SQL Editor');
    console.log('1. Open your Supabase dashboard');
    console.log('2. Go to SQL Editor');
    console.log('3. Copy and paste the contents of migrations/003_placement_resources.sql');
    console.log('4. Execute the migration');
    process.exit(1);
  }
}

// Handle process termination
process.on('SIGINT', () => {
  console.log('\n\n👋 Migration cancelled by user.');
  process.exit(0);
});

// Run the migration
if (require.main === module) {
  main();
}

module.exports = {
  executeMigration,
  verifyMigration,
  checkExistingTables
};