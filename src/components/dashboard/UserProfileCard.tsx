
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ListChecks, UserCog, Briefcase, Mail, Building } from "lucide-react";

interface UserProfileCardProps {
  userName: string;
  userEmail: string;
  department: string;
  role: string;
  designation: string;
  pendingTasks: Array<{ id: string; description: string; priority: 'High' | 'Medium' | 'Low' }>;
}

export function UserProfileCard({
  userName,
  userEmail,
  department,
  role,
  designation,
  pendingTasks,
}: UserProfileCardProps) {

  return (
    <div className="space-y-4">
        <div className="flex items-center space-x-4">
          <Avatar className="h-20 w-20 border-2 border-primary">
            <AvatarImage src="https://firebasestudio.storage.googleapis.com/gallery/images/1489152795/1489152795.jpg" alt={userName} data-ai-hint="woman portrait" />
            <AvatarFallback>{userName.substring(0, 2).toUpperCase()}</AvatarFallback>
          </Avatar>
          <div>
            <h2 className="text-2xl font-bold text-foreground">{userName}</h2>
            <p className="text-sm text-muted-foreground flex items-center">
                <Mail className="mr-1.5 h-3.5 w-3.5" />{userEmail}
            </p>
             <p className="text-sm text-muted-foreground flex items-center mt-0.5">
                <Briefcase className="mr-1.5 h-3.5 w-3.5" />{designation} ({role})
            </p>
            <Badge variant="secondary" className="mt-1 inline-flex items-center">
              <Building className="mr-1.5 h-3.5 w-3.5" />
              {department}
            </Badge>
          </div>
        </div>
      
      <div>
        <h4 className="text-md font-medium text-primary mb-1.5 flex items-center">
          <ListChecks className="mr-2 h-4 w-4" />
          Pending Tasks
        </h4>
        {pendingTasks.length > 0 ? (
          <ul className="space-y-1.5 text-sm">
            {pendingTasks.map((task) => (
              <li key={task.id} className="flex justify-between items-center p-2 bg-secondary/40 rounded-md shadow-sm">
                <span className="text-foreground/90">{task.description}</span>
                <Badge
                  variant={task.priority === 'High' ? 'destructive' : task.priority === 'Medium' ? 'default' : 'secondary'}
                  className="capitalize text-xs px-1.5 py-0.5 shrink-0"
                >
                  {task.priority}
                </Badge>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">No pending tasks. Great job!</p>
        )}
      </div>
    </div>
  );
}
