import React from 'react';
import { useRoleAccess } from '@/hooks/useRoleAccess';
import { Button } from '@/components/ui/button';
import Preloader from '@/components/ui/Preloader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Shield, CheckCircle, Clock, XCircle, AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '@clerk/clerk-react';

interface VerificationStatusProps {
  targetRole?: 'recruiter' | 'tpo';
  showActions?: boolean;
}

export default function VerificationStatus({ targetRole, showActions = true }: VerificationStatusProps) {
  const { roleData, loading, refreshRoleData } = useRoleAccess();
  const { user } = useUser();
  const navigate = useNavigate();

  // Check if user is pre-verified TPO or Recruiter
  const preVerifiedTPOEmails = import.meta.env.VITE_PRE_VERIFIED_TPO_EMAILS?.split(',') || [];
  const preVerifiedRecruiterEmails = import.meta.env.VITE_PRE_VERIFIED_RECRUITER_EMAILS?.split(',') || [];
  const userEmail = user?.primaryEmailAddress?.emailAddress;
  const isPreVerifiedTPO = roleData?.userType === 'tpo' && userEmail && preVerifiedTPOEmails.includes(userEmail.trim());
  const isPreVerifiedRecruiter = roleData?.userType === 'recruiter' && userEmail && preVerifiedRecruiterEmails.includes(userEmail.trim());

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center p-6">
          <Preloader />
        </CardContent>
      </Card>
    );
  }

  if (!roleData) {
    return (
      <Alert>
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          Unable to load verification status. Please try refreshing the page.
        </AlertDescription>
      </Alert>
    );
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'verified':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'pending':
        return <Clock className="h-5 w-5 text-yellow-500" />;
      case 'rejected':
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Shield className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'verified':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Verified</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Pending Review</Badge>;
      case 'rejected':
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Rejected</Badge>;
      default:
        return <Badge variant="secondary">Unverified</Badge>;
    }
  };

  const getStatusMessage = (status: string, userType: string) => {
    // Pre-verified users get special messages
    if (isPreVerifiedTPO) {
      return 'Your email is pre-approved for TPO access. No additional verification required.';
    }
    if (isPreVerifiedRecruiter) {
      return 'Your email is pre-approved for Recruiter access. No additional verification required.';
    }

    switch (status) {
      case 'verified':
        return `Your ${userType} account is verified and you have full access to all features.`;
      case 'pending':
        return `Your ${userType} verification request is being reviewed. You'll be notified once it's processed.`;
      case 'rejected':
        return `Your ${userType} verification request was rejected. Please review the requirements and submit a new request.`;
      default:
        return `Your account is not verified for ${userType} access. Submit a verification request to gain access.`;
    }
  };

  const handleVerificationAction = () => {
    const role = targetRole || roleData.userType;
    if (roleData.verificationStatus === 'rejected' || roleData.verificationStatus === 'unverified') {
      navigate(`/verification/${role}`);
    } else {
      refreshRoleData();
    }
  };

  const currentRole = targetRole || roleData.userType;
  const canRequestVerification = currentRole === 'recruiter' || currentRole === 'tpo';

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {getStatusIcon(roleData.verificationStatus)}
          Verification Status
        </CardTitle>
        <CardDescription>
          Current status for {currentRole} access
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium">
              Account Type: {roleData.userType}
              {(isPreVerifiedTPO || isPreVerifiedRecruiter) && <span className="ml-2 text-blue-600">(Pre-Verified)</span>}
            </p>
            <p className="text-sm text-muted-foreground">
              {getStatusMessage(roleData.verificationStatus, currentRole)}
            </p>
          </div>
          {isPreVerifiedTPO ? (
            <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">Pre-Verified TPO</Badge>
          ) : isPreVerifiedRecruiter ? (
            <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Pre-Verified Recruiter</Badge>
          ) : (
            getStatusBadge(roleData.verificationStatus)
          )}
        </div>

        {canRequestVerification && showActions && !isPreVerifiedTPO && !isPreVerifiedRecruiter && (
          <div className="flex gap-2">
            {(roleData.verificationStatus === 'rejected' || roleData.verificationStatus === 'unverified') && (
              <Button onClick={handleVerificationAction} className="flex items-center gap-2">
                <Shield className="h-4 w-4" />
                {roleData.verificationStatus === 'rejected' ? 'Resubmit Request' : 'Request Verification'}
              </Button>
            )}
            {roleData.verificationStatus === 'pending' && (
              <Button variant="outline" onClick={() => refreshRoleData()}>
                Refresh Status
              </Button>
            )}
          </div>
        )}

        {!canRequestVerification && currentRole !== 'student' && (
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              Verification is only available for recruiter and TPO accounts.
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}