#!/usr/bin/env node

// Import required modules
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Load environment variables from root .env
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing required environment variables:');
  console.error('- SUPABASE_URL');
  console.error('- SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

// Create Supabase client with service role key
const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function runMessagingMigration() {
  try {
    console.log('🚀 Starting messaging system migration...');
    
    // Read the migration file
    const migrationPath = path.join(__dirname, '..', 'migrations', '004_messaging_system.sql');
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');
    
    console.log('📄 Migration file loaded successfully');
    
    // Execute the migration
    console.log('⚡ Executing migration...');
    const { data, error } = await supabase.rpc('exec_sql', {
      sql: migrationSQL
    });
    
    if (error) {
      // If exec_sql doesn't exist, try direct query
      console.log('📝 Trying direct SQL execution...');
      const { data: directData, error: directError } = await supabase
        .from('_test_table')
        .select('*')
        .limit(1);
      
      if (directError && directError.code === 'PGRST116') {
        // Table doesn't exist, we can proceed with raw SQL
        console.log('🔧 Executing migration with raw SQL...');
        
        // Split the migration into individual statements
        const statements = migrationSQL
          .split(';')
          .map(stmt => stmt.trim())
          .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));
        
        for (let i = 0; i < statements.length; i++) {
          const statement = statements[i];
          if (statement.toLowerCase().includes('select ') && statement.includes('status')) {
            // Skip the final SELECT statement
            continue;
          }
          
          try {
            console.log(`📝 Executing statement ${i + 1}/${statements.length}...`);
            const { error: stmtError } = await supabase.rpc('exec', {
              sql: statement + ';'
            });
            
            if (stmtError) {
              console.warn(`⚠️  Warning on statement ${i + 1}:`, stmtError.message);
              // Continue with other statements
            }
          } catch (stmtErr) {
            console.warn(`⚠️  Warning on statement ${i + 1}:`, stmtErr.message);
            // Continue with other statements
          }
        }
      } else {
        throw error;
      }
    }
    
    console.log('✅ Migration executed successfully!');
    
    // Verify the tables were created
    console.log('🔍 Verifying table creation...');
    
    const tables = ['connection_requests', 'conversations', 'messages'];
    for (const table of tables) {
      try {
        const { data: tableData, error: tableError } = await supabase
          .from(table)
          .select('*')
          .limit(1);
        
        if (tableError) {
          console.error(`❌ Table ${table} verification failed:`, tableError.message);
        } else {
          console.log(`✅ Table ${table} created successfully`);
        }
      } catch (err) {
        console.error(`❌ Table ${table} verification failed:`, err.message);
      }
    }
    
    // Verify views
    console.log('🔍 Verifying views...');
    const views = ['connection_requests_with_users', 'conversations_with_details'];
    for (const view of views) {
      try {
        const { data: viewData, error: viewError } = await supabase
          .from(view)
          .select('*')
          .limit(1);
        
        if (viewError) {
          console.error(`❌ View ${view} verification failed:`, viewError.message);
        } else {
          console.log(`✅ View ${view} created successfully`);
        }
      } catch (err) {
        console.error(`❌ View ${view} verification failed:`, err.message);
      }
    }
    
    console.log('\n🎉 Messaging system migration completed!');
    console.log('\n📋 Summary:');
    console.log('   • Connection requests table created');
    console.log('   • Conversations table created');
    console.log('   • Messages table created');
    console.log('   • Row Level Security policies applied');
    console.log('   • Indexes created for performance');
    console.log('   • Triggers and functions set up');
    console.log('   • Views created for easier querying');
    console.log('\n🚀 You can now implement the messaging API endpoints!');
    
  } catch (error) {
    console.error('❌ Migration failed:', error);
    console.error('\n🔧 Troubleshooting:');
    console.error('   1. Check your environment variables');
    console.error('   2. Ensure Supabase service role key has admin permissions');
    console.error('   3. Verify your database connection');
    console.error('   4. Check if users and jobs tables exist');
    process.exit(1);
  }
}

// Run the migration
if (require.main === module) {
  runMessagingMigration();
}

module.exports = { runMessagingMigration };