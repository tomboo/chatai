"use client";

import { useState } from "react";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { getAIResponse } from "./actions";
import { ChatInput } from "@/components/chat/chat-input";
import { ChatMessages } from "@/components/chat/chat-messages";
import { Logo } from "@/components/icons";
import { RefreshCw } from "lucide-react";

export interface Message {
  role: "user" | "assistant";
  content: string;
}

const formSchema = z.object({
  prompt: z.string().min(1),
});

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleNewChat = () => {
    setMessages([]);
  };

  const handleSubmit = async (values: z.infer<typeof formSchema>) => {
    const userMessage: Message = { role: "user", content: values.prompt };
    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const result = await getAIResponse(values.prompt);
      if (result.success) {
        const aiMessage: Message = { role: "assistant", content: result.message };
        setMessages((prev) => [...prev, aiMessage]);
      } else {
        toast({
          variant: "destructive",
          title: "Error",
          description: result.message,
        });
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "An unexpected error occurred. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen">
      <header className="flex items-center justify-between p-4 border-b shrink-0">
        <div className="flex items-center gap-2">
          <Logo className="w-6 h-6 text-primary" />
          <h1 className="text-xl font-semibold">ChatAI</h1>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={handleNewChat}
          aria-label="New Chat"
        >
          <RefreshCw className="h-4 w-4" />
        </Button>
      </header>
      <main className="flex-1 flex flex-col overflow-hidden">
        <ChatMessages messages={messages} isLoading={isLoading} />
        <div className="p-4 border-t bg-background">
          <ChatInput onSubmit={handleSubmit} isLoading={isLoading} />
        </div>
      </main>
    </div>
  );
}
