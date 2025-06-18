
"use client";

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { enterpriseDataSchemas, getIcon, type DataSourceKey, type SchemaKey } from '@/lib/knowledge-base-data';
import { getApprovedDerivedProducts, type StoredDerivedProduct } from '@/lib/derived-product-store';
import { AppHeader } from '@/components/layout/AppHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ShieldAlert, CheckCircle, PackagePlus, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button'; // Ensure Button is imported if used in fallback

export default function KnowledgeBasePage() {
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [approvedProducts, setApprovedProducts] = useState<StoredDerivedProduct[]>([]);

  const loadApprovedProducts = useCallback(() => {
    setApprovedProducts(getApprovedDerivedProducts());
  }, []);

  useEffect(() => {
    const role = localStorage.getItem('userRole');
    if (role === 'admin') {
      setIsAdmin(true);
      loadApprovedProducts();
    } else {
      router.replace('/login');
    }
    setIsLoading(false);
  }, [router, loadApprovedProducts]);

  if (isLoading) {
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
  
  const dataSources = Object.keys(enterpriseDataSchemas) as DataSourceKey[];

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-background to-secondary/20">
      <AppHeader />
      <main className="flex-grow p-4 sm:p-6 md:p-8">
        <Card className="mb-6 shadow-xl">
          <CardHeader>
            <CardTitle className="text-3xl font-headline text-primary">Enterprise Knowledge Base</CardTitle>
            <CardDescription>
              A comprehensive catalog of available data schemas, data products, and approved derived data products.
            </CardDescription>
          </CardHeader>
        </Card>

        <ScrollArea className="h-[calc(100vh-220px)] pr-4">
          <div className="mb-8">
            <h2 className="text-2xl font-semibold text-foreground mb-4 flex items-center">
              <PackagePlus className="h-7 w-7 mr-2 text-accent" />
              Approved Derived Data Products
            </h2>
            {approvedProducts.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {approvedProducts.map(storedProduct => {
                  const product = storedProduct.product;
                  return (
                    <Card key={storedProduct.id} className="shadow-lg hover:shadow-xl transition-shadow duration-300">
                      <CardHeader className="pb-3">
                        <div className="flex justify-between items-start">
                            <CardTitle className="text-lg text-primary">{product.derivedProductName}</CardTitle>
                            <Badge variant="default" className="bg-green-600 text-white">
                                <CheckCircle className="mr-1 h-4 w-4" /> Approved
                            </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="text-sm space-y-2">
                        <div>
                          <h4 className="font-semibold text-xs uppercase tracking-wider text-muted-foreground mb-0.5">Description:</h4>
                          <p className="text-xs bg-secondary/30 p-1.5 rounded-md line-clamp-3">{product.derivedProductDescription}</p>
                        </div>
                        <div>
                          <h4 className="font-semibold text-xs uppercase tracking-wider text-muted-foreground mb-0.5">Potential Fields:</h4>
                          <div className="flex flex-wrap gap-1">
                            {product.derivedProductFields.slice(0, 5).map(field => ( // Show a few fields
                              <Badge key={field} variant="outline" className="font-mono text-xs">{field}</Badge>
                            ))}
                            {product.derivedProductFields.length > 5 && <Badge variant="outline" className="font-mono text-xs">...</Badge>}
                          </div>
                        </div>
                        <div>
                          <h4 className="font-semibold text-xs uppercase tracking-wider text-muted-foreground mb-0.5">Source Products:</h4>
                          <ul className="list-disc list-inside text-xs space-y-0.5 pl-1">
                            {product.sourceSchemas.map(src => (
                              <li key={`${src.sourceSystem}-${src.schemaName}`}>
                                <span className="font-medium">{src.schemaName}</span>
                                <span className="text-muted-foreground text-xs"> (from {src.sourceSystem})</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">Created: {new Date(storedProduct.createdAt).toLocaleDateString()}</p>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <p className="text-muted-foreground">No derived data products have been approved yet.</p>
            )}
          </div>
          
          <h2 className="text-2xl font-semibold text-foreground mb-4 mt-8">Core Data Sources & Schemas</h2>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 xl:grid-cols-3">
            {dataSources.map((sourceKey) => {
              const dataSource = enterpriseDataSchemas[sourceKey];
              const schemaKeys = Object.keys(dataSource.schemas) as SchemaKey<typeof sourceKey>[];
              
              return (
                <Card key={sourceKey} className="shadow-lg hover:shadow-xl transition-shadow duration-300 flex flex-col">
                  <CardHeader className="pb-3">
                    <div className="flex items-center">
                      {getIcon(dataSource.icon, "h-6 w-6 mr-2 text-primary")}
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
