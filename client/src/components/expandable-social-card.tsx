import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Minus, CheckCircle } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface ExpandableCardHeaderProps {
  platform: string;
  displayName?: string;
  userImage?: string;
  Icon: React.ComponentType<any>;
  iconColor: string;
  lastUpdated?: Date;
  isExpanded: boolean;
  onToggleExpand: () => void;
  hasExpandableData?: boolean;
}

export function ExpandableCardHeader({
  platform,
  displayName,
  userImage,
  Icon,
  iconColor,
  lastUpdated,
  isExpanded,
  onToggleExpand,
  hasExpandableData = false
}: ExpandableCardHeaderProps) {
  return (
    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1">
          <Icon className={`w-4 h-4 ${iconColor}`} />
          {userImage && (
            <img 
              src={userImage} 
              alt={displayName || platform}
              className="w-6 h-6 rounded-full object-cover"
            />
          )}
        </div>
        <CardTitle className="text-sm font-medium">{displayName || platform}</CardTitle>
        <CheckCircle className="w-4 h-4 text-blue-500" />
      </div>
      
      <div className="flex items-center gap-2">
        {lastUpdated && (
          <span className="text-xs text-muted-foreground">
            Updated: {format(new Date(lastUpdated), 'MMM d, h:mm a')}
          </span>
        )}
        {hasExpandableData && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggleExpand}
            className="h-8 w-8 p-0 hover:bg-muted/50"
          >
            {isExpanded ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          </Button>
        )}
      </div>
    </CardHeader>
  );
}

interface StatItemProps {
  label: string;
  value: string | number;
  isLarge?: boolean;
}

export function StatItem({ label, value, isLarge = false }: StatItemProps) {
  return (
    <div className="space-y-1">
      <p className="text-sm font-medium text-muted-foreground">
        {label}
      </p>
      <p className={cn(
        "font-bold",
        isLarge ? "text-2xl" : "text-lg"
      )}>
        {typeof value === 'number' ? value.toLocaleString() : value}
      </p>
    </div>
  );
}

interface ExpandableContentProps {
  isExpanded: boolean;
  children: React.ReactNode;
}

export function ExpandableContent({ isExpanded, children }: ExpandableContentProps) {
  if (!isExpanded) return null;
  
  return (
    <div className="mt-4 pt-4 border-t border-muted/30 space-y-4">
      {children}
    </div>
  );
}