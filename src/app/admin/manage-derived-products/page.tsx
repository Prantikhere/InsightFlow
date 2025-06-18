
"use client";

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { AppHeader } from '@/components/layout/AppHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { ShieldAlert, XCircle, Loader2, PackageSearch, ArchiveRestore, Archive } from 'lucide-react';
import { getRejectedDerivedProducts, updateDerivedProductStatus, type StoredDerivedProduct, type DerivedProductStatus } from '@/lib/derived-product-store';
import { enterpriseDataSchemas, getIcon, type DataSourceKey } from '@/lib/knowledge-base-data';

interface GroupedProductCategory {
  title: string;
  iconName: string;
  products: StoredDerivedProduct[];
}

export default function ManageDerivedProductsPage() {
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoadingPage, setIsLoadingPage] = useState(true);
  const [categorizedProducts, setCategorizedProducts] = useState<GroupedProductCategory[]>([]);
  const [totalProductsCount, setTotalProductsCount] = useState(0);

  const loadRejectedProducts = useCallback(() => {
    const products = getRejectedDerivedProducts().sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
    setTotalProductsCount(products.length);

    const uniqueSourceSystemTitles = Array.from(new Set(
      products.flatMap(p => p.product.sourceSchemas.map(s => s.sourceSystem))
    )).sort();

    const sourceKeyByTitle: Record<string, DataSourceKey> = {};
    (Object.keys(enterpriseDataSchemas) as DataSourceKey[]).forEach(key => {
      sourceKeyByTitle[enterpriseDataSchemas[key].title] = key;
    });

    const newCategorizedProducts = uniqueSourceSystemTitles.map(title => {
      const sourceKey = sourceKeyByTitle[title];
      const iconName = sourceKey ? enterpriseDataSchemas[sourceKey].icon : 'Database';
      return {
        title,
        iconName,
        products: products.filter(p =>
          p.product.sourceSchemas.some(s => s.sourceSystem === title)
        ),
      };
    }).filter(category => category.products.length > 0);

    setCategorizedProducts(newCategorizedProducts);
  }, []);

  useEffect(() => {
    const role = localStorage.getItem('userRole');
    if (role === 'admin') {
      setIsAdmin(true);
      loadRejectedProducts();
    } else {
      router.replace('/login');
    }
    setIsLoadingPage(false);
  }, [router, loadRejectedProducts]);

  const handleMoveToPending = (id: string) => {
    updateDerivedProductStatus(id, 'pending');
    loadRejectedProducts(); // Refresh the list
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

  const renderProductCard = (storedProduct: StoredDerivedProduct) => {
    const product = storedProduct.product;
    return (
      <Card key={storedProduct.id} className="shadow-lg hover:shadow-xl transition-shadow duration-300 flex flex-col">
        <CardHeader className="pb-3">
          <div className="flex justify-between items-start">
            <CardTitle className="text-lg text-primary flex-1 mr-2 line-clamp-2">{product.derivedProductName}</CardTitle>
            <Badge variant="destructive" className="capitalize shrink-0">
              <XCircle className="mr-1 h-4 w-4" /> Rejected
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="flex-grow text-sm space-y-3 flex flex-col justify-between">
          <div>
            <div>
              <h4 className="font-semibold text-xs uppercase tracking-wider text-muted-foreground mb-0.5">Description:</h4>
              <p className="text-xs bg-secondary/30 p-1.5 rounded-md line-clamp-3">{product.derivedProductDescription}</p>
            </div>
            <div className="mt-2">
              <h4 className="font-semibold text-xs uppercase tracking-wider text-muted-foreground mb-0.5">Potential Fields:</h4>
              <div className="flex flex-wrap gap-1">
                {product.derivedProductFields.slice(0, 5).map(field => (
                  <Badge key={field} variant="outline" className="font-mono text-xs">{field}</Badge>
                ))}
                {product.derivedProductFields.length > 5 && <Badge variant="outline" className="font-mono text-xs">...</Badge>}
              </div>
            </div>
            <div className="mt-2">
                <h4 className="font-semibold text-xs uppercase tracking-wider text-muted-foreground mb-0.5">Source Systems:</h4>
                <div className="flex flex-wrap gap-1">
                    {product.sourceSchemas.map(src => (
                        <Badge key={`${src.sourceSystem}-${src.schemaName}`} variant="secondary" className="text-xs">
                            {src.sourceSystem} - {src.schemaName}
                        </Badge>
                    ))}
                </div>
            </div>
            <div className="mt-2">
                <h4 className="font-semibold text-xs uppercase tracking-wider text-muted-foreground mb-0.5">Justification:</h4>
                <p className="text-xs bg-secondary/30 p-1.5 rounded-md line-clamp-3">{product.justification}</p>
            </div>
            <p className="text-xs text-muted-foreground mt-2">Generated: {new Date(storedProduct.createdAt).toLocaleString()}</p>
            <p className="text-xs text-muted-foreground">Rejected on: {new Date(storedProduct.updatedAt).toLocaleString()}</p>
          </div>
          
          <div className="flex gap-2 pt-3 mt-auto">
            <Button size="sm" variant="outline" onClick={() => handleMoveToPending(storedProduct.id)} className="flex-1">
              <ArchiveRestore className="mr-1.5 h-4 w-4" /> Move to Pending Review
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-background to-secondary/20">
      <AppHeader />
      <main className="flex-grow p-4 sm:p-6 md:p-8">
        <Card className="mb-6 shadow-xl">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Archive className="h-8 w-8 text-primary" />
              <CardTitle className="text-3xl font-headline text-primary">Rejected Data Products</CardTitle>
            </div>
            <CardDescription>
              Review previously rejected AI-generated data products. You can move them back to pending for another review cycle.
            </CardDescription>
          </CardHeader>
        </Card>

        <ScrollArea className="h-[calc(100vh-240px)] pr-4">
          {totalProductsCount > 0 ? (
            <Accordion type="multiple" defaultValue={categorizedProducts.map(c => c.title)} className="w-full space-y-4">
              {categorizedProducts.map(category => (
                <AccordionItem value={category.title} key={category.title} className="border bg-card rounded-lg shadow-md">
                  <AccordionTrigger className="px-4 py-3 text-lg hover:no-underline hover:bg-secondary/50 rounded-t-lg">
                    <div className="flex items-center">
                      {getIcon(category.iconName, "h-5 w-5 mr-2.5 text-primary")}
                      <span>{category.title} - Rejected Products </span>
                      <Badge variant="outline" className="ml-2">{category.products.length}</Badge>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="p-4 border-t">
                    {category.products.length > 0 ? (
                       <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                        {category.products.map(renderProductCard)}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">No rejected products in this category.</p>
                    )}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          ) : (
            <div className="flex flex-col items-center justify-center text-muted-foreground min-h-[300px]">
                <PackageSearch className="h-16 w-16 opacity-50 mb-4" />
                <p className="text-lg">No data products are currently in the rejected state.</p>
                <p className="text-sm">Products rejected from the Data Quality Review page will appear here.</p>
            </div>
          )}
        </ScrollArea>
      </main>
    </div>
  );
}
