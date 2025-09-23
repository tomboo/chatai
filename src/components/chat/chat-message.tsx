import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Bot, User } from "lucide-react";
import type { Message } from "@/app/page";

interface ChatMessageProps {
  message: Message;
}

export function ChatMessage({ message: { role, content } }: ChatMessageProps) {
  return (
    <div
      className={cn(
        "flex items-start gap-3",
        role === "user" ? "justify-end" : "justify-start"
      )}
    >
      {role === "assistant" && (
        <Avatar className="h-8 w-8 shrink-0">
          <AvatarFallback>
            <Bot className="h-5 w-5" />
          </AvatarFallback>
        </Avatar>
      )}
      <Card
        className={cn(
          "max-w-[80%] whitespace-pre-wrap rounded-2xl",
          role === "user"
            ? "bg-primary text-primary-foreground rounded-br-none"
            : "bg-card rounded-bl-none"
        )}
      >
        <CardContent className="p-3 text-sm">{content}</CardContent>
      </Card>
      {role === "user" && (
        <Avatar className="h-8 w-8 shrink-0">
          <AvatarFallback>
            <User className="h-5 w-5" />
          </AvatarFallback>
        </Avatar>
      )}
    </div>
  );
}
