
"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ListChecks, UserCog, Briefcase } from "lucide-react";

interface UserProfileCardProps {
  userName: string;
  userEmail: string;
  department: string;
  accessibleDataProducts: string[];
  pendingTasks: Array<{ id: string; description: string; priority: 'High' | 'Medium' | 'Low' }>;
}

export function UserProfileCard({
  userName,
  userEmail,
  department,
  accessibleDataProducts,
  pendingTasks,
}: UserProfileCardProps) {
  return (
    <Card className="shadow-lg w-full">
      <CardHeader className="pb-3">
        <div className="flex items-start space-x-4">
          <Avatar className="h-16 w-16 border-2 border-primary">
            <AvatarImage src="https://placehold.co/100x100.png" alt={userName} data-ai-hint="user avatar" />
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
            {accessibleDataProducts.map((product) => (
              <Badge key={product} variant="outline" className="font-normal text-xs">
                {product}
              </Badge>
            ))}
            {accessibleDataProducts.length === 0 && <p className="text-xs text-muted-foreground">No data products assigned.</p>}
          </div>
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
