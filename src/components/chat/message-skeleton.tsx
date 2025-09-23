import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Bot } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function MessageSkeleton() {
  return (
    <div className="flex items-start gap-3 justify-start">
      <Avatar className="h-8 w-8 shrink-0">
        <AvatarFallback>
          <Bot className="h-5 w-5" />
        </AvatarFallback>
      </Avatar>
      <Card className={cn("max-w-[80%] whitespace-pre-wrap rounded-2xl bg-card rounded-bl-none")}>
        <CardContent className="p-3 text-sm">
          <div className="flex items-center justify-center space-x-1">
            <Skeleton className="h-2 w-2 rounded-full" />
            <Skeleton className="h-2 w-2 rounded-full" />
            <Skeleton className="h-2 w-2 rounded-full" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
