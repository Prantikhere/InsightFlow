
"use client";

// This page's content is now primarily displayed on the main landing page.
// It's kept here for potential future admin-specific views or if direct navigation is restored.
// For now, it will show a message or redirect if direct access is not intended.

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AppHeader } from '@/components/layout/AppHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Info } from 'lucide-react';

export default function KnowledgeBaseAdminPage() {
  const router = useRouter();

  // Example: Redirect to main page if admin tries to access this old route
  // Or display a message indicating this content is now on the landing page.
  // For simplicity, let's show a message.

  // useEffect(() => {
  //   const role = localStorage.getItem('userRole');
  //   if (role !== 'admin') {
  //     router.replace('/'); // Redirect non-admins or if direct access isn't desired
  //   }
  // }, [router]);

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-background to-secondary/20">
      <AppHeader />
      <main className="flex-grow p-4 sm:p-6 md:p-8 flex items-center justify-center">
        <Card className="shadow-xl max-w-lg text-center">
          <CardHeader>
            <div className="flex justify-center mb-3">
              <Info className="h-12 w-12 text-primary" />
            </div>
            <CardTitle className="text-2xl font-headline text-primary">Knowledge Base Information</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-6">
              The Enterprise Knowledge Base, including core schemas and approved derived data products,
              is now displayed on the main application landing page for all users.
            </p>
            <Button onClick={() => router.push('/')}>Go to Landing Page</Button>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
