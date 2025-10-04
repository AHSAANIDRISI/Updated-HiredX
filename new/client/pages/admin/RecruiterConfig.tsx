import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Plus, X, Shield, Save, Info } from 'lucide-react';

export default function RecruiterConfig() {
  const [emails, setEmails] = useState<string[]>([]);
  const [newEmail, setNewEmail] = useState('');
  const [bulkEmails, setBulkEmails] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    // Load current pre-verified emails from environment
    const preVerifiedEmails = import.meta.env.VITE_PRE_VERIFIED_RECRUITER_EMAILS?.split(',') || [];
    setEmails(preVerifiedEmails.filter(email => email.trim() !== ''));
  }, []);

  const addEmail = () => {
    if (!newEmail.trim()) return;
    
    const email = newEmail.trim().toLowerCase();
    if (emails.includes(email)) {
      toast({
        title: "Email already exists",
        description: "This email is already in the pre-verified list.",
        variant: "destructive"
      });
      return;
    }

    if (!isValidEmail(email)) {
      toast({
        title: "Invalid email",
        description: "Please enter a valid email address.",
        variant: "destructive"
      });
      return;
    }

    setEmails([...emails, email]);
    setNewEmail('');
    toast({
      title: "Email added",
      description: `${email} has been added to the pre-verified list.`
    });
  };

  const removeEmail = (emailToRemove: string) => {
    setEmails(emails.filter(email => email !== emailToRemove));
    toast({
      title: "Email removed",
      description: `${emailToRemove} has been removed from the pre-verified list.`
    });
  };

  const addBulkEmails = () => {
    if (!bulkEmails.trim()) return;

    const newEmails = bulkEmails
      .split(/[,\n]/) // Split by comma or newline
      .map(email => email.trim().toLowerCase())
      .filter(email => email && isValidEmail(email))
      .filter(email => !emails.includes(email)); // Remove duplicates

    if (newEmails.length === 0) {
      toast({
        title: "No valid emails",
        description: "No new valid emails found to add.",
        variant: "destructive"
      });
      return;
    }

    setEmails([...emails, ...newEmails]);
    setBulkEmails('');
    toast({
      title: "Emails added",
      description: `${newEmails.length} email(s) have been added to the pre-verified list.`
    });
  };

  const isValidEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const copyToClipboard = () => {
    const emailString = emails.join(',');
    navigator.clipboard.writeText(emailString);
    toast({
      title: "Copied to clipboard",
      description: "Email list has been copied. Update your .env file with: VITE_PRE_VERIFIED_RECRUITER_EMAILS=" + emailString
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Recruiter Configuration</h1>
        <p className="text-muted-foreground">
          Manage pre-verified recruiter email addresses that bypass the verification process.
        </p>
      </div>

      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          Pre-verified emails will automatically be granted recruiter access without requiring verification.
          After updating this list, you'll need to update your .env file and restart the application.
        </AlertDescription>
      </Alert>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Add Single Email */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5" />
              Add Single Email
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="recruiter@company.com"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addEmail()}
              />
            </div>
            <Button onClick={addEmail} className="w-full">
              <Plus className="h-4 w-4 mr-2" />
              Add Email
            </Button>
          </CardContent>
        </Card>

        {/* Add Bulk Emails */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5" />
              Add Multiple Emails
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="bulk-emails">Email Addresses</Label>
              <Textarea
                id="bulk-emails"
                placeholder="Enter emails separated by commas or new lines:\nrecruiter1@company.com,\nrecruiter2@company.com"
                value={bulkEmails}
                onChange={(e) => setBulkEmails(e.target.value)}
                rows={4}
              />
            </div>
            <Button onClick={addBulkEmails} className="w-full">
              <Plus className="h-4 w-4 mr-2" />
              Add Emails
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Current Pre-verified Emails */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Pre-verified Recruiter Emails ({emails.length})
            </div>
            <Button onClick={copyToClipboard} variant="outline" size="sm">
              <Save className="h-4 w-4 mr-2" />
              Copy for .env
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {emails.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              No pre-verified emails configured. Add some emails above to get started.
            </p>
          ) : (
            <div className="space-y-2">
              {emails.map((email, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">{email}</Badge>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeEmail(email)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Instructions */}
      <Card>
        <CardHeader>
          <CardTitle>Setup Instructions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <h4 className="font-medium">To apply these changes:</h4>
            <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
              <li>Click "Copy for .env" button above</li>
              <li>Open your .env file in the project root</li>
              <li>Update or add the line: <code className="bg-muted px-1 rounded">VITE_PRE_VERIFIED_RECRUITER_EMAILS=your_copied_emails</code></li>
              <li>Restart your development server</li>
              <li>Users with these emails will automatically get recruiter access when they sign up</li>
            </ol>
          </div>
          
          <div className="p-4 bg-muted rounded-lg">
            <p className="text-sm">
              <strong>Current .env value:</strong><br />
              <code className="text-xs break-all">
                VITE_PRE_VERIFIED_RECRUITER_EMAILS={emails.join(',') || 'not_set'}
              </code>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}