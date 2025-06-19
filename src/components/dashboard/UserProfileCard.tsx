
"use client";

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ListChecks, UserCog, Briefcase, ChevronDown, ChevronUp } from "lucide-react";

interface UserProfileCardProps {
  userName: string;
  userEmail: string;
  department: string;
  accessibleDataProducts: string[];
  pendingTasks: Array<{ id: string; description: string; priority: 'High' | 'Medium' | 'Low' }>;
}

const INITIAL_PRODUCTS_DISPLAY_LIMIT = 7;

export function UserProfileCard({
  userName,
  userEmail,
  department,
  accessibleDataProducts,
  pendingTasks,
}: UserProfileCardProps) {
  const [showAllProducts, setShowAllProducts] = useState(false);

  const productsToDisplay = showAllProducts
    ? accessibleDataProducts
    : accessibleDataProducts.slice(0, INITIAL_PRODUCTS_DISPLAY_LIMIT);

  return (
    <Card className="shadow-lg w-full">
      <CardHeader className="pb-3">
        <div className="flex items-start space-x-4">
          <Avatar className="h-16 w-16 border-2 border-primary">
            <AvatarImage src="https://firebasestudio.storage.googleapis.com/gallery/images/1489152795/1489152795.jpg" alt={userName} data-ai-hint="woman portrait" />
            <AvatarFallback>{userName.substring(0, 2).toUpperCase()}</AvatarFallback>
          </Avatar>
          <div>
            <CardTitle className="text-2xl font-headline">{userName}</CardTitle>
            <CardDescription className="text-muted-foreground">{userEmail}</CardDescription>
            <Badge variant="secondary" className="mt-1.5 inline-flex items-center">
              <UserCog className="mr-1.5 h-3.5 w-3.5" />
              {department}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="grid gap-3 pt-0">
        <div>
          <h4 className="text-sm font-medium text-primary mb-1.5 flex items-center">
            <Briefcase className="mr-2 h-4 w-4" />
            Accessible Data Products
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {productsToDisplay.map((product) => (
              <Badge key={product} variant="outline" className="font-normal text-xs">
                {product}
              </Badge>
            ))}
            {accessibleDataProducts.length === 0 && <p className="text-xs text-muted-foreground">No data products assigned.</p>}
          </div>
          {accessibleDataProducts.length > INITIAL_PRODUCTS_DISPLAY_LIMIT && (
            <Button
              variant="link"
              size="sm"
              onClick={() => setShowAllProducts(!showAllProducts)}
              className="text-xs h-auto p-0 mt-1.5 text-primary hover:text-primary/80"
            >
              {showAllProducts ? (
                <>
                  See less <ChevronUp className="ml-1 h-3.5 w-3.5" />
                </>
              ) : (
                <>
                  See {accessibleDataProducts.length - INITIAL_PRODUCTS_DISPLAY_LIMIT} more <ChevronDown className="ml-1 h-3.5 w-3.5" />
                </>
              )}
            </Button>
          )}
        </div>
        <div>
          <h4 className="text-sm font-medium text-primary mb-1.5 flex items-center">
            <ListChecks className="mr-2 h-4 w-4" />
            Pending Tasks
          </h4>
          {pendingTasks.length > 0 ? (
            <ul className="space-y-1 text-xs">
              {pendingTasks.map((task) => (
                <li key={task.id} className="flex justify-between items-center p-1.5 bg-secondary/30 rounded-md">
                  <span>{task.description}</span>
                  <Badge
                    variant={task.priority === 'High' ? 'destructive' : task.priority === 'Medium' ? 'default' : 'secondary'}
                    className="capitalize text-xs px-1.5 py-0.5"
                  >
                    {task.priority}
                  </Badge>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-muted-foreground">No pending tasks. Great job!</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
