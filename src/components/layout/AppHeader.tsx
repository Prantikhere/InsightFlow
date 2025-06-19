
"use client";

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { InsightFlowLogo } from '@/components/icons/InsightFlowLogo';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { LogOut, UserCircle, Settings, Moon, Sun, Database, Combine, Inbox, ClipboardCheck, UserCheck } from 'lucide-react';
import { useState, useEffect } from 'react';


export function AppHeader() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);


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

    if (localStorage.getItem('userRole') === 'admin') {
      setIsAdmin(true);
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

  const handleLogout = () => {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('userRole');
    setIsAdmin(false);
    router.push('/login');
  };

  if (!mounted) {
    return (
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 max-w-screen-2xl items-center justify-between px-4 sm:px-6 md:px-8">
          <div className="h-8 w-44 animate-pulse rounded-md bg-muted"></div>
          <div className="flex items-center space-x-4">
             <div className="h-8 w-8 animate-pulse rounded-full bg-muted"></div>
             <div className="h-10 w-10 animate-pulse rounded-full bg-muted"></div>
          </div>
        </div>
      </header>
    );
  }


  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 max-w-screen-2xl items-center justify-between px-4 sm:px-6 md:px-8">
        <Link href="/dashboard" aria-label="Go to dashboard">
          <InsightFlowLogo className="h-auto" />
        </Link>
        <div className="flex items-center space-x-2 sm:space-x-4">
           <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label={isDarkMode ? "Switch to light theme" : "Switch to dark theme"}>
            {isDarkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                <Avatar className="h-10 w-10 border-2 border-primary">
                  <AvatarImage src="https://firebasestudio.storage.googleapis.com/gallery/images/1489152795/1489152795.jpg" alt="User Avatar" data-ai-hint="woman portrait" />
                  <AvatarFallback>PS</AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">Priya Sharma</p>
                  <p className="text-xs leading-none text-muted-foreground">
                    priya.sharma@example.com
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => router.push('/dashboard')}>
                <UserCircle className="mr-2 h-4 w-4" />
                <span>Profile & Dashboard</span>
              </DropdownMenuItem>
              {isAdmin && (
                <>
                  <DropdownMenuItem onClick={() => router.push('/admin/knowledge-base')}>
                    <Database className="mr-2 h-4 w-4" />
                    <span>Knowledge Base</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => router.push('/admin/playground')}>
                    <Combine className="mr-2 h-4 w-4" />
                    <span>Data Playground</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => router.push('/admin/data-quality')}>
                    <ClipboardCheck className="mr-2 h-4 w-4" />
                    <span>Data Quality Review</span>
                  </DropdownMenuItem>
                   <DropdownMenuItem onClick={() => router.push('/admin/manage-derived-products')}>
                    <Inbox className="mr-2 h-4 w-4" />
                    <span>Manage Rejected Products</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => router.push('/admin/access-requests')}>
                    <UserCheck className="mr-2 h-4 w-4" />
                    <span>Access Requests</span>
                  </DropdownMenuItem>
                </>
              )}
              <DropdownMenuItem>
                <Settings className="mr-2 h-4 w-4" />
                <span>Settings</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout} className="text-red-600 hover:!text-red-600 focus:!bg-red-100 focus:!text-red-700 dark:text-red-400 dark:hover:!text-red-400 dark:focus:!bg-red-700 dark:focus:!text-red-100">
                <LogOut className="mr-2 h-4 w-4" />
                <span>Log out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
