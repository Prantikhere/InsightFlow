
"use client";

import { useEffect, useState, type ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';
import { AppHeader } from '@/components/layout/AppHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { enterpriseDataSchemas, getIcon, type DataSourceKey, type SchemaDetail, type SchemaKey } from '@/lib/knowledge-base-data';
import { generateDerivedDataProduct, type GenerateDerivedDataProductOutput, type SelectedSchemaInput } from '@/ai/flows/generate-derived-data-product-flow';
import { Lightbulb, Combine, ShieldAlert, AlertCircle, Loader2 } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';

interface FullSchemaPath {
  sourceKey: DataSourceKey;
  schemaKey: string; // SchemaKey<DataSourceKey> is tricky with dynamic keys
  schemaDetail: SchemaDetail;
}

export default function DataProductPlaygroundPage() {
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoadingPage, setIsLoadingPage] = useState(true);
  const [isGenerating, setIsGenerating]  = useState(false);

  const [allSchemas, setAllSchemas] = useState<FullSchemaPath[]>([]);
  const [selectedSchemaPaths, setSelectedSchemaPaths] = useState<string[]>([]); // stores "sourceKey.schemaKey"
  const [userGoal, setUserGoal] = useState('');
  const [generatedProduct, setGeneratedProduct] = useState<GenerateDerivedDataProductOutput | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const role = localStorage.getItem('userRole');
    if (role === 'admin') {
      setIsAdmin(true);
    } else {
      router.replace('/login');
    }
    setIsLoadingPage(false);

    const loadedSchemas: FullSchemaPath[] = [];
    (Object.keys(enterpriseDataSchemas) as DataSourceKey[]).forEach(sourceKey => {
      const dataSource = enterpriseDataSchemas[sourceKey];
      (Object.keys(dataSource.schemas) as SchemaKey<typeof sourceKey>[]).forEach(schemaKey => {
        loadedSchemas.push({
          sourceKey,
          schemaKey: String(schemaKey),
          schemaDetail: dataSource.schemas[schemaKey] as SchemaDetail,
        });
      });
    });
    setAllSchemas(loadedSchemas);
  }, [router]);

  const handleSchemaSelection = (path: string, checked: boolean | string) => {
    setSelectedSchemaPaths(prev => {
      if (checked) {
        if (prev.length < 3 && !prev.includes(path)) {
          return [...prev, path];
        }
        return prev; // Limit to 3 selections or if already selected
      } else {
        return prev.filter(p => p !== path);
      }
    });
  };

  const handleSubmit = async () => {
    if (selectedSchemaPaths.length === 0 || selectedSchemaPaths.length > 3) {
      setError("Please select 1 to 3 data products to combine.");
      return;
    }
    setError(null);
    setIsGenerating(true);
    setGeneratedProduct(null);

    const selectedFullSchemas: SelectedSchemaInput[] = selectedSchemaPaths.map(path => {
      const [sourceKey, schemaKey] = path.split('.');
      const schemaDetail = enterpriseDataSchemas[sourceKey as DataSourceKey].schemas[schemaKey as SchemaKey<DataSourceKey>];
      return {
        sourceSystem: enterpriseDataSchemas[sourceKey as DataSourceKey].title,
        schemaName: String(schemaKey).replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
        description: schemaDetail.description,
        fields: schemaDetail.fields,
      };
    });

    try {
      const result = await generateDerivedDataProduct({
        selectedSchemas: selectedFullSchemas,
        userGoal: userGoal.trim() || undefined,
      });
      setGeneratedProduct(result);
    } catch (e: any) {
      console.error("Error generating derived product:", e);
      setError(e.message || "Failed to generate data product.");
    } finally {
      setIsGenerating(false);
    }
  };
  
  if (isLoadingPage) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-primary"></div>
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

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-background to-secondary/20">
      <AppHeader />
      <main className="flex-grow p-4 sm:p-6 md:p-8">
        <Card className="mb-6 shadow-xl">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Combine className="h-8 w-8 text-primary" />
              <CardTitle className="text-3xl font-headline text-primary">Data Product Playground</CardTitle>
            </div>
            <CardDescription>
              Select existing data products (schemas), define a goal, and let AI generate a new, derived data product.
            </CardDescription>
          </CardHeader>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column: Selection & Goal */}
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="text-xl">1. Select Source Data Products (Pick 1-3)</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[300px] pr-3 border rounded-md p-3">
                <div className="space-y-3">
                  {allSchemas.map(pathInfo => {
                    const pathString = `${pathInfo.sourceKey}.${pathInfo.schemaKey}`;
                    const schemaNameDisplay = String(pathInfo.schemaKey).replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
                    const sourceTitle = enterpriseDataSchemas[pathInfo.sourceKey].title;
                    return (
                      <div key={pathString} className="flex items-center space-x-2 p-2 border rounded-md hover:bg-secondary/50">
                        <Checkbox
                          id={pathString}
                          checked={selectedSchemaPaths.includes(pathString)}
                          onCheckedChange={(checked) => handleSchemaSelection(pathString, checked)}
                          disabled={selectedSchemaPaths.length >= 3 && !selectedSchemaPaths.includes(pathString)}
                        />
                        <Label htmlFor={pathString} className="flex-grow cursor-pointer">
                          <div className="font-medium">{schemaNameDisplay}</div>
                          <div className="text-xs text-muted-foreground flex items-center">
                            {getIcon(enterpriseDataSchemas[pathInfo.sourceKey].icon)}
                            {sourceTitle}
                          </div>
                        </Label>
                      </div>
                    );
                  })}
                </div>
              </ScrollArea>
              
              <div className="mt-4">
                <Label htmlFor="userGoal" className="text-lg font-medium block mb-2">2. Define Your Goal (Optional)</Label>
                <Textarea
                  id="userGoal"
                  placeholder="e.g., 'I want to understand customer lifetime value' or 'Combine sales with marketing campaign effectiveness for regional analysis'"
                  value={userGoal}
                  onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setUserGoal(e.target.value)}
                  className="min-h-[80px]"
                />
              </div>

              <Button onClick={handleSubmit} disabled={isGenerating || selectedSchemaPaths.length === 0} className="w-full mt-6 text-base py-3">
                {isGenerating ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Lightbulb className="mr-2 h-5 w-5" />
                    Generate Derived Data Product
                  </>
                )}
              </Button>
               {error && (
                <Alert variant="destructive" className="mt-4">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Error</AlertTitle>
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>

          {/* Right Column: Generated Product */}
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="text-xl">Derived Data Product</CardTitle>
              <CardDescription>Details of the AI-generated data product will appear here.</CardDescription>
            </CardHeader>
            <CardContent>
              {isGenerating && (
                 <div className="flex flex-col items-center justify-center h-full min-h-[200px] text-muted-foreground">
                    <Loader2 className="h-12 w-12 animate-spin text-primary mb-3" />
                    <p className="text-lg">AI is thinking...</p>
                    <p className="text-sm">This might take a moment.</p>
                 </div>
              )}
              {!isGenerating && generatedProduct && (
                <ScrollArea className="h-[calc(100vh-350px)] pr-2">
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-semibold text-primary text-lg">{generatedProduct.derivedProductName}</h3>
                    </div>
                    <div>
                      <h4 className="font-medium text-sm uppercase tracking-wider text-muted-foreground mb-1">Description:</h4>
                      <p className="text-sm bg-secondary/30 p-2 rounded-md">{generatedProduct.derivedProductDescription}</p>
                    </div>
                     <div>
                      <h4 className="font-medium text-sm uppercase tracking-wider text-muted-foreground mb-1">Potential Fields:</h4>
                      <div className="flex flex-wrap gap-2">
                        {generatedProduct.derivedProductFields.map(field => (
                          <Badge key={field} variant="secondary" className="font-mono text-xs">{field}</Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h4 className="font-medium text-sm uppercase tracking-wider text-muted-foreground mb-1">Source Products:</h4>
                       <ul className="list-disc list-inside text-sm space-y-1">
                        {generatedProduct.sourceSchemas.map(src => (
                          <li key={`${src.sourceSystem}-${src.schemaName}`}>
                            <span className="font-medium">{src.schemaName}</span> <span className="text-muted-foreground"> (from {src.sourceSystem})</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-medium text-sm uppercase tracking-wider text-muted-foreground mb-1">Justification:</h4>
                      <p className="text-sm bg-secondary/30 p-2 rounded-md">{generatedProduct.justification}</p>
                    </div>
                  </div>
                </ScrollArea>
              )}
              {!isGenerating && !generatedProduct && !error && (
                <div className="flex flex-col items-center justify-center h-full min-h-[200px] text-muted-foreground">
                  <Lightbulb className="h-12 w-12 text-primary mb-3 opacity-50" />
                  <p className="text-lg text-center">Your generated data product will appear here once created.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
