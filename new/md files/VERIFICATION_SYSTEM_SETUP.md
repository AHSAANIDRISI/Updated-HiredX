# Verification System Setup Guide

## Overview
This document provides a comprehensive guide for setting up and configuring the verification system for the placement platform, including pre-verified TPO email configuration and database migration.

## Pre-Verified TPO Emails Configuration

### Current Configuration
The system supports pre-verified TPO emails that bypass the verification process. These emails are configured in the `.env` file:

```env
# Pre-verified TPO emails (comma-separated)
VITE_PRE_VERIFIED_TPO_EMAILS=naeem542005@gmail.com , ffkrehan@gmail.com
```

### How It Works
1. **Automatic Verification**: Users with pre-verified emails are automatically granted TPO access upon signup/login
2. **Bypass Verification Form**: These users skip the verification request process entirely
3. **Immediate Access**: No manual approval required from other TPOs

### Configuration Steps
1. Open the `.env` file in your project root
2. Locate the `VITE_PRE_VERIFIED_TPO_EMAILS` variable
3. Add email addresses separated by commas
4. Restart your development server for changes to take effect

### Example Configuration
```env
# Single email
VITE_PRE_VERIFIED_TPO_EMAILS=admin@college.edu

# Multiple emails
VITE_PRE_VERIFIED_TPO_EMAILS=admin@college.edu,tpo@university.ac.in,placement@institute.org

# With spaces (also valid)
VITE_PRE_VERIFIED_TPO_EMAILS=admin@college.edu , tpo@university.ac.in , placement@institute.org
```

## Database Migration

### Migration File
The verification system requires a database migration to add the necessary tables and columns. Use the migration file:

**File**: `verification-migration-only.sql`

### What the Migration Adds
1. **`verification_status` column** to the `users` table
2. **`verification_requests` table** for handling verification requests
3. **Indexes** for optimal query performance
4. **Row Level Security (RLS) policies** for data protection
5. **Triggers** for automatic status updates
6. **Enum type updates** for notification types

### Migration Steps
1. Copy the contents of `verification-migration-only.sql`
2. Open your Supabase dashboard
3. Navigate to SQL Editor
4. Paste and execute the migration script
5. Verify successful execution

### Database Schema Changes

#### Users Table Updates
```sql
-- Adds verification status column
ALTER TABLE users ADD COLUMN verification_status VARCHAR(20) DEFAULT 'unverified' 
CHECK (verification_status IN ('unverified', 'pending', 'verified', 'rejected'));
```

#### New Verification Requests Table
```sql
CREATE TABLE verification_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    requested_role VARCHAR(20) NOT NULL CHECK (requested_role IN ('recruiter', 'tpo')),
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    -- Additional fields for verification data
    full_name VARCHAR(200) NOT NULL,
    email VARCHAR(255) NOT NULL,
    organization_name VARCHAR(200) NOT NULL,
    -- ... more fields
);
```

## System Components

### Frontend Components
1. **VerificationForm.tsx** - Form for submitting verification requests
2. **VerificationManagementPage.tsx** - TPO interface for managing requests
3. **VerificationStatus.tsx** - Display verification status
4. **ProtectedRoute.tsx** - Route protection based on verification

### Backend Logic
1. **useRoleAccess.tsx** - Hook for role-based access control
2. **Pre-verification logic** - Automatic verification for configured emails
3. **Database triggers** - Automatic status synchronization

## User Flow

### For Pre-Verified TPO Users
1. User signs up/logs in with pre-verified email
2. System automatically sets `user_type` to 'tpo'
3. System sets `verification_status` to 'verified'
4. User gains immediate access to TPO features
5. No verification form is shown

### For Regular Users Requesting TPO Access
1. User attempts to access TPO features
2. System shows verification request form
3. User submits verification details
4. Request is stored with 'pending' status
5. Verified TPOs can approve/reject the request
6. User receives notification of decision
7. Upon approval, user gains TPO access

## Security Features

### Row Level Security (RLS)
- Users can only view/edit their own verification requests
- TPOs can view all requests but only update status
- Admins have full access to all requests

### Data Validation
- Email format validation
- Required field enforcement
- Role-based access checks
- Status transition validation

## Troubleshooting

### Common Issues

#### Pre-Verification Not Working
1. **Check Environment Variable**: Ensure `VITE_PRE_VERIFIED_TPO_EMAILS` is correctly set
2. **Restart Server**: Environment changes require server restart
3. **Clear Browser Cache**: Clear cache and cookies
4. **Sign Out/In**: User needs to sign out and back in to refresh session

#### Database Migration Errors
1. **Enum Type Conflicts**: The migration handles both enum and check constraint types
2. **Existing Tables**: Migration uses `IF NOT EXISTS` to prevent conflicts
3. **Permission Issues**: Ensure proper database permissions

#### Verification Form Still Showing
1. **Email Mismatch**: Verify exact email match (case-sensitive)
2. **Session Cache**: Clear browser data and re-login
3. **Database Status**: Check user's verification_status in database

### Debug Steps
1. Check browser console for errors
2. Verify environment variables are loaded
3. Check database user record
4. Verify migration was applied successfully
5. Test with hard refresh (Cmd+Shift+R)

## Configuration Validation

### Environment Variables Checklist
- [ ] `VITE_PRE_VERIFIED_TPO_EMAILS` is set
- [ ] Emails are comma-separated
- [ ] No syntax errors in email format
- [ ] Development server restarted after changes

### Database Checklist
- [ ] Migration script executed successfully
- [ ] `verification_status` column exists in users table
- [ ] `verification_requests` table created
- [ ] RLS policies are active
- [ ] Triggers are functioning

### Testing Checklist
- [ ] Pre-verified email bypasses verification form
- [ ] Non-pre-verified email shows verification form
- [ ] TPO can approve/reject requests
- [ ] Notifications are sent for status changes
- [ ] Role-based access works correctly

## Support

For additional support or issues:
1. Check the browser console for JavaScript errors
2. Verify database migration completion
3. Test with different browsers
4. Clear all browser data and retry
5. Check server logs for backend errors

---

**Last Updated**: January 2025  
**Version**: 1.0  
**Compatibility**: Supabase, React, TypeScript