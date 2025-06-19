
"use client";

import { LoginForm } from '@/components/auth/LoginForm';
import { InsightFlowLogo } from '@/components/icons/InsightFlowLogo';
import { KnowledgeBaseDisplay } from '@/components/landing/KnowledgeBaseDisplay';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function LandingPage() {
  return (
    <main className="flex min-h-screen flex-col lg:flex-row bg-gradient-to-br from-background to-secondary/20">
      {/* Left Panel: Knowledge Base */}
      <div className="lg:w-3/5 xl:w-2/3 p-4 sm:p-6 md:p-8 flex flex-col h-screen">
        <div className="mb-4">
          <InsightFlowLogo />
        </div>
        <ScrollArea className="flex-grow rounded-lg shadow-lg bg-card/80 p-1">
           <KnowledgeBaseDisplay />
        </ScrollArea>
        <footer className="mt-4 text-center text-xs text-muted-foreground lg:hidden">
          <p>&copy; {new Date().getFullYear()} TCS InsightFlow. All rights reserved.</p>
        </footer>
      </div>

      {/* Right Panel: Login */}
      <div className="lg:w-2/5 xl:w-1/3 p-4 sm:p-6 md:p-8 flex flex-col justify-center items-center bg-background/70 lg:bg-background/50 border-l border-border/30 h-screen">
        <div className="w-full max-w-md">
          <div className="hidden lg:block mb-8 text-center">
             {/* Logo is in left panel for large screens, could add a smaller one here if needed */}
          </div>
          <Card className="w-full shadow-2xl">
            <CardHeader className="text-center">
              <CardTitle className="text-3xl font-headline tracking-tight">Welcome</CardTitle>
              <CardDescription>Sign in to access your intelligent data insights dashboard.</CardDescription>
            </CardHeader>
            <CardContent>
              <LoginForm />
            </CardContent>
          </Card>
          <footer className="mt-8 text-center text-sm text-muted-foreground hidden lg:block">
            <p>&copy; {new Date().getFullYear()} TCS InsightFlow. All rights reserved.</p>
            <p className="mt-1">Empowering enterprises with data clarity.</p>
          </footer>
        </div>
      </div>
    </main>
  );
}
