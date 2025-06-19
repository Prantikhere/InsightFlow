
"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, ExternalLink, Info, Layers, Database } from "lucide-react";

export interface DataProductHighlight {
  id: string;
  name: string;
  description: string;
  category: string;
  isEligible: boolean;
  isDerived: boolean;
  fields?: string[];
  sourceSchemas?: Array<{ sourceSystem: string; schemaName: string }>;
}

interface DepartmentHighlightsProps {
  departmentName: string;
  dataProducts: DataProductHighlight[];
}

export function DepartmentHighlights({ departmentName, dataProducts }: DepartmentHighlightsProps) {
  const [selectedProduct, setSelectedProduct] = useState<DataProductHighlight | null>(null);

  return (
    <>
      <Card className="shadow-lg w-full h-full flex flex-col">
        <CardHeader className="pb-4">
          <CardTitle className="text-xl font-headline text-primary">
            {departmentName} Insights
          </CardTitle>
          <CardDescription>
            Key data products and insights relevant to your department.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex-grow overflow-y-auto space-y-3 pr-2">
          {dataProducts.length > 0 ? (
            dataProducts.map((product) => (
              <Card key={product.id} className="bg-card/80 hover:shadow-md transition-shadow">
                <CardHeader className="p-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-base font-medium">{product.name}</CardTitle>
                      <CardDescription className="text-xs mt-0.5">{product.category}</CardDescription>
                    </div>
                    {product.isEligible && (
                      <span className="text-xs inline-flex items-center text-green-600 dark:text-green-400">
                        <CheckCircle className="h-3.5 w-3.5 mr-1" /> Eligible
                      </span>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="p-3 pt-0">
                  <p className="text-xs text-muted-foreground mb-2 line-clamp-2">{product.description}</p>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" size="sm" className="text-xs w-full sm:w-auto" onClick={() => setSelectedProduct(product)}>
                      Explore <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
                    </Button>
                  </AlertDialogTrigger>
                </CardContent>
              </Card>
            ))
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">
              No specific data products highlighted for your department at this time.
            </p>
          )}
        </CardContent>
      </Card>

      {selectedProduct && (
        <AlertDialogContent className="max-w-lg">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center text-primary">
              {selectedProduct.isDerived ? <Layers className="mr-2 h-5 w-5" /> : <Database className="mr-2 h-5 w-5" />}
              {selectedProduct.name}
            </AlertDialogTitle>
            {/* 
              AlertDialogDescription is removed from here as it was wrapping block elements 
              which is invalid HTML (p containing div/h4).
              If a single sentence description is needed, it can be added here.
              For this UI, the title and the detailed section below seem sufficient.
            */}
          </AlertDialogHeader>

          <div className="pt-2 space-y-3 text-sm max-h-[60vh] overflow-y-auto pr-2"> {/* Added scroll for potentially long content */}
            <div>
              <h4 className="font-semibold text-foreground mb-0.5">Category:</h4>
              <p className="text-muted-foreground">{selectedProduct.category}</p>
            </div>
            <div>
              <h4 className="font-semibold text-foreground mb-0.5">Description:</h4>
              <p className="text-muted-foreground">{selectedProduct.description}</p>
            </div>

            {selectedProduct.isDerived && selectedProduct.fields && selectedProduct.fields.length > 0 && (
              <div>
                <h4 className="font-semibold text-foreground mb-1">Potential Fields:</h4>
                <div className="flex flex-wrap gap-1.5">
                  {selectedProduct.fields.map(field => (
                    <Badge key={field} variant="secondary" className="font-mono text-xs">{field}</Badge>
                  ))}
                </div>
              </div>
            )}

            {selectedProduct.isDerived && selectedProduct.sourceSchemas && selectedProduct.sourceSchemas.length > 0 && (
              <div>
                <h4 className="font-semibold text-foreground mb-1">Source Products:</h4>
                <ul className="list-disc list-inside text-xs space-y-0.5 pl-1 text-muted-foreground">
                  {selectedProduct.sourceSchemas.map(src => (
                    <li key={`${src.sourceSystem}-${src.schemaName}`}>
                      <span className="font-medium text-foreground">{src.schemaName}</span>
                      <span> (from {src.sourceSystem})</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {!selectedProduct.isDerived && (
              <div className="mt-3 p-3 bg-secondary/50 rounded-md border border-dashed border-primary/30">
                  <p className="text-xs text-primary/80 flex items-start">
                      <Info className="h-4 w-4 mr-2 shrink-0 mt-0.5" />
                      <span>This is a core data product example. Its fields and detailed structure can be found in the Admin Knowledge Base.</span>
                  </p>
              </div>
            )}
          </div>

          <AlertDialogFooter>
            <AlertDialogAction onClick={() => setSelectedProduct(null)}>Close</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      )}
    </>
  );
}

// Wrap DepartmentHighlights with AlertDialog root if it's not already part of a shared context
// For this standalone component, we need to wrap its usage context or ensure AlertDialog is a top-level provider.
// A simple way is to wrap the main component part with AlertDialog
export function DepartmentHighlightsWithDialog({ departmentName, dataProducts }: DepartmentHighlightsProps) {
  return (
    <AlertDialog>
      <DepartmentHighlights departmentName={departmentName} dataProducts={dataProducts} />
    </AlertDialog>
  )
}
