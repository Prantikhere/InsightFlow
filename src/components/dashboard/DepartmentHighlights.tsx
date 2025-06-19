
"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, ExternalLink, Info, Layers, Database, PlusCircle, Check, ArrowDown, ArrowUp } from "lucide-react";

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
  onSubscribe: (productName: string) => boolean; // Returns true on success
}

const INITIAL_DISPLAY_COUNT = 3;

export function DepartmentHighlights({ departmentName, dataProducts, onSubscribe }: DepartmentHighlightsProps) {
  const [selectedProduct, setSelectedProduct] = useState<DataProductHighlight | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [requestedProducts, setRequestedProducts] = useState<Set<string>>(new Set());

  const productsToDisplay = showAll ? dataProducts : dataProducts.slice(0, INITIAL_DISPLAY_COUNT);

  const handleSubscribeClick = (product: DataProductHighlight) => {
    if (onSubscribe(product.name)) {
      setRequestedProducts(prev => new Set(prev).add(product.id));
    }
  };

  return (
    <>
      <Card className="shadow-lg w-full flex flex-col">
        <CardHeader className="pb-4">
          <CardTitle className="text-xl font-headline text-primary">
            Key Data Products for {departmentName}
          </CardTitle>
          <CardDescription>
            Explore and request access to data products relevant to your department.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex-grow overflow-y-auto space-y-3 pr-2">
          {productsToDisplay.length > 0 ? (
            productsToDisplay.map((product) => (
              <Card key={product.id} className="bg-card/80 hover:shadow-md transition-shadow">
                <CardHeader className="p-3 pb-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-base font-medium">{product.name}</CardTitle>
                      <CardDescription className="text-xs mt-0.5">{product.category}</CardDescription>
                    </div>
                     {product.isEligible && !requestedProducts.has(product.id) && (
                       <Badge variant="default" className="bg-green-600 text-white text-xs">
                        <CheckCircle className="mr-1 h-3 w-3"/>Eligible
                       </Badge>
                    )}
                    {requestedProducts.has(product.id) && (
                       <Badge variant="secondary" className="text-xs">
                        <Check className="mr-1 h-3 w-3"/>Request Sent
                       </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="p-3 pt-1">
                  <p className="text-xs text-muted-foreground mb-2.5 line-clamp-2">{product.description}</p>
                  <div className="flex items-center gap-2">
                    <AlertDialogTrigger asChild>
                      <Button variant="outline" size="sm" className="text-xs flex-1 sm:flex-none" onClick={() => setSelectedProduct(product)}>
                        Explore <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
                      </Button>
                    </AlertDialogTrigger>
                    {product.isEligible && (
                      <Button 
                        variant="default" 
                        size="sm" 
                        className="text-xs flex-1 sm:flex-none bg-accent hover:bg-accent/90"
                        onClick={() => handleSubscribeClick(product)}
                        disabled={requestedProducts.has(product.id)}
                      >
                        {requestedProducts.has(product.id) ? (
                          <>Request Sent <Check className="ml-1.5 h-3.5 w-3.5" /></>
                        ) : (
                          <>Request Access <PlusCircle className="ml-1.5 h-3.5 w-3.5" /></>
                        )}
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">
              No specific data products highlighted for your department at this time.
            </p>
          )}
          {dataProducts.length > INITIAL_DISPLAY_COUNT && (
            <div className="pt-2 text-center">
              <Button variant="ghost" onClick={() => setShowAll(!showAll)} className="text-sm text-primary">
                {showAll ? (
                  <>Show less <ArrowUp className="ml-1.5 h-4 w-4" /></>
                ) : (
                  <>Show more ({dataProducts.length - INITIAL_DISPLAY_COUNT} more) <ArrowDown className="ml-1.5 h-4 w-4" /></>
                )}
              </Button>
            </div>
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
          </AlertDialogHeader>

          <div className="pt-2 space-y-3 text-sm max-h-[60vh] overflow-y-auto pr-2">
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

export function DepartmentHighlightsWithDialog({ departmentName, dataProducts, onSubscribe }: DepartmentHighlightsProps) {
  return (
    <AlertDialog>
      <DepartmentHighlights departmentName={departmentName} dataProducts={dataProducts} onSubscribe={onSubscribe} />
    </AlertDialog>
  )
}
