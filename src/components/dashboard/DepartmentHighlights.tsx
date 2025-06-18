
"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle, ExternalLink } from "lucide-react";

export interface DataProductHighlight { // Exporting the type
  id: string;
  name: string;
  description: string;
  category: string;
  isEligible: boolean;
}

interface DepartmentHighlightsProps {
  departmentName: string;
  dataProducts: DataProductHighlight[];
}

export function DepartmentHighlights({ departmentName, dataProducts }: DepartmentHighlightsProps) {
  return (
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
                <Button variant="outline" size="sm" className="text-xs w-full sm:w-auto">
                  Explore <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
                </Button>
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
  );
}
