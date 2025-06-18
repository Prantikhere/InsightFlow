
"use client";

import { useState } from 'react';
import { AppHeader } from '@/components/layout/AppHeader';
import { QueryInput } from '@/components/dashboard/QueryInput';
import { ResponseDisplay } from '@/components/dashboard/ResponseDisplay';
import { Card, CardContent } } from '@/components/ui/card';
import { interpretUserQuery, type InterpretUserQueryOutput } from '@/ai/flows/interpret-user-query';
import { generateDataInsights, type GenerateDataInsightsOutput } from '@/ai/flows/generate-data-insights';
import { useToast } from "@/hooks/use-toast";
import { Separator } from '@/components/ui/separator';
import Image from 'next/image';

export default function DashboardPage() {
  const [query, setQuery] = useState('');
  const [lastSubmittedQuery, setLastSubmittedQuery] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [interpretation, setInterpretation] = useState<InterpretUserQueryOutput | null>(null);
  const [insights, setInsights] = useState<GenerateDataInsightsOutput | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const handleSubmitQuery = async () => {
    if (!query.trim()) return;

    setIsLoading(true);
    setError(null);
    setInterpretation(null);
    setInsights(null);
    setLastSubmittedQuery(query);

    try {
      const interpretationResult = await interpretUserQuery({ query });
      setInterpretation(interpretationResult);

      if (interpretationResult.isAmbiguous) {
        setIsLoading(false);
        // The ResponseDisplay component will show the clarificationNeeded message.
        // User needs to refine their query.
        return;
      }

      // If not ambiguous, proceed to generate insights
      // For prototype, using mock data as discussed.
      const mockData = JSON.stringify({
        sales_q4_2023: {
          product_x: {
            region_north_america: {
              revenue_increase_percentage: 15,
              profit_margin_decrease_percentage: 2,
              drivers: "successful marketing campaign",
              challenges: "increased shipping costs"
            }
          }
        },
        active_projects_summary: {
            total_projects: 25,
            on_track: 18,
            at_risk: 5,
            delayed: 2,
            key_risk_areas: ["Resource allocation", "Scope creep on Project Phoenix"]
        }
      });

      const insightsResult = await generateDataInsights({ 
        query: interpretationResult.interpretedQuery, 
        data: mockData 
      });
      setInsights(insightsResult);

    } catch (e: any) {
      console.error("AI processing error:", e);
      const errorMessage = e.message || "An unexpected error occurred while processing your query.";
      setError(errorMessage);
      toast({
        variant: "destructive",
        title: "Error",
        description: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-background to-secondary/30">
      <AppHeader />
      <main className="flex-1 container mx-auto px-4 py-8 sm:px-6 md:px-8 max-w-3xl">
        <div className="space-y-8">
          <section aria-labelledby="query-section-title">
            <Card className="shadow-xl overflow-hidden rounded-xl border-primary/20">
              <CardContent className="p-6">
                <QueryInput
                  query={query}
                  setQuery={setQuery}
                  onSubmit={handleSubmitQuery}
                  isLoading={isLoading}
                />
              </CardContent>
            </Card>
          </section>
          
          {(isLoading || error || interpretation || insights || lastSubmittedQuery) && <Separator className="my-8" />}

          <section aria-live="polite">
            <ResponseDisplay
              isLoading={isLoading}
              interpretation={interpretation}
              insights={insights}
              error={error}
              lastSubmittedQuery={lastSubmittedQuery}
            />
          </section>

          {!isLoading && !error && !interpretation && !insights && !lastSubmittedQuery && (
            <div className="text-center py-12 opacity-75">
              <Image 
                src="https://placehold.co/400x300.png" 
                alt="Data illustration" 
                width={400} 
                height={300} 
                className="mx-auto mb-6 rounded-lg shadow-md"
                data-ai-hint="data abstract"
              />
              <h2 className="text-2xl font-headline text-primary mb-2">Unlock Your Data's Potential</h2>
              <p className="text-muted-foreground max-w-md mx-auto">
                Type your question above to get started. InsightFlow helps you discover valuable insights from your enterprise data with ease.
              </p>
            </div>
          )}
        </div>
      </main>
      <footer className="py-6 text-center text-sm text-muted-foreground border-t">
        <p>&copy; {new Date().getFullYear()} InsightFlow. Your Intelligent Data Partner.</p>
      </footer>
    </div>
  );
}
