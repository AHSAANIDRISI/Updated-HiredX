import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useRequireRole } from '@/hooks/useRoleAccess';
import VerificationManagement from '@/components/verification/VerificationManagement';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Shield } from 'lucide-react';

export default function VerificationManagementPage() {
  const navigate = useNavigate();
  const { hasAccess, needsVerification, loading, userType } = useRequireRole('tpo');

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (needsVerification) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-md mx-auto text-center">
          <Shield className="h-16 w-16 mx-auto mb-4 text-yellow-500" />
          <h1 className="text-2xl font-bold mb-2">Verification Required</h1>
          <p className="text-muted-foreground mb-4">
            Your TPO account needs to be verified before you can manage verifications.
          </p>
          <div className="space-y-2">
            <Button onClick={() => navigate('/verification/tpo')}>
              Complete Verification
            </Button>
            <Button variant="outline" onClick={() => navigate('/')}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Dashboard
            </Button>
          </div>
        </div>
      </div>
    );
  }
  
  if (!hasAccess) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-md mx-auto text-center">
          <Shield className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
          <h1 className="text-2xl font-bold mb-2">Access Denied</h1>
          <p className="text-muted-foreground mb-4">
            You don't have permission to access this page. Only verified TPO users can manage verifications.
          </p>
          <Button onClick={() => navigate(`/${userType || 'student'}`)}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/tpo')}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
          <div className="flex items-center gap-2">
            <Shield className="h-6 w-6 text-blue-600" />
            <h1 className="text-2xl font-bold">Verification Management</h1>
          </div>
          <p className="text-gray-600 mt-1">
            Review and manage verification requests for recruiters and TPOs.
          </p>
        </div>
      </div>
      
      <div className="py-8">
        <VerificationManagement />
      </div>
    </div>
  );
}