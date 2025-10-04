import React, { useState, useEffect } from 'react';
import { useUser } from '@clerk/clerk-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { CheckCircle, XCircle, Clock, Eye, User, Building, Phone, Mail, FileText, Download } from 'lucide-react';
import { toast } from 'sonner';
import { DatabaseService } from '@/lib/database';
import { useRoleAccess } from '@/hooks/useRoleAccess';
import Preloader from '@/components/ui/Preloader';

interface VerificationRequest {
  id: string;
  userId: string;
  requestedRole: 'recruiter' | 'tpo';
  status: 'pending' | 'approved' | 'rejected';
  fullName: string;
  email: string;
  phone: string;
  organizationName: string;
  organizationType: string;
  designation: string;
  department: string;
  employeeId: string;
  officePhone: string;
  officeEmail: string;
  linkedinUrl: string;
  organizationWebsite: string;
  yearsOfExperience: number;
  previousCompanies: string;
  specialization: string;
  additionalNotes: string;
  submittedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  reviewNotes?: string;
  documents: {
    idProof?: string;
    employmentProof?: string;
    organizationVerification?: string;
  };
}

export default function VerificationManagement() {
  const { user } = useUser();
  const { roleData } = useRoleAccess();
  const [requests, setRequests] = useState<VerificationRequest[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<VerificationRequest | null>(null);
  const [reviewNotes, setReviewNotes] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState('pending');
  const [loading, setLoading] = useState(true);

  // Fetch verification requests from database
  const fetchVerificationRequests = async () => {
    try {
      setLoading(true);
      const response = await DatabaseService.getVerificationRequests();
      
      if (response.success && response.data) {
        // Transform database response to match component interface
        const transformedRequests = response.data.map((req: any) => ({
          id: req.id,
          userId: req.user_id,
          requestedRole: req.requested_role,
          status: req.status,
          fullName: req.full_name,
          email: req.email,
          phone: req.phone,
          organizationName: req.organization_name,
          organizationType: req.organization_type,
          designation: req.designation,
          department: req.department,
          employeeId: req.employee_id,
          officePhone: req.office_phone,
          officeEmail: req.office_email,
          linkedinUrl: req.linkedin_url,
          organizationWebsite: req.organization_website,
          yearsOfExperience: req.years_of_experience,
          previousCompanies: Array.isArray(req.previous_companies) ? req.previous_companies.join(', ') : req.previous_companies || '',
          specialization: req.specialization,
          additionalNotes: req.additional_notes,
          submittedAt: req.created_at,
          reviewedAt: req.reviewed_at,
          reviewedBy: req.reviewed_by,
          reviewNotes: req.review_notes,
          documents: {
            idProof: req.id_proof_url,
            employmentProof: req.employment_proof_url,
            organizationVerification: req.organization_verification_url
          }
        }));
        
        setRequests(transformedRequests);
      } else {
        toast.error('Failed to load verification requests: ' + (response.error || 'Unknown error'));
      }
    } catch (error) {
      console.error('Error fetching verification requests:', error);
      toast.error('Failed to load verification requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVerificationRequests();
  }, []);

  const handleApprove = async (requestId: string) => {
    if (!roleData?.id) {
      toast.error('Unable to identify reviewer. Please try again.');
      return;
    }

    setIsProcessing(true);
    try {
      const response = await DatabaseService.updateVerificationRequestStatus(
        requestId,
        'approved',
        roleData.id,
        reviewNotes
      );
      
      if (response.success) {
        // Refresh the requests list
        await fetchVerificationRequests();
        toast.success('Verification request approved successfully!');
        setSelectedRequest(null);
        setReviewNotes('');
      } else {
        toast.error('Failed to approve request: ' + (response.error || 'Unknown error'));
      }
    } catch (error) {
      console.error('Error approving request:', error);
      toast.error('Failed to approve request. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReject = async (requestId: string) => {
    if (!reviewNotes.trim()) {
      toast.error('Please provide a reason for rejection.');
      return;
    }

    if (!roleData?.id) {
      toast.error('Unable to identify reviewer. Please try again.');
      return;
    }

    setIsProcessing(true);
    try {
      const response = await DatabaseService.updateVerificationRequestStatus(
        requestId,
        'rejected',
        roleData.id,
        reviewNotes
      );
      
      if (response.success) {
        // Refresh the requests list
        await fetchVerificationRequests();
        toast.success('Verification request rejected.');
        setSelectedRequest(null);
        setReviewNotes('');
      } else {
        toast.error('Failed to reject request: ' + (response.error || 'Unknown error'));
      }
    } catch (error) {
      console.error('Error rejecting request:', error);
      toast.error('Failed to reject request. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline" className="text-yellow-600 border-yellow-600"><Clock className="h-3 w-3 mr-1" />Pending</Badge>;
      case 'approved':
        return <Badge variant="outline" className="text-green-600 border-green-600"><CheckCircle className="h-3 w-3 mr-1" />Approved</Badge>;
      case 'rejected':
        return <Badge variant="outline" className="text-red-600 border-red-600"><XCircle className="h-3 w-3 mr-1" />Rejected</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const filteredRequests = requests.filter(req => req.status === activeTab);

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-2">Verification Management</h1>
        <p className="text-gray-600">Review and manage recruiter and TPO verification requests</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="pending">Pending ({requests.filter(r => r.status === 'pending').length})</TabsTrigger>
          <TabsTrigger value="approved">Approved ({requests.filter(r => r.status === 'approved').length})</TabsTrigger>
          <TabsTrigger value="rejected">Rejected ({requests.filter(r => r.status === 'rejected').length})</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="space-y-4">
          {loading ? (
            <Card>
              <CardContent className="text-center py-8">
                <Preloader />
              </CardContent>
            </Card>
          ) : filteredRequests.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <p className="text-gray-500">No {activeTab} verification requests found.</p>
              </CardContent>
            </Card>
          ) : (
            filteredRequests.map((request) => (
              <Card key={request.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <User className="h-5 w-5" />
                        {request.fullName}
                        <Badge variant="secondary">{request.requestedRole.toUpperCase()}</Badge>
                      </CardTitle>
                      <CardDescription>
                        {request.designation} at {request.organizationName}
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      {getStatusBadge(request.status)}
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => setSelectedRequest(request)}
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            View Details
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>Verification Request Details</DialogTitle>
                            <DialogDescription>
                              Review the complete information for {request.fullName}'s {request.requestedRole} verification request.
                            </DialogDescription>
                          </DialogHeader>
                          
                          {selectedRequest && (
                            <div className="space-y-6">
                              {/* Personal Information */}
                              <div>
                                <h3 className="font-semibold mb-3 flex items-center gap-2">
                                  <User className="h-4 w-4" />
                                  Personal Information
                                </h3>
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                  <div><strong>Full Name:</strong> {selectedRequest.fullName}</div>
                                  <div><strong>Email:</strong> {selectedRequest.email}</div>
                                  <div><strong>Phone:</strong> {selectedRequest.phone}</div>
                                  <div><strong>LinkedIn:</strong> 
                                    {selectedRequest.linkedinUrl ? (
                                      <a href={selectedRequest.linkedinUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline ml-1">
                                        View Profile
                                      </a>
                                    ) : 'Not provided'}
                                  </div>
                                </div>
                              </div>

                              {/* Organization Information */}
                              <div>
                                <h3 className="font-semibold mb-3 flex items-center gap-2">
                                  <Building className="h-4 w-4" />
                                  Organization Information
                                </h3>
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                  <div><strong>Organization:</strong> {selectedRequest.organizationName}</div>
                                  <div><strong>Type:</strong> {selectedRequest.organizationType}</div>
                                  <div><strong>Designation:</strong> {selectedRequest.designation}</div>
                                  <div><strong>Department:</strong> {selectedRequest.department}</div>
                                  <div><strong>Employee ID:</strong> {selectedRequest.employeeId}</div>
                                  <div><strong>Website:</strong> 
                                    {selectedRequest.organizationWebsite ? (
                                      <a href={selectedRequest.organizationWebsite} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline ml-1">
                                        Visit Website
                                      </a>
                                    ) : 'Not provided'}
                                  </div>
                                </div>
                              </div>

                              {/* Contact Information */}
                              <div>
                                <h3 className="font-semibold mb-3 flex items-center gap-2">
                                  <Phone className="h-4 w-4" />
                                  Official Contact
                                </h3>
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                  <div><strong>Office Phone:</strong> {selectedRequest.officePhone || 'Not provided'}</div>
                                  <div><strong>Office Email:</strong> {selectedRequest.officeEmail || 'Not provided'}</div>
                                </div>
                              </div>

                              {/* Professional Information */}
                              <div>
                                <h3 className="font-semibold mb-3 flex items-center gap-2">
                                  <FileText className="h-4 w-4" />
                                  Professional Information
                                </h3>
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                  <div><strong>Experience:</strong> {selectedRequest.yearsOfExperience} years</div>
                                  <div><strong>Specialization:</strong> {selectedRequest.specialization || 'Not specified'}</div>
                                  {selectedRequest.previousCompanies && (
                                    <div className="col-span-2"><strong>Previous Companies:</strong> {selectedRequest.previousCompanies}</div>
                                  )}
                                </div>
                              </div>

                              {/* Documents */}
                              <div>
                                <h3 className="font-semibold mb-3 flex items-center gap-2">
                                  <FileText className="h-4 w-4" />
                                  Uploaded Documents
                                </h3>
                                <div className="grid grid-cols-3 gap-4">
                                  {Object.entries(selectedRequest.documents).map(([type, filename]) => (
                                    filename && (
                                      <Button key={type} variant="outline" size="sm" className="justify-start">
                                        <Download className="h-4 w-4 mr-2" />
                                        {type.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                                      </Button>
                                    )
                                  ))}
                                </div>
                              </div>

                              {/* Additional Notes */}
                              {selectedRequest.additionalNotes && (
                                <div>
                                  <h3 className="font-semibold mb-3">Additional Notes</h3>
                                  <p className="text-sm bg-gray-50 p-3 rounded">{selectedRequest.additionalNotes}</p>
                                </div>
                              )}

                              {/* Review Section */}
                              {selectedRequest.status === 'pending' && (
                                <div className="border-t pt-6">
                                  <h3 className="font-semibold mb-3">Review Decision</h3>
                                  <div className="space-y-4">
                                    <div>
                                      <Label htmlFor="reviewNotes">Review Notes</Label>
                                      <Textarea
                                        id="reviewNotes"
                                        placeholder="Add notes about your decision..."
                                        value={reviewNotes}
                                        onChange={(e) => setReviewNotes(e.target.value)}
                                      />
                                    </div>
                                    <div className="flex justify-end gap-2">
                                      <Button 
                                        variant="outline" 
                                        onClick={() => handleReject(selectedRequest.id)}
                                        disabled={isProcessing}
                                      >
                                        <XCircle className="h-4 w-4 mr-1" />
                                        Reject
                                      </Button>
                                      <Button 
                                        onClick={() => handleApprove(selectedRequest.id)}
                                        disabled={isProcessing}
                                      >
                                        <CheckCircle className="h-4 w-4 mr-1" />
                                        Approve
                                      </Button>
                                    </div>
                                  </div>
                                </div>
                              )}

                              {/* Review History */}
                              {selectedRequest.status !== 'pending' && (
                                <div className="border-t pt-6">
                                  <h3 className="font-semibold mb-3">Review History</h3>
                                  <div className="bg-gray-50 p-4 rounded">
                                    <p className="text-sm">
                                      <strong>Status:</strong> {selectedRequest.status.charAt(0).toUpperCase() + selectedRequest.status.slice(1)}
                                    </p>
                                    <p className="text-sm">
                                      <strong>Reviewed on:</strong> {selectedRequest.reviewedAt ? new Date(selectedRequest.reviewedAt).toLocaleDateString() : 'N/A'}
                                    </p>
                                    {selectedRequest.reviewNotes && (
                                      <p className="text-sm mt-2">
                                        <strong>Notes:</strong> {selectedRequest.reviewNotes}
                                      </p>
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-gray-400" />
                      {request.email}
                    </div>
                    <div className="flex items-center gap-2">
                      <Building className="h-4 w-4 text-gray-400" />
                      {request.organizationName}
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-gray-400" />
                      Submitted: {new Date(request.submittedAt).toLocaleDateString()}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}