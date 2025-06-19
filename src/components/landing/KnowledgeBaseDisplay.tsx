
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
    <div className="p-0 sm:p-1 md:p-2">
      <Card className="mb-4 shadow-lg bg-card/70 backdrop-blur-sm">
        <CardHeader className="p-3 sm:p-4">
          <CardTitle className="text-base sm:text-lg font-headline text-primary">Enterprise Knowledge Base</CardTitle>
          <CardDescription className="text-xs sm:text-sm">
            A catalog of data schemas and approved derived data products.
          </CardDescription>
        </CardHeader>
      </Card>

        <div className="mb-6">
          <h2 className="text-lg sm:text-xl font-semibold text-foreground mb-2 sm:mb-3 flex items-center">
            <PackagePlus className="h-5 w-5 sm:h-6 sm:w-6 mr-2 text-accent" />
            Approved Derived Products
          </h2>
          {approvedProducts.length > 0 ? (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-2"> {/* Adjusted for potentially narrower left panel */}
              {approvedProducts.map(storedProduct => {
                const product = storedProduct.product;
                return (
                  <Card key={storedProduct.id} className="shadow-md hover:shadow-lg transition-shadow duration-300 bg-card/90">
                    <CardHeader className="p-2 sm:p-3 pb-1 sm:pb-2">
                      <div className="flex justify-between items-start">
                          <CardTitle className="text-sm sm:text-base text-primary">{product.derivedProductName}</CardTitle>
                          <Badge variant="default" className="bg-green-600 text-white text-xs px-1.5 py-0.5">
                              <CheckCircle className="mr-1 h-3 w-3" /> Approved
                          </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="p-2 sm:p-3 pt-1 text-xs space-y-1 sm:space-y-1.5">
                      <div>
                        <h4 className="font-semibold text-xs uppercase tracking-wider text-muted-foreground mb-0.5">Description:</h4>
                        <p className="text-xs bg-secondary/30 p-1 rounded-md line-clamp-2">{product.derivedProductDescription}</p>
                      </div>
                      <div>
                        <h4 className="font-semibold text-xs uppercase tracking-wider text-muted-foreground mb-0.5">Fields:</h4>
                        <div className="flex flex-wrap gap-1">
                          {product.derivedProductFields.slice(0, 4).map(field => (
                            <Badge key={field} variant="outline" className="font-mono text-xs px-1 py-0">{field}</Badge>
                          ))}
                          {product.derivedProductFields.length > 4 && <Badge variant="outline" className="font-mono text-xs px-1 py-0">...</Badge>}
                        </div>
                      </div>
                      <div>
                        <h4 className="font-semibold text-xs uppercase tracking-wider text-muted-foreground mb-0.5">Sources:</h4>
                        <ul className="list-disc list-inside text-xs space-y-0.5 pl-1">
                          {product.sourceSchemas.map(src => (
                            <li key={`${src.sourceSystem}-${src.schemaName}`}>
                              <span className="font-medium">{src.schemaName}</span>
                              <span className="text-muted-foreground text-xs"> (from {src.sourceSystem})</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">Created: {new Date(storedProduct.createdAt).toLocaleDateString()}</p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <p className="text-muted-foreground text-xs sm:text-sm">No derived data products have been approved yet.</p>
          )}
        </div>
        
        <h2 className="text-lg sm:text-xl font-semibold text-foreground mb-2 sm:mb-3 mt-4 sm:mt-6">Core Data Sources & Schemas</h2>
        <div className="space-y-3">
          {dataSources.map((sourceKey) => {
            const dataSource = enterpriseDataSchemas[sourceKey];
            const schemaKeys = Object.keys(dataSource.schemas) as SchemaKey<typeof sourceKey>[];
            
            return (
              <Card key={sourceKey} className="shadow-md hover:shadow-lg transition-shadow duration-300 flex flex-col bg-card/90">
                <CardHeader className="p-2 sm:p-3 pb-1 sm:pb-2">
                  <div className="flex items-center">
                    {getIcon(dataSource.icon, "h-4 w-4 sm:h-5 sm:w-5 mr-1.5 text-primary")}
                    <CardTitle className="text-base sm:text-lg">{dataSource.title}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="flex-grow p-2 sm:p-3 pt-0">
                  <Accordion type="single" collapsible className="w-full">
                    {schemaKeys.map((schemaKey) => {
                      const schema = dataSource.schemas[schemaKey];
                      return (
                        <AccordionItem value={`${sourceKey}-${String(schemaKey)}`} key={String(schemaKey)} className="border-b-0 last:border-b-0">
                          <AccordionTrigger className="text-xs sm:text-sm font-medium hover:text-accent py-1.5 sm:py-2">
                            {String(schemaKey).replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                          </AccordionTrigger>
                          <AccordionContent className="text-xs pb-1 sm:pb-2">
                            <p className="mb-1 sm:mb-1.5 text-muted-foreground">{schema.description}</p>
                            
                            <div className="mb-1 sm:mb-1.5">
                              <h4 className="font-semibold text-foreground mb-0.5 sm:mb-1 text-xs uppercase tracking-wider">Fields:</h4>
                              <div className="flex flex-wrap gap-1">
                                {schema.fields.map(field => (
                                  <Badge key={field} variant="secondary" className="font-mono text-xs px-1 py-0">
                                    {field}
                                  </Badge>
                                ))}
                              </div>
                            </div>

                            <div>
                              <h4 className="font-semibold text-foreground mb-0.5 sm:mb-1 text-xs uppercase tracking-wider">Example Data Products:</h4>
                              <div className="flex flex-wrap gap-1">
                                {schema.data_product_examples.map(dp => (
                                  <Badge key={dp} variant="outline" className="text-xs bg-accent/10 border-accent/50 text-accent-foreground hover:bg-accent/20 px-1 py-0">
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

