# Minimal Supabase Setup for HiredX Platform Demo

## Quick Setup Instructions for Judges

### 1. Create Supabase Project
1. Go to [supabase.com](https://supabase.com)
2. Create a new project
3. Wait for project initialization (2-3 minutes)

### 2. Run Database Scripts
1. In your Supabase dashboard, go to **SQL Editor**
2. **First**, copy and paste the contents of `scripts/minimal-supabase-setup.sql`
3. Click **Run** to execute the script
4. **Then**, copy and paste the contents of `scripts/add-demo-data.sql`
5. Click **Run** to add demo users and data

### 3. Get Database Credentials
1. Go to **Settings** → **API**
2. Copy the following values:
   - `Project URL` (SUPABASE_URL)
   - `anon public` key (SUPABASE_ANON_KEY)
   - `service_role secret` key (SUPABASE_SERVICE_ROLE_KEY)

### 4. Update Environment Variables
Create/update `.env` file in the project root:
```env
SUPABASE_URL=your_project_url_here
SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
```

### 5. Verify Setup
**Option A: Run verification script**
```bash
node scripts/verify-database.js
```

**Option B: Run these queries in Supabase SQL Editor**
```sql
-- Check test table
SELECT * FROM _test_table;

-- Check sample data
SELECT COUNT(*) as user_count FROM users;
SELECT COUNT(*) as company_count FROM companies;
SELECT COUNT(*) as job_count FROM jobs;

-- View demo credentials
SELECT email, user_type, 'demo123' as password FROM users WHERE email LIKE '%@demo.com';
```

### 6. Test Application
1. Start the development server: `npm run dev`
2. Visit `http://localhost:8082`
3. Try logging in with demo credentials:
   - **Student**: `student@demo.com` / `demo123`
   - **Recruiter**: `recruiter@demo.com` / `demo123`

## What This Setup Includes

✅ **Core Tables**: users, students, recruiters, companies, jobs, applications
✅ **Authentication**: Row Level Security policies
✅ **Sample Data**: Demo users, companies, and jobs
✅ **Connection Test**: `_test_table` for verification
✅ **Essential Indexes**: For basic performance

## Expected Results
- Database connection should work immediately
- Login/signup functionality should be operational
- Basic job browsing and application features should work
- All API endpoints should respond correctly

## Troubleshooting
- If connection fails, double-check environment variables
- Ensure Supabase project is fully initialized
- Verify RLS policies are enabled in Supabase dashboard

---
*This minimal setup provides core functionality for hackathon demonstration while keeping complexity low for quick judge verification.*