
"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { enterpriseDataSchemas, getIcon, type DataSourceKey, type SchemaKey } from '@/lib/knowledge-base-data';
import { AppHeader } from '@/components/layout/AppHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ShieldAlert } from 'lucide-react';

export default function KnowledgeBasePage() {
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const role = localStorage.getItem('userRole');
    if (role === 'admin') {
      setIsAdmin(true);
    } else {
      router.replace('/login');
    }
    setIsLoading(false);
  }, [router]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAdmin) {
    // This state should ideally not be reached if redirect works, but as a fallback.
    return (
       <div className="flex flex-col items-center justify-center min-h-screen bg-background p-8">
        <ShieldAlert className="h-16 w-16 text-destructive mb-4" />
        <h1 className="text-2xl font-bold text-destructive mb-2">Access Denied</h1>
        <p className="text-muted-foreground">You do not have permission to view this page.</p>
        <Button onClick={() => router.push('/login')} className="mt-6">Go to Login</Button>
      </div>
    );
  }
  
  const dataSources = Object.keys(enterpriseDataSchemas) as DataSourceKey[];

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-background to-secondary/20">
      <AppHeader />
      <main className="flex-grow p-4 sm:p-6 md:p-8">
        <Card className="mb-6 shadow-xl">
          <CardHeader>
            <CardTitle className="text-3xl font-headline text-primary">Enterprise Knowledge Base</CardTitle>
            <CardDescription>
              A comprehensive catalog of available data schemas and their associated data products.
            </CardDescription>
          </CardHeader>
        </Card>

        <ScrollArea className="h-[calc(100vh-220px)] pr-4">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 xl:grid-cols-3">
            {dataSources.map((sourceKey) => {
              const dataSource = enterpriseDataSchemas[sourceKey];
              const schemaKeys = Object.keys(dataSource.schemas) as SchemaKey<typeof sourceKey>[];
              
              return (
                <Card key={sourceKey} className="shadow-lg hover:shadow-xl transition-shadow duration-300 flex flex-col">
                  <CardHeader className="pb-3">
                    <div className="flex items-center">
                      {getIcon(dataSource.icon)}
                      <CardTitle className="text-xl">{dataSource.title}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="flex-grow">
                    <Accordion type="single" collapsible className="w-full">
                      {schemaKeys.map((schemaKey) => {
                        const schema = dataSource.schemas[schemaKey];
                        return (
                          <AccordionItem value={`${sourceKey}-${String(schemaKey)}`} key={String(schemaKey)}>
                            <AccordionTrigger className="text-base font-medium hover:text-accent">
                              {String(schemaKey).replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                            </AccordionTrigger>
                            <AccordionContent className="text-sm">
                              <p className="mb-3 text-muted-foreground">{schema.description}</p>
                              
                              <div className="mb-3">
                                <h4 className="font-semibold text-foreground mb-1.5 text-xs uppercase tracking-wider">Fields:</h4>
                                <div className="flex flex-wrap gap-1.5">
                                  {schema.fields.map(field => (
                                    <Badge key={field} variant="secondary" className="font-mono text-xs">
                                      {field}
                                    </Badge>
                                  ))}
                                </div>
                              </div>

                              <div>
                                <h4 className="font-semibold text-foreground mb-1.5 text-xs uppercase tracking-wider">Example Data Products:</h4>
                                <div className="flex flex-wrap gap-1.5">
                                  {schema.data_product_examples.map(dp => (
                                    <Badge key={dp} variant="outline" className="text-xs bg-accent/10 border-accent/50 text-accent-foreground hover:bg-accent/20">
                                      {dp}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            </AccordionContent>
                          </AccordionItem>
                        );
                      })}
                    </Accordion>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </ScrollArea>
      </main>
    </div>
  );
}

// Basic Button component for redirect, in case ui/button is not loaded yet or fails.
const Button = ({ onClick, children, className }: { onClick: () => void; children: React.ReactNode; className?: string }) => (
  <button
    onClick={onClick}
    className={`px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors ${className}`}
  >
    {children}
  </button>
);
