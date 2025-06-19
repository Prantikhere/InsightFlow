
"use client";

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { AppHeader } from '@/components/layout/AppHeader';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { ShieldAlert, Loader2, UserCheck, Mail, Briefcase, Building, CheckCircle, XCircle, AlertCircle, Info } from 'lucide-react';
import { getAccessRequests, updateAccessRequestStatus, type AccessRequest, type AccessRequestStatus } from '@/lib/access-request-store';

export default function AccessRequestsPage() {
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoadingPage, setIsLoadingPage] = useState(true);
  const [requests, setRequests] = useState<AccessRequest[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<AccessRequest | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [isRejectionDialogOpen, setIsRejectionDialogOpen] = useState(false);

  const loadRequests = useCallback(() => {
    setRequests(getAccessRequests());
  }, []);

  useEffect(() => {
    const role = localStorage.getItem('userRole');
    if (role === 'admin') {
      setIsAdmin(true);
      loadRequests();
    } else {
      router.replace('/login');
    }
    setIsLoadingPage(false);
  }, [router, loadRequests]);

  const handleUpdateRequestStatus = (id: string, status: AccessRequestStatus, reason?: string) => {
    updateAccessRequestStatus(id, status, reason);
    loadRequests(); // Refresh the list
    if (status === 'rejected') {
      setIsRejectionDialogOpen(false);
      setRejectionReason('');
      setSelectedRequest(null);
    }
  };

  const openRejectDialog = (request: AccessRequest) => {
    setSelectedRequest(request);
    setRejectionReason('');
    setIsRejectionDialogOpen(true);
  };

  const submitRejection = () => {
    if (selectedRequest && rejectionReason.trim()) {
      handleUpdateRequestStatus(selectedRequest.id, 'rejected', rejectionReason.trim());
    } else if (selectedRequest && !rejectionReason.trim()) {
      // Handle case where reason is empty - perhaps show a small validation message.
      // For now, we allow empty reason if submitted.
      handleUpdateRequestStatus(selectedRequest.id, 'rejected', 'No reason provided.');
    }
  };
  
  const getStatusBadge = (status: AccessRequestStatus) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary" className="capitalize">Pending</Badge>;
      case 'approved':
        return <Badge variant="default" className="bg-green-600 hover:bg-green-700 text-white capitalize"><CheckCircle className="mr-1 h-3.5 w-3.5"/>Approved</Badge>;
      case 'rejected':
        return <Badge variant="destructive" className="capitalize"><XCircle className="mr-1 h-3.5 w-3.5"/>Rejected</Badge>;
      default:
        return <Badge variant="outline" className="capitalize">{status}</Badge>;
    }
  };

  if (isLoadingPage) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <Loader2 className="animate-spin rounded-full h-16 w-16 text-primary" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background p-8">
        <ShieldAlert className="h-16 w-16 text-destructive mb-4" />
        <h1 className="text-2xl font-bold text-destructive mb-2">Access Denied</h1>
        <p className="text-muted-foreground">You do not have permission to view this page.</p>
        <Button onClick={() => router.push('/login')} className="mt-6">Go to Login</Button>
      </div>
    );
  }

  const pendingRequests = requests.filter(r => r.status === 'pending');
  const handledRequests = requests.filter(r => r.status === 'approved' || r.status === 'rejected');

  const renderRequestCard = (request: AccessRequest, isPending: boolean) => {
    return (
      <Card key={request.id} className="shadow-lg hover:shadow-xl transition-shadow duration-300 flex flex-col">
        <CardHeader className="pb-4">
          <div className="flex justify-between items-start">
            <CardTitle className="text-lg text-primary flex items-center">
              <Mail className="mr-2 h-5 w-5" /> {request.userName}
            </CardTitle>
            {getStatusBadge(request.status)}
          </div>
          <CardDescription className="text-xs pt-1">
            Requested on: {new Date(request.createdAt).toLocaleDateString()}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex-grow text-sm space-y-2.5">
          <div className="flex items-center">
            <Building className="mr-2 h-4 w-4 text-muted-foreground" />
            <span className="font-medium">Department:</span>&nbsp;{request.userDepartment}
          </div>
          <div className="flex items-center">
            <Briefcase className="mr-2 h-4 w-4 text-muted-foreground" />
            <span className="font-medium">Designation:</span>&nbsp;{request.userDesignation}
          </div>
          <div>
            <h4 className="font-medium text-xs uppercase tracking-wider text-muted-foreground mb-0.5">Requested Access:</h4>
            <p className="text-xs bg-secondary/30 p-1.5 rounded-md">{request.requestedAccessLevel}</p>
          </div>
          {request.status === 'rejected' && request.rejectionReason && (
            <div>
              <h4 className="font-medium text-xs uppercase tracking-wider text-destructive/80 mb-0.5">Rejection Reason:</h4>
              <p className="text-xs bg-destructive/10 p-1.5 rounded-md text-destructive">{request.rejectionReason}</p>
            </div>
          )}
        </CardContent>
        {isPending && (
          <CardFooter className="flex gap-2 pt-4">
            <Button size="sm" variant="default" onClick={() => handleUpdateRequestStatus(request.id, 'approved')} className="bg-green-600 hover:bg-green-700 text-white flex-1">
              <CheckCircle className="mr-1.5 h-4 w-4" /> Approve
            </Button>
            <Button size="sm" variant="destructive" onClick={() => openRejectDialog(request)} className="flex-1">
              <XCircle className="mr-1.5 h-4 w-4" /> Reject
            </Button>
          </CardFooter>
        )}
         {(request.status === 'rejected' || request.status === 'approved') && (
            <CardFooter className="pt-4">
                 <p className="text-xs text-muted-foreground">
                    Last updated on: {new Date(request.updatedAt).toLocaleDateString()}
                </p>
            </CardFooter>
        )}
      </Card>
    );
  };

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-background to-secondary/20">
      <AppHeader />
      <main className="flex-grow p-4 sm:p-6 md:p-8">
        <Card className="mb-6 shadow-xl">
          <CardHeader>
            <div className="flex items-center gap-2">
              <UserCheck className="h-8 w-8 text-primary" />
              <CardTitle className="text-3xl font-headline text-primary">User Access Requests</CardTitle>
            </div>
            <CardDescription>
              Review and manage requests from users for access to specific data products or levels.
            </CardDescription>
          </CardHeader>
        </Card>

        <ScrollArea className="h-[calc(100vh-220px)] pr-4">
          <div className="mb-8">
            <h2 className="text-2xl font-semibold text-foreground mb-4">Pending Requests ({pendingRequests.length})</h2>
            {pendingRequests.length > 0 ? (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                {pendingRequests.map(req => renderRequestCard(req, true))}
              </div>
            ) : (
              <p className="text-muted-foreground">No access requests are currently pending review.</p>
            )}
          </div>

          <div>
            <h2 className="text-2xl font-semibold text-foreground mb-4 mt-8">Handled Requests ({handledRequests.length})</h2>
            {handledRequests.length > 0 ? (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                {handledRequests.map(req => renderRequestCard(req, false))}
              </div>
            ) : (
              <p className="text-muted-foreground">No access requests have been approved or rejected yet.</p>
            )}
          </div>
        </ScrollArea>
      </main>

      <AlertDialog open={isRejectionDialogOpen} onOpenChange={setIsRejectionDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Provide Rejection Reason</AlertDialogTitle>
            <AlertDialogDescription>
              Please explain why the access request for <span className="font-semibold">{selectedRequest?.userName}</span> for <span className="italic">"{selectedRequest?.requestedAccessLevel}"</span> is being rejected.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="py-2">
            <Label htmlFor="rejectionReason" className="sr-only">Rejection Reason</Label>
            <Textarea
              id="rejectionReason"
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Enter reason here..."
              className="min-h-[100px]"
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setSelectedRequest(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={submitRejection} disabled={!rejectionReason.trim()} className="bg-destructive hover:bg-destructive/90">
              Confirm Rejection
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
