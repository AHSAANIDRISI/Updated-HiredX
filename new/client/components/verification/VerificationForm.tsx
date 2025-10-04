import React, { useState } from 'react';
import { useUser } from '@clerk/clerk-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Upload, FileText, Building, User, Phone, Mail, Globe, Briefcase } from 'lucide-react';
import { toast } from 'sonner';
import { DatabaseService } from '@/lib/database';

interface VerificationFormProps {
  requestedRole: 'recruiter' | 'tpo';
  onSubmit?: () => void;
}

interface FormData {
  fullName: string;
  email: string;
  phone: string;
  organizationName: string;
  organizationType: 'company' | 'college' | 'university';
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
}

export default function VerificationForm({ requestedRole, onSubmit }: VerificationFormProps) {
  const { user } = useUser();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    fullName: user?.fullName || '',
    email: user?.primaryEmailAddress?.emailAddress || '',
    phone: '',
    organizationName: '',
    organizationType: requestedRole === 'tpo' ? 'college' : 'company',
    designation: '',
    department: '',
    employeeId: '',
    officePhone: '',
    officeEmail: '',
    linkedinUrl: '',
    organizationWebsite: '',
    yearsOfExperience: 0,
    previousCompanies: '',
    specialization: '',
    additionalNotes: ''
  });

  const handleInputChange = (field: keyof FormData, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (!user?.id) {
        toast.error('User not authenticated. Please sign in and try again.');
        return;
      }

      const response = await DatabaseService.createVerificationRequest({
        userId: user.id,
        requestedRole,
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        organizationName: formData.organizationName,
        organizationType: formData.organizationType,
        designation: formData.designation,
        department: formData.department,
        employeeId: formData.employeeId,
        officePhone: formData.officePhone,
        officeEmail: formData.officeEmail,
        linkedinUrl: formData.linkedinUrl,
        organizationWebsite: formData.organizationWebsite,
        yearsOfExperience: formData.yearsOfExperience,
        previousCompanies: formData.previousCompanies,
        specialization: formData.specialization,
        additionalNotes: formData.additionalNotes
      });

      if (response.success) {
        toast.success(`${requestedRole === 'tpo' ? 'TPO' : 'Recruiter'} verification request submitted successfully!`);
        onSubmit?.();
      } else {
        toast.error('Failed to submit verification request: ' + (response.error || 'Unknown error'));
      }
    } catch (error) {
      console.error('Error submitting verification request:', error);
      toast.error('Failed to submit verification request. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {requestedRole === 'tpo' ? <Building className="h-5 w-5" /> : <Briefcase className="h-5 w-5" />}
            {requestedRole === 'tpo' ? 'TPO' : 'Recruiter'} Verification Request
          </CardTitle>
          <CardDescription>
            Please fill out all required information to verify your {requestedRole === 'tpo' ? 'TPO' : 'recruiter'} status.
            Your request will be reviewed by the current TPO.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Personal Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <User className="h-4 w-4" />
                Personal Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="fullName">Full Name *</Label>
                  <Input
                    id="fullName"
                    value={formData.fullName}
                    onChange={(e) => handleInputChange('fullName', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email Address *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="phone">Phone Number *</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="linkedinUrl">LinkedIn Profile</Label>
                  <Input
                    id="linkedinUrl"
                    type="url"
                    placeholder="https://linkedin.com/in/yourprofile"
                    value={formData.linkedinUrl}
                    onChange={(e) => handleInputChange('linkedinUrl', e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Organization Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Building className="h-4 w-4" />
                Organization Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="organizationName">
                    {requestedRole === 'tpo' ? 'College/University Name' : 'Company Name'} *
                  </Label>
                  <Input
                    id="organizationName"
                    value={formData.organizationName}
                    onChange={(e) => handleInputChange('organizationName', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="organizationType">Organization Type *</Label>
                  <Select
                    value={formData.organizationType}
                    onValueChange={(value) => handleInputChange('organizationType', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {requestedRole === 'tpo' ? (
                        <>
                          <SelectItem value="college">College</SelectItem>
                          <SelectItem value="university">University</SelectItem>
                        </>
                      ) : (
                        <SelectItem value="company">Company</SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="designation">Designation *</Label>
                  <Input
                    id="designation"
                    placeholder={requestedRole === 'tpo' ? 'e.g., Training & Placement Officer' : 'e.g., HR Manager, Talent Acquisition'}
                    value={formData.designation}
                    onChange={(e) => handleInputChange('designation', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="department">Department</Label>
                  <Input
                    id="department"
                    placeholder={requestedRole === 'tpo' ? 'e.g., Placement Cell' : 'e.g., Human Resources'}
                    value={formData.department}
                    onChange={(e) => handleInputChange('department', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="employeeId">Employee ID</Label>
                  <Input
                    id="employeeId"
                    value={formData.employeeId}
                    onChange={(e) => handleInputChange('employeeId', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="organizationWebsite">Organization Website</Label>
                  <Input
                    id="organizationWebsite"
                    type="url"
                    placeholder="https://organization.com"
                    value={formData.organizationWebsite}
                    onChange={(e) => handleInputChange('organizationWebsite', e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Contact Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Phone className="h-4 w-4" />
                Official Contact Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="officePhone">Office Phone</Label>
                  <Input
                    id="officePhone"
                    type="tel"
                    value={formData.officePhone}
                    onChange={(e) => handleInputChange('officePhone', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="officeEmail">Official Email</Label>
                  <Input
                    id="officeEmail"
                    type="email"
                    placeholder="your.name@organization.com"
                    value={formData.officeEmail}
                    onChange={(e) => handleInputChange('officeEmail', e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Professional Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Briefcase className="h-4 w-4" />
                Professional Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="yearsOfExperience">Years of Experience</Label>
                  <Input
                    id="yearsOfExperience"
                    type="number"
                    min="0"
                    value={formData.yearsOfExperience}
                    onChange={(e) => handleInputChange('yearsOfExperience', parseInt(e.target.value) || 0)}
                  />
                </div>
                <div>
                  <Label htmlFor="specialization">Specialization/Area of Focus</Label>
                  <Input
                    id="specialization"
                    placeholder={requestedRole === 'tpo' ? 'e.g., Engineering Placements, MBA Placements' : 'e.g., Tech Recruitment, Sales Hiring'}
                    value={formData.specialization}
                    onChange={(e) => handleInputChange('specialization', e.target.value)}
                  />
                </div>
              </div>
              
              {requestedRole === 'recruiter' && (
                <div>
                  <Label htmlFor="previousCompanies">Previous Companies (if any)</Label>
                  <Textarea
                    id="previousCompanies"
                    placeholder="List previous companies you've worked with, separated by commas"
                    value={formData.previousCompanies}
                    onChange={(e) => handleInputChange('previousCompanies', e.target.value)}
                  />
                </div>
              )}
            </div>

            {/* Document Upload Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Document Verification
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                  <Upload className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                  <p className="text-sm text-gray-600">ID Proof</p>
                  <p className="text-xs text-gray-500">Upload government ID</p>
                  <Button variant="outline" size="sm" className="mt-2">
                    Choose File
                  </Button>
                </div>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                  <Upload className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                  <p className="text-sm text-gray-600">Employment Proof</p>
                  <p className="text-xs text-gray-500">Offer letter or ID card</p>
                  <Button variant="outline" size="sm" className="mt-2">
                    Choose File
                  </Button>
                </div>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                  <Upload className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                  <p className="text-sm text-gray-600">Organization Verification</p>
                  <p className="text-xs text-gray-500">Official letterhead document</p>
                  <Button variant="outline" size="sm" className="mt-2">
                    Choose File
                  </Button>
                </div>
              </div>
            </div>

            {/* Additional Notes */}
            <div>
              <Label htmlFor="additionalNotes">Additional Notes</Label>
              <Textarea
                id="additionalNotes"
                placeholder="Any additional information you'd like to provide..."
                value={formData.additionalNotes}
                onChange={(e) => handleInputChange('additionalNotes', e.target.value)}
              />
            </div>

            {/* Submit Button */}
            <div className="flex justify-end space-x-4">
              <Button type="button" variant="outline">
                Save as Draft
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Submitting...' : 'Submit Verification Request'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}