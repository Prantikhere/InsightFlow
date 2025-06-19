
"use client";

import { useEffect, useState, useCallback } from 'react';
import { enterpriseDataSchemas, getIcon, type DataSourceKey, type SchemaKey } from '@/lib/knowledge-base-data';
import { getApprovedDerivedProducts, type StoredDerivedProduct } from '@/lib/derived-product-store';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { CheckCircle, PackagePlus, Loader2 } from 'lucide-react';

export function KnowledgeBaseDisplay() {
  const [isLoading, setIsLoading] = useState(true);
  const [approvedProducts, setApprovedProducts] = useState<StoredDerivedProduct[]>([]);

  const loadApprovedProducts = useCallback(() => {
    setApprovedProducts(getApprovedDerivedProducts());
  }, []);

  useEffect(() => {
    loadApprovedProducts();
    setIsLoading(false);
  }, [loadApprovedProducts]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-150px)] bg-transparent">
        <Loader2 className="animate-spin rounded-full h-12 w-12 text-primary" />
      </div>
    );
  }
  
  const dataSources = Object.keys(enterpriseDataSchemas) as DataSourceKey[];

  return (
    <div className="p-0 sm:p-2 md:p-4">
      <Card className="mb-6 shadow-xl bg-card/70 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-2xl sm:text-3xl font-headline text-primary">Enterprise Knowledge Base</CardTitle>
          <CardDescription className="text-sm sm:text-base">
            A comprehensive catalog of available data schemas and approved derived data products.
          </CardDescription>
        </CardHeader>
      </Card>

        <div className="mb-8">
          <h2 className="text-xl sm:text-2xl font-semibold text-foreground mb-3 sm:mb-4 flex items-center">
            <PackagePlus className="h-6 w-6 sm:h-7 sm:w-7 mr-2 text-accent" />
            Approved Derived Data Products
          </h2>
          {approvedProducts.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-2"> {/* Adjusted for potentially narrower left panel */}
              {approvedProducts.map(storedProduct => {
                const product = storedProduct.product;
                return (
                  <Card key={storedProduct.id} className="shadow-lg hover:shadow-xl transition-shadow duration-300 bg-card/90">
                    <CardHeader className="pb-2 sm:pb-3">
                      <div className="flex justify-between items-start">
                          <CardTitle className="text-md sm:text-lg text-primary">{product.derivedProductName}</CardTitle>
                          <Badge variant="default" className="bg-green-600 text-white text-xs sm:text-sm">
                              <CheckCircle className="mr-1 h-3.5 w-3.5 sm:h-4 sm:w-4" /> Approved
                          </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="text-xs sm:text-sm space-y-1.5 sm:space-y-2">
                      <div>
                        <h4 className="font-semibold text-xs uppercase tracking-wider text-muted-foreground mb-0.5">Description:</h4>
                        <p className="text-xs bg-secondary/30 p-1.5 rounded-md line-clamp-3">{product.derivedProductDescription}</p>
                      </div>
                      <div>
                        <h4 className="font-semibold text-xs uppercase tracking-wider text-muted-foreground mb-0.5">Potential Fields:</h4>
                        <div className="flex flex-wrap gap-1">
                          {product.derivedProductFields.slice(0, 5).map(field => (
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
            <p className="text-muted-foreground text-sm sm:text-base">No derived data products have been approved yet.</p>
          )}
        </div>
        
        <h2 className="text-xl sm:text-2xl font-semibold text-foreground mb-3 sm:mb-4 mt-6 sm:mt-8">Core Data Sources & Schemas</h2>
        <div className="space-y-4">
          {dataSources.map((sourceKey) => {
            const dataSource = enterpriseDataSchemas[sourceKey];
            const schemaKeys = Object.keys(dataSource.schemas) as SchemaKey<typeof sourceKey>[];
            
            return (
              <Card key={sourceKey} className="shadow-lg hover:shadow-xl transition-shadow duration-300 flex flex-col bg-card/90">
                <CardHeader className="pb-2 sm:pb-3">
                  <div className="flex items-center">
                    {getIcon(dataSource.icon, "h-5 w-5 sm:h-6 sm:w-6 mr-2 text-primary")}
                    <CardTitle className="text-lg sm:text-xl">{dataSource.title}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="flex-grow">
                  <Accordion type="single" collapsible className="w-full">
                    {schemaKeys.map((schemaKey) => {
                      const schema = dataSource.schemas[schemaKey];
                      return (
                        <AccordionItem value={`${sourceKey}-${String(schemaKey)}`} key={String(schemaKey)} className="border-b-0">
                          <AccordionTrigger className="text-sm sm:text-base font-medium hover:text-accent py-2 sm:py-3">
                            {String(schemaKey).replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                          </AccordionTrigger>
                          <AccordionContent className="text-xs sm:text-sm pb-2 sm:pb-3">
                            <p className="mb-2 sm:mb-3 text-muted-foreground">{schema.description}</p>
                            
                            <div className="mb-2 sm:mb-3">
                              <h4 className="font-semibold text-foreground mb-1 sm:mb-1.5 text-xs uppercase tracking-wider">Fields:</h4>
                              <div className="flex flex-wrap gap-1 sm:gap-1.5">
                                {schema.fields.map(field => (
                                  <Badge key={field} variant="secondary" className="font-mono text-xs">
                                    {field}
                                  </Badge>
                                ))}
                              </div>
                            </div>

                            <div>
                              <h4 className="font-semibold text-foreground mb-1 sm:mb-1.5 text-xs uppercase tracking-wider">Example Data Products:</h4>
                              <div className="flex flex-wrap gap-1 sm:gap-1.5">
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
    </div>
  );
}
