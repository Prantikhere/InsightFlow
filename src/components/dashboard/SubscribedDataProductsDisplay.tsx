
"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Layers, Database, ArrowDown, ArrowUp, Info } from "lucide-react";
import type { DataProductHighlight } from "./DepartmentHighlights"; // Reusing the type

interface SubscribedDataProductsDisplayProps {
  products: DataProductHighlight[];
}

const INITIAL_DISPLAY_COUNT = 3;

export function SubscribedDataProductsDisplay({ products }: SubscribedDataProductsDisplayProps) {
  const [showAll, setShowAll] = useState(false);

  const productsToDisplay = showAll ? products : products.slice(0, INITIAL_DISPLAY_COUNT);

  return (
    <div className="space-y-3">
      {productsToDisplay.length > 0 ? (
        productsToDisplay.map((product) => (
          <Card key={product.id} className="bg-card/80 hover:shadow-md transition-shadow">
            <CardHeader className="p-3 pb-1.5">
                <CardTitle className="text-base font-medium text-primary flex items-center">
                 {product.isDerived ? <Layers className="mr-2 h-4 w-4" /> : <Database className="mr-2 h-4 w-4" />}
                 {product.name}
                </CardTitle>
                <CardDescription className="text-xs mt-0.5">{product.category}</CardDescription>
            </CardHeader>
            <CardContent className="p-3 pt-1 space-y-1.5">
              <p className="text-xs text-muted-foreground line-clamp-2">{product.description}</p>
              
              {product.isDerived && product.fields && product.fields.length > 0 && (
                <div>
                  <h5 className="text-xs font-semibold text-foreground/80 mb-0.5">Key Fields:</h5>
                  <div className="flex flex-wrap gap-1">
                    {product.fields.slice(0, 4).map(field => ( // Show a few key fields
                      <Badge key={field} variant="outline" className="font-mono text-xs">{field}</Badge>
                    ))}
                    {product.fields.length > 4 && <Badge variant="outline" className="font-mono text-xs">...</Badge>}
                  </div>
                </div>
              )}

              {product.isDerived && product.sourceSchemas && product.sourceSchemas.length > 0 && (
                <div>
                  <h5 className="text-xs font-semibold text-foreground/80 mb-0.5">Sources:</h5>
                   <div className="flex flex-wrap gap-1">
                    {product.sourceSchemas.map(src => (
                        <Badge key={`${src.sourceSystem}-${src.schemaName}`} variant="secondary" className="text-xs">
                            {src.sourceSystem} - {src.schemaName}
                        </Badge>
                    ))}
                  </div>
                </div>
              )}
               {!product.isDerived && (
                 <div className="mt-1 p-1.5 bg-secondary/30 rounded-md border border-dashed border-primary/20">
                    <p className="text-xs text-primary/70 flex items-start">
                        <Info className="h-3 w-3 mr-1.5 shrink-0 mt-px" />
                        <span>This is a core data product. Field details are in the main Knowledge Base.</span>
                    </p>
                </div>
                )}
            </CardContent>
          </Card>
        ))
      ) : (
        <p className="text-sm text-muted-foreground text-center py-4">
          You do not have access to any specific data products yet.
        </p>
      )}
      {products.length > INITIAL_DISPLAY_COUNT && (
        <div className="pt-2 text-center">
          <Button variant="ghost" onClick={() => setShowAll(!showAll)} className="text-sm text-primary h-auto py-1 px-2">
            {showAll ? (
              <>Show less <ArrowUp className="ml-1.5 h-3.5 w-3.5" /></>
            ) : (
              <>Show {products.length - INITIAL_DISPLAY_COUNT} more <ArrowDown className="ml-1.5 h-3.5 w-3.5" /></>
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
