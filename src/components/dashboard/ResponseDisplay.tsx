
"use client";

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { Lightbulb, AlertTriangle, Brain, BarChartBig } from 'lucide-react';
import type { InterpretUserQueryOutput } from '@/ai/flows/interpret-user-query';
import type { GenerateDataInsightsOutput } from '@/ai/flows/generate-data-insights';

interface ResponseDisplayProps {
  isLoading: boolean;
  interpretation: InterpretUserQueryOutput | null;
  insights: GenerateDataInsightsOutput | null;
  error: string | null;
  lastSubmittedQuery: string | null;
}

export function ResponseDisplay({ isLoading, interpretation, insights, error, lastSubmittedQuery }: ResponseDisplayProps) {
  if (isLoading && !interpretation && !insights && !error) {
    return (
      <Card className="mt-6 animate-pulse shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center text-xl font-headline">
            <Brain className="mr-2 h-6 w-6 text-primary" />
            Thinking...
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-6 w-3/4 rounded-md" />
          <Skeleton className="h-4 w-full rounded-md" />
          <Skeleton className="h-4 w-5/6 rounded-md" />
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive" className="mt-6 shadow-lg">
        <AlertTriangle className="h-5 w-5" />
        <AlertTitle className="font-headline text-lg">Error</AlertTitle>
        <AlertDescription className="text-base">{error}</AlertDescription>
      </Alert>
    );
  }
  
  const showInterpretation = interpretation && !interpretation.isAmbiguous && interpretation.interpretedQuery !== lastSubmittedQuery;

  return (
    <div className="mt-6 space-y-6">
      {interpretation?.isAmbiguous && interpretation.clarificationNeeded && (
        <Card className="bg-secondary/50 border-accent shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center text-xl font-headline text-accent">
              <Lightbulb className="mr-2 h-6 w-6" />
              Clarification Needed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-base text-accent-foreground">{interpretation.clarificationNeeded}</p>
            <p className="mt-2 text-sm text-muted-foreground">Please refine your query above and try again.</p>
          </CardContent>
        </Card>
      )}

      {showInterpretation && (
         <Card className="shadow-md">
          <CardHeader>
            <CardTitle className="flex items-center text-lg font-headline">
              <Brain className="mr-2 h-5 w-5 text-primary" />
              Interpreted Query
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-base italic text-muted-foreground">{interpretation.interpretedQuery}</p>
          </CardContent>
        </Card>
      )}

      {insights?.insights && (
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center text-xl font-headline text-primary">
              <BarChartBig className="mr-2 h-6 w-6" />
              Generated Insights
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-base whitespace-pre-wrap">{insights.insights}</p>
            {insights.clarificationQuestion && (
                 <Alert variant="default" className="mt-4 border-accent bg-accent/10">
                    <Lightbulb className="h-5 w-5 text-accent" />
                    <AlertTitle className="text-accent font-medium">Further Clarification</AlertTitle>
                    <AlertDescription className="text-accent-foreground/80">
                        {insights.clarificationQuestion}
                    </AlertDescription>
                </Alert>
            )}
          </CardContent>
        </Card>
      )}
      
      {!isLoading && !error && !interpretation && !insights && lastSubmittedQuery && (
        <div className="text-center text-muted-foreground py-8">
            <p>No results to display yet. Ask InsightFlow a question!</p>
        </div>
      )}
    </div>
  );
}
