# 🎯 HiredX Platform - Judge Quick Start Guide

## ⚡ 5-Minute Setup for Judges

### 1. Prerequisites Check
- ✅ Node.js installed
- ✅ Supabase account (free tier works)
- ✅ Project already has dependencies installed

### 2. Database Setup (2 minutes)
1. Create new Supabase project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** in your Supabase dashboard
3. Run these scripts **in order**:
   - Copy/paste `scripts/minimal-supabase-setup.sql` → **Run**
   - Copy/paste `scripts/add-demo-data.sql` → **Run**
4. Get your credentials from **Settings** → **API**:
   - Project URL
   - anon public key
5. Update `.env` file with your Supabase credentials

### 3. Start & Verify (1 minute)
```bash
# Start the application
npm run dev

# In another terminal, verify everything works
npm run verify
```

### 4. Demo the Platform
**Visit:** http://localhost:8082

**Demo Credentials:**
- **Student:** `student@demo.com` / `demo123`
- **Recruiter:** `recruiter@demo.com` / `demo123`

---

## 🔍 What to Test

### Core Features
- ✅ User registration and login
- ✅ Student dashboard and profile management
- ✅ Job browsing and applications
- ✅ Recruiter job posting
- ✅ Real-time data persistence

### Technical Verification
- ✅ Database connectivity
- ✅ API endpoints responding
- ✅ Authentication flow
- ✅ Data persistence

---

## 🚨 Troubleshooting

### If verification fails:
1. **Database issues:** Re-run the SQL scripts in Supabase
2. **Connection issues:** Check `.env` file credentials
3. **Server issues:** Restart with `npm run dev`
4. **Still stuck:** Run `npm run verify-db` for detailed diagnostics

### Quick Fixes:
```bash
# Check if server is running
curl http://localhost:8082/api/ping

# Verify database connection only
npm run verify-db

# Full system verification
npm run verify
```

---

## 📊 Expected Results

When everything is working:
- ✅ All verification tests pass
- ✅ Login/signup works with demo accounts
- ✅ Students can browse and apply to jobs
- ✅ Recruiters can post and manage jobs
- ✅ Data persists between sessions
- ✅ All API endpoints respond correctly

---

## 🎯 Key Evaluation Points

1. **Database Design:** Complete schema with proper relationships
2. **Authentication:** Secure login/signup with role-based access
3. **API Architecture:** RESTful endpoints with proper error handling
4. **Frontend:** Responsive React interface with modern UX
5. **Data Flow:** Real-time updates and persistent storage
6. **Code Quality:** Clean, maintainable TypeScript codebase

---

**⏱️ Total setup time: ~5 minutes**  
**🎯 Ready for comprehensive demo and evaluation**