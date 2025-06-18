
"use client";

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { AppHeader } from '@/components/layout/AppHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ShieldAlert, CheckCircle, XCircle, Clock, Inbox, Loader2 } from 'lucide-react';
import { getPendingOrRejectedDerivedProducts, updateDerivedProductStatus, type StoredDerivedProduct, type DerivedProductStatus } from '@/lib/derived-product-store';

export default function ManageDerivedProductsPage() {
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoadingPage, setIsLoadingPage] = useState(true);
  const [managedProducts, setManagedProducts] = useState<StoredDerivedProduct[]>([]);

  const loadProducts = useCallback(() => {
    setManagedProducts(getPendingOrRejectedDerivedProducts().sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
  }, []);

  useEffect(() => {
    const role = localStorage.getItem('userRole');
    if (role === 'admin') {
      setIsAdmin(true);
      loadProducts();
    } else {
      router.replace('/login');
    }
    setIsLoadingPage(false);
  }, [router, loadProducts]);

  const handleUpdateStatus = (id: string, status: DerivedProductStatus) => {
    updateDerivedProductStatus(id, status);
    loadProducts(); // Refresh the list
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

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-background to-secondary/20">
      <AppHeader />
      <main className="flex-grow p-4 sm:p-6 md:p-8">
        <Card className="mb-6 shadow-xl">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Inbox className="h-8 w-8 text-primary" />
              <CardTitle className="text-3xl font-headline text-primary">Manage Derived Data Products</CardTitle>
            </div>
            <CardDescription>
              Review, approve, or reject AI-generated data products. Rejected products are kept for future consideration.
            </CardDescription>
          </CardHeader>
        </Card>

        <ScrollArea className="h-[calc(100vh-220px)] pr-4">
          {managedProducts.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {managedProducts.map(storedProduct => {
                const product = storedProduct.product;
                return (
                  <Card key={storedProduct.id} className="shadow-lg hover:shadow-xl transition-shadow duration-300 flex flex-col">
                    <CardHeader className="pb-3">
                      <div className="flex justify-between items-start">
                        <CardTitle className="text-lg text-primary flex-1 mr-2 line-clamp-2">{product.derivedProductName}</CardTitle>
                        <Badge 
                          variant={storedProduct.status === 'rejected' ? 'destructive' : 'secondary'} 
                          className="capitalize shrink-0"
                        >
                          {storedProduct.status === 'pending' && <Clock className="mr-1 h-4 w-4" />}
                          {storedProduct.status === 'rejected' && <XCircle className="mr-1 h-4 w-4" />}
                          {storedProduct.status}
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
                            <h4 className="font-semibold text-xs uppercase tracking-wider text-muted-foreground mb-0.5">Justification:</h4>
                            <p className="text-xs bg-secondary/30 p-1.5 rounded-md line-clamp-3">{product.justification}</p>
                        </div>
                        <p className="text-xs text-muted-foreground mt-2">Generated: {new Date(storedProduct.createdAt).toLocaleString()}</p>
                         {storedProduct.status !== 'pending' &&  <p className="text-xs text-muted-foreground">Last Update: {new Date(storedProduct.updatedAt).toLocaleString()}</p>}
                      </div>
                      
                      {storedProduct.status === 'pending' && (
                        <div className="flex gap-2 pt-3 mt-auto">
                          <Button size="sm" variant="default" onClick={() => handleUpdateStatus(storedProduct.id, 'approved')} className="bg-green-600 hover:bg-green-700 text-white flex-1">
                            <CheckCircle className="mr-1.5 h-4 w-4" /> Approve
                          </Button>
                          <Button size="sm" variant="destructive" onClick={() => handleUpdateStatus(storedProduct.id, 'rejected')} className="flex-1">
                            <XCircle className="mr-1.5 h-4 w-4" /> Reject
                          </Button>
                        </div>
                      )}
                       {storedProduct.status === 'rejected' && (
                        <div className="flex gap-2 pt-3 mt-auto">
                           <Button size="sm" variant="outline" onClick={() => handleUpdateStatus(storedProduct.id, 'pending')} className="flex-1">
                            <Clock className="mr-1.5 h-4 w-4" /> Move to Pending
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center text-muted-foreground min-h-[300px]">
                <Inbox className="h-16 w-16 opacity-50 mb-4" />
                <p className="text-lg">No data products are currently pending or rejected.</p>
                <p className="text-sm">Generated products will appear here for your review.</p>
            </div>
          )}
        </ScrollArea>
      </main>
    </div>
  );
}
