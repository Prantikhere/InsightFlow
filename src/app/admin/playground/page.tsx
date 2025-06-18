
"use client";

import { useEffect, useState, type ChangeEvent, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { AppHeader } from '@/components/layout/AppHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { enterpriseDataSchemas, getIcon, type DataSourceKey, type SchemaDetail, type SchemaKey } from '@/lib/knowledge-base-data';
import { generateDerivedDataProduct, type SelectedSchemaInput } from '@/ai/flows/generate-derived-data-product-flow';
import { addDerivedProduct, updateDerivedProductStatus, type StoredDerivedProduct, type DerivedProductStatus, findDerivedProductById } from '@/lib/derived-product-store';
import { Lightbulb, Combine, ShieldAlert, AlertCircle, Loader2, CheckCircle, XCircle, Clock } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';

interface FullSchemaPath {
  sourceKey: DataSourceKey;
  schemaKey: string; 
  schemaDetail: SchemaDetail;
}

export default function DataProductPlaygroundPage() {
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoadingPage, setIsLoadingPage] = useState(true);
  const [isGenerating, setIsGenerating]  = useState(false);

  const [allSchemas, setAllSchemas] = useState<FullSchemaPath[]>([]);
  const [selectedSchemaPaths, setSelectedSchemaPaths] = useState<string[]>([]); 
  const [userGoal, setUserGoal] = useState('');
  const [lastGeneratedProduct, setLastGeneratedProduct] = useState<StoredDerivedProduct | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refreshLastGeneratedProductStatus = useCallback((productId: string | null) => {
    if (productId) {
        const updatedProduct = findDerivedProductById(productId);
        if (updatedProduct) {
            setLastGeneratedProduct(updatedProduct);
        } else {
            // Product might have been deleted or ID is stale
            setLastGeneratedProduct(null);
        }
    }
  }, []);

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
    
    // If there's a last generated product ID in session storage, try to load it
    const lastProductId = sessionStorage.getItem('lastGeneratedProductIdPlayground');
    if (lastProductId) {
      refreshLastGeneratedProductStatus(lastProductId);
    }

  }, [router, refreshLastGeneratedProductStatus]);

  const handleSchemaSelection = (path: string, checked: boolean | string) => {
    setSelectedSchemaPaths(prev => {
      if (checked) {
        if (prev.length < 3 && !prev.includes(path)) {
          return [...prev, path];
        }
        return prev; 
      } else {
        return prev.filter(p => p !== path);
      }
    });
  };

  const handleGenerateSubmit = async () => {
    if (selectedSchemaPaths.length === 0 || selectedSchemaPaths.length > 3) {
      setError("Please select 1 to 3 data products to combine.");
      return;
    }
    setError(null);
    setIsGenerating(true);
    setLastGeneratedProduct(null); // Clear previous one before generating new
    sessionStorage.removeItem('lastGeneratedProductIdPlayground');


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
      const newStoredProduct = addDerivedProduct(result);
      setLastGeneratedProduct(newStoredProduct);
      sessionStorage.setItem('lastGeneratedProductIdPlayground', newStoredProduct.id);
    } catch (e: any) {
      console.error("Error generating derived product:", e);
      setError(e.message || "Failed to generate data product.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleUpdateStatusForLastGenerated = (status: DerivedProductStatus) => {
    if (lastGeneratedProduct) {
        const updatedProduct = updateDerivedProductStatus(lastGeneratedProduct.id, status);
        if (updatedProduct) {
            setLastGeneratedProduct(updatedProduct);
             // If approved or rejected, it will move off the 'pending' list, 
             // so it might not be "last generated AND pending" anymore.
             // Depending on UX, might want to clear it or show status.
             // For now, just update it. If status is no longer 'pending', buttons might disappear.
        }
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

  const renderLastGeneratedProductCard = (storedProduct: StoredDerivedProduct) => {
    const product = storedProduct.product;
    return (
      <Card className="shadow-md mb-4 border-2 border-primary">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardTitle className="text-lg text-primary">{product.derivedProductName}</CardTitle>
            <Badge variant={storedProduct.status === 'approved' ? 'default' : storedProduct.status === 'rejected' ? 'destructive' : 'secondary'} className="capitalize">
              {storedProduct.status === 'approved' && <CheckCircle className="mr-1 h-4 w-4" />}
              {storedProduct.status === 'rejected' && <XCircle className="mr-1 h-4 w-4" />}
              {storedProduct.status === 'pending' && <Clock className="mr-1 h-4 w-4" />}
              {storedProduct.status}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="text-sm space-y-2">
          <div>
            <h4 className="font-medium text-xs uppercase tracking-wider text-muted-foreground mb-0.5">Description:</h4>
            <p className="text-xs bg-secondary/30 p-1.5 rounded-md">{product.derivedProductDescription}</p>
          </div>
          <div>
            <h4 className="font-medium text-xs uppercase tracking-wider text-muted-foreground mb-0.5">Potential Fields:</h4>
            <div className="flex flex-wrap gap-1">
              {product.derivedProductFields.map(field => (
                <Badge key={field} variant="outline" className="font-mono text-xs">{field}</Badge>
              ))}
            </div>
          </div>
          <div>
            <h4 className="font-medium text-xs uppercase tracking-wider text-muted-foreground mb-0.5">Source Products:</h4>
            <ul className="list-disc list-inside text-xs space-y-0.5 pl-1">
              {product.sourceSchemas.map(src => (
                <li key={`${src.sourceSystem}-${src.schemaName}`}>
                  <span className="font-medium">{src.schemaName}</span> <span className="text-muted-foreground"> (from {src.sourceSystem})</span>
                </li>
              ))}
            </ul>
          </div>
           <div>
            <h4 className="font-medium text-xs uppercase tracking-wider text-muted-foreground mb-0.5">Justification:</h4>
            <p className="text-xs bg-secondary/30 p-1.5 rounded-md">{product.justification}</p>
          </div>
          {storedProduct.status === 'pending' && (
            <div className="flex gap-2 pt-2">
              <Button size="sm" variant="default" onClick={() => handleUpdateStatusForLastGenerated('approved')} className="bg-green-600 hover:bg-green-700 text-white">
                <CheckCircle className="mr-1.5 h-4 w-4" /> Approve
              </Button>
              <Button size="sm" variant="destructive" onClick={() => handleUpdateStatusForLastGenerated('rejected')}>
                <XCircle className="mr-1.5 h-4 w-4" /> Reject
              </Button>
            </div>
          )}
           <p className="text-xs text-muted-foreground mt-2">
            {(storedProduct.status === 'approved' || storedProduct.status === 'rejected') && `Actioned on: ${new Date(storedProduct.updatedAt).toLocaleString()}`}
            {storedProduct.status === 'pending' && `Generated: ${new Date(storedProduct.createdAt).toLocaleString()}`}
           </p>
        </CardContent>
      </Card>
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
              Select existing data products, define a goal, and let AI generate a new, derived data product. 
              Review the generated product below or go to the "Data Quality" page to see all pending products.
            </CardDescription>
          </CardHeader>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="shadow-lg lg:col-span-1">
            <CardHeader>
              <CardTitle className="text-xl">1. Select Source Data Products (Pick 1-3)</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[250px] pr-3 border rounded-md p-3">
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
                            {getIcon(enterpriseDataSchemas[pathInfo.sourceKey].icon, "h-4 w-4 mr-1")}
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

              <Button onClick={handleGenerateSubmit} disabled={isGenerating || selectedSchemaPaths.length === 0} className="w-full mt-6 text-base py-3">
                {isGenerating ? (
                  <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Generating...</>
                ) : (
                  <><Lightbulb className="mr-2 h-5 w-5" /> Generate Derived Data Product</>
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

          <div className="lg:col-span-2">
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="text-xl">Latest AI-Generated Data Product</CardTitle>
                <CardDescription>Review the latest AI-generated data product. Further actions can be taken on the "Data Quality" page.</CardDescription>
              </CardHeader>
              <CardContent>
                {isGenerating && (
                   <div className="flex flex-col items-center justify-center h-full min-h-[150px] text-muted-foreground">
                      <Loader2 className="h-10 w-10 animate-spin text-primary mb-2" />
                      <p className="text-md">AI is crafting your product...</p>
                   </div>
                )}
                {!isGenerating && lastGeneratedProduct && renderLastGeneratedProductCard(lastGeneratedProduct)}
                {!isGenerating && !lastGeneratedProduct && !error && (
                  <div className="flex flex-col items-center justify-center h-full min-h-[150px] text-muted-foreground">
                    <Lightbulb className="h-10 w-10 text-primary mb-2 opacity-50" />
                    <p className="text-md text-center">Your newest generated data product will appear here.</p>
                  </div>
                )}
                 {!isGenerating && !lastGeneratedProduct && error && (
                  <div className="flex flex-col items-center justify-center h-full min-h-[150px] text-destructive">
                    <AlertCircle className="h-10 w-10 mb-2 opacity-70" />
                    <p className="text-md text-center">Could not generate product. See error above.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
