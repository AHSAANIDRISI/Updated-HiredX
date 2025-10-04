#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
config({ path: path.join(__dirname, '../.env') });

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('❌ Missing Supabase credentials in .env file');
  console.error('Please ensure SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

async function setupDatabase() {
  try {
    console.log('🚀 Setting up database schema...');
    
    // Read the init database file
    const initPath = path.join(__dirname, 'init-database.sql');
    
    if (!fs.existsSync(initPath)) {
      console.error('❌ Init database file not found:', initPath);
      process.exit(1);
    }
    
    const initSQL = fs.readFileSync(initPath, 'utf8');
    
    console.log('📄 Database schema file loaded successfully');
    console.log('\n⚠️  Please run the following SQL in your Supabase SQL Editor:');
    console.log('\n' + '='.repeat(80));
    console.log(initSQL);
    console.log('='.repeat(80));
    console.log('\n📋 Copy the SQL above and paste it into your Supabase SQL Editor');
    console.log('🌐 Go to: https://supabase.com/dashboard/project/pkwurhgfoqmmucedgtik/sql');
    console.log('\n✅ After running the SQL, your database will be ready!');
    
  } catch (error) {
    console.error('❌ Error reading database file:', error.message);
    process.exit(1);
  }
}

setupDatabase();