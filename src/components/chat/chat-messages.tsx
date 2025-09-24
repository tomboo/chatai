"use client";

import { useEffect, useRef } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { Message } from "@/lib/chat-service";
import { ChatMessage } from "./chat-message";
import { MessageSkeleton } from "./message-skeleton";
import { FolderOpen } from "lucide-react";

interface ChatMessagesProps {
  messages: Message[];
  isLoading: boolean;
  hasActiveChat: boolean;
}

export function ChatMessages({ messages, isLoading, hasActiveChat }: ChatMessagesProps) {
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollAreaRef.current) {
      setTimeout(() => {
        scrollAreaRef.current!.scrollTo({
          top: scrollAreaRef.current!.scrollHeight,
          behavior: "smooth",
        });
      }, 100);
    }
  }, [messages, isLoading]);

  const showWelcomeMessage = !hasActiveChat && !isLoading;

  return (
    <ScrollArea className="flex-1" viewportRef={scrollAreaRef}>
      <div className="p-4 md:p-6 space-y-6">
        {showWelcomeMessage && (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground text-center">
            <FolderOpen className="w-16 h-16 mb-4" />
            <h2 className="text-xl font-semibold mb-2">Welcome to your project!</h2>
            <p>Start a new conversation by clicking the "New Chat" button in the sidebar.</p>
          </div>
        )}
        {messages.map((message, index) => (
          <ChatMessage key={index} message={message} />
        ))}
        {isLoading && <MessageSkeleton />}
      </div>
    </ScrollArea>
  );
}