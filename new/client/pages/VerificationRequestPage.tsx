import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useUser } from '@clerk/clerk-react';
import { useRoleAccess } from '@/hooks/useRoleAccess';
import VerificationForm from '@/components/verification/VerificationForm';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

export default function VerificationRequestPage() {
  const { role } = useParams<{ role: 'recruiter' | 'tpo' }>();
  const navigate = useNavigate();
  const { isSignedIn, user } = useUser();
  const { roleData, loading } = useRoleAccess();

  // Check if user is pre-verified for TPO or Recruiter role
  const preVerifiedTPOEmails = import.meta.env.VITE_PRE_VERIFIED_TPO_EMAILS?.split(',') || [];
  const preVerifiedRecruiterEmails = import.meta.env.VITE_PRE_VERIFIED_RECRUITER_EMAILS?.split(',') || [];
  const userEmail = user?.primaryEmailAddress?.emailAddress;
  const isPreVerifiedTPO = role === 'tpo' && userEmail && preVerifiedTPOEmails.includes(userEmail.trim());
  const isPreVerifiedRecruiter = role === 'recruiter' && userEmail && preVerifiedRecruiterEmails.includes(userEmail.trim());

  // Redirect if not signed in
  if (!isSignedIn) {
    navigate('/sign-in');
    return null;
  }

  // Validate role parameter
  if (!role || (role !== 'recruiter' && role !== 'tpo')) {
    navigate('/');
    return null;
  }

  // Redirect pre-verified users directly to their respective dashboards
  useEffect(() => {
    if (!loading && isPreVerifiedTPO) {
      navigate('/tpo', { replace: true });
    } else if (!loading && isPreVerifiedRecruiter) {
      navigate('/recruiter', { replace: true });
    }
  }, [loading, isPreVerifiedTPO, isPreVerifiedRecruiter, navigate]);

  // Show loading while checking role data
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Don't render form for pre-verified users (they will be redirected)
  if (isPreVerifiedTPO || isPreVerifiedRecruiter) {
    return null;
  }

  const handleFormSubmit = () => {
    // Redirect to dashboard or confirmation page after successful submission
    navigate('/student', { 
      state: { 
        message: `Your ${role} verification request has been submitted successfully. You will be notified once it's reviewed.` 
      }
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <Button 
            variant="ghost" 
            onClick={() => navigate(-1)}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <h1 className="text-2xl font-bold">
            {role === 'tpo' ? 'TPO' : 'Recruiter'} Verification Request
          </h1>
          <p className="text-gray-600 mt-1">
            Complete the form below to request {role === 'tpo' ? 'TPO' : 'recruiter'} access.
          </p>
        </div>
      </div>
      
      <div className="py-8">
        <VerificationForm 
          requestedRole={role} 
          onSubmit={handleFormSubmit}
        />
      </div>
    </div>
  );
}