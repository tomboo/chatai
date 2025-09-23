"use client";

import { useEffect, useRef } from "react";
import type { ScrollArea } from "@/components/ui/scroll-area";
import { ScrollArea as ScrollAreaComponent } from "@/components/ui/scroll-area";
import type { Message } from "@/app/page";
import { ChatMessage } from "./chat-message";
import { MessageSkeleton } from "./message-skeleton";

interface ChatMessagesProps {
  messages: Message[];
  isLoading: boolean;
}

export function ChatMessages({ messages, isLoading }: ChatMessagesProps) {
  const scrollAreaRef = useRef<React.ElementRef<typeof ScrollArea>>(null);

  useEffect(() => {
    if (scrollAreaRef.current) {
      const viewport = scrollAreaRef.current.querySelector('div[data-radix-scroll-area-viewport]');
      if (viewport) {
        setTimeout(() => {
          viewport.scrollTo({
            top: viewport.scrollHeight,
            behavior: "smooth",
          });
        }, 100);
      }
    }
  }, [messages, isLoading]);

  return (
    <ScrollAreaComponent className="flex-1" ref={scrollAreaRef}>
      <div className="p-4 md:p-6 space-y-6">
        {messages.map((message, index) => (
          <ChatMessage key={index} message={message} />
        ))}
        {isLoading && <MessageSkeleton />}
      </div>
    </ScrollAreaComponent>
  );
}
