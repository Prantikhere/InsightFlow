
"use client";

import { useState, useEffect } from 'react';
import { LoginForm } from '@/components/auth/LoginForm';
import { InsightFlowLogo } from '@/components/icons/InsightFlowLogo';
import { KnowledgeBaseDisplay } from '@/components/landing/KnowledgeBaseDisplay';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Moon, Sun } from 'lucide-react';

export default function LandingPage() {
  const [mounted, setMounted] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    setMounted(true);
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const storedTheme = localStorage.getItem('theme');
    if (storedTheme === 'dark' || (!storedTheme && prefersDark)) {
      document.documentElement.classList.add('dark');
      setIsDarkMode(true);
    } else {
      document.documentElement.classList.remove('dark');
      setIsDarkMode(false);
    }
  }, []);

  const toggleTheme = () => {
    const newIsDarkMode = !isDarkMode;
    if (newIsDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
    setIsDarkMode(newIsDarkMode);
  };

  if (!mounted) {
    // To prevent hydration mismatch, render nothing or a placeholder until mounted
    return null; 
  }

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
             {/* Logo is in left panel for large screens */}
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
            <div className="flex justify-center items-center mb-2">
               <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label={isDarkMode ? "Switch to light theme" : "Switch to dark theme"}>
                {isDarkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </Button>
            </div>
            <p>&copy; {new Date().getFullYear()} TCS InsightFlow. All rights reserved.</p>
            <p className="mt-1">Empowering enterprises with data clarity.</p>
          </footer>
        </div>
      </div>
    </main>
  );
}
