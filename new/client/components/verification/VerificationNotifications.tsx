import React, { useState, useEffect } from 'react';
import { useRoleAccess } from '@/hooks/useRoleAccess';
import { supabase } from '@/lib/supabase';
import { Bell, CheckCircle, XCircle, Clock, X } from 'lucide-react';
import Preloader from '@/components/ui/Preloader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';

interface VerificationNotification {
  id: string;
  type: 'verification_approved' | 'verification_rejected' | 'verification_pending';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  data?: {
    role?: string;
    reason?: string;
  };
}

export default function VerificationNotifications() {
  const { roleData } = useRoleAccess();
  const { toast } = useToast();
  const [notifications, setNotifications] = useState<VerificationNotification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (roleData?.id) {
      fetchNotifications();
      setupRealtimeSubscription();
    }
  }, [roleData?.id]);

  const fetchNotifications = async () => {
    try {
      // In a real app, you'd fetch from a notifications table
      // For now, we'll create mock notifications based on verification status
      const mockNotifications: VerificationNotification[] = [];

      if (roleData?.verificationStatus === 'verified') {
        mockNotifications.push({
          id: '1',
          type: 'verification_approved',
          title: 'Verification Approved',
          message: `Your ${roleData.userType} account has been verified successfully!`,
          timestamp: new Date().toISOString(),
          read: false,
          data: { role: roleData.userType }
        });
      } else if (roleData?.verificationStatus === 'rejected') {
        mockNotifications.push({
          id: '2',
          type: 'verification_rejected',
          title: 'Verification Rejected',
          message: `Your ${roleData.userType} verification request was rejected. Please review the requirements and resubmit.`,
          timestamp: new Date().toISOString(),
          read: false,
          data: { role: roleData.userType, reason: 'Incomplete documentation' }
        });
      } else if (roleData?.verificationStatus === 'pending') {
        mockNotifications.push({
          id: '3',
          type: 'verification_pending',
          title: 'Verification Under Review',
          message: `Your ${roleData.userType} verification request is being reviewed. We'll notify you once it's processed.`,
          timestamp: new Date().toISOString(),
          read: false,
          data: { role: roleData.userType }
        });
      }

      setNotifications(mockNotifications);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const setupRealtimeSubscription = () => {
    // In a real app, you'd set up real-time subscriptions to the verification_requests table
    const subscription = supabase
      .channel('verification_updates')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'verification_requests',
          filter: `user_id=eq.${roleData?.id}`
        },
        (payload) => {
          handleVerificationUpdate(payload.new);
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  };

  const handleVerificationUpdate = (verificationData: any) => {
    const { status, requested_role } = verificationData;
    
    let notification: VerificationNotification;
    
    switch (status) {
      case 'verified':
        notification = {
          id: Date.now().toString(),
          type: 'verification_approved',
          title: 'Verification Approved! 🎉',
          message: `Congratulations! Your ${requested_role} account has been verified. You now have access to all ${requested_role} features.`,
          timestamp: new Date().toISOString(),
          read: false,
          data: { role: requested_role }
        };
        toast({
          title: 'Verification Approved!',
          description: `Your ${requested_role} account is now verified.`,
        });
        break;
      case 'rejected':
        notification = {
          id: Date.now().toString(),
          type: 'verification_rejected',
          title: 'Verification Rejected',
          message: `Your ${requested_role} verification request was rejected. Please review the feedback and submit a new request with the required documents.`,
          timestamp: new Date().toISOString(),
          read: false,
          data: { role: requested_role }
        };
        toast({
          title: 'Verification Rejected',
          description: `Your ${requested_role} verification was rejected. Please check the requirements.`,
          variant: 'destructive'
        });
        break;
      default:
        return;
    }
    
    setNotifications(prev => [notification, ...prev]);
  };

  const markAsRead = (notificationId: string) => {
    setNotifications(prev => 
      prev.map(notif => 
        notif.id === notificationId ? { ...notif, read: true } : notif
      )
    );
  };

  const dismissNotification = (notificationId: string) => {
    setNotifications(prev => prev.filter(notif => notif.id !== notificationId));
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'verification_approved':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'verification_rejected':
        return <XCircle className="h-5 w-5 text-red-500" />;
      case 'verification_pending':
        return <Clock className="h-5 w-5 text-yellow-500" />;
      default:
        return <Bell className="h-5 w-5 text-blue-500" />;
    }
  };

  const getNotificationBadge = (type: string) => {
    switch (type) {
      case 'verification_approved':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Approved</Badge>;
      case 'verification_rejected':
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Rejected</Badge>;
      case 'verification_pending':
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Pending</Badge>;
      default:
        return <Badge variant="secondary">Info</Badge>;
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center p-6">
          <Preloader className="scale-75" />
        </CardContent>
      </Card>
    );
  }

  if (notifications.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Verification Notifications
          </CardTitle>
          <CardDescription>Stay updated on your verification status</CardDescription>
        </CardHeader>
        <CardContent>
          <Alert>
            <Bell className="h-4 w-4" />
            <AlertDescription>
              No verification notifications at this time.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="h-5 w-5" />
          Verification Notifications
          {notifications.filter(n => !n.read).length > 0 && (
            <Badge variant="destructive" className="ml-auto">
              {notifications.filter(n => !n.read).length}
            </Badge>
          )}
        </CardTitle>
        <CardDescription>Stay updated on your verification status</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {notifications.map((notification) => (
          <div
            key={notification.id}
            className={`rounded-lg border p-4 transition-colors ${
              notification.read ? 'bg-muted/50' : 'bg-background'
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-3 flex-1">
                {getNotificationIcon(notification.type)}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-medium">{notification.title}</h4>
                    {getNotificationBadge(notification.type)}
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">
                    {notification.message}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(notification.timestamp).toLocaleString()}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                {!notification.read && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => markAsRead(notification.id)}
                  >
                    Mark Read
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => dismissNotification(notification.id)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}