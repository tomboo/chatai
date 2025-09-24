"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { getAIResponse } from "./actions";
import { ChatInput } from "@/components/chat/chat-input";
import type { ChatInputHandle } from "@/components/chat/chat-input";
import { ChatMessages } from "@/components/chat/chat-messages";
import { Logo } from "@/components/icons";
import { v4 as uuidv4 } from "uuid";
import { ChatSidebar } from "@/components/chat/chat-sidebar";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";

export interface Message {
  role: "user" | "assistant";
  content: string;
}

export interface Chat {
  id: string;
  title: string;
  messages: Message[];
}

const formSchema = z.object({
  prompt: z.string().min(1),
});

export default function Home() {
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const isMobile = useIsMobile();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);
  const chatInputRef = useRef<ChatInputHandle>(null);

  const activeChat = useMemo(
    () => chats.find((chat) => chat.id === activeChatId),
    [chats, activeChatId]
  );

  useEffect(() => {
    if (chats.length === 0) {
      handleNewChat("Chat 1");
      chatInputRef.current?.focus();
    }
  }, []);

  useEffect(() => {
    if (pendingPrompt && activeChatId) {
      const promptToSubmit = pendingPrompt;
      setPendingPrompt(null);
      handleSubmit({ prompt: promptToSubmit });
    }
  }, [pendingPrompt, activeChatId]);

  useEffect(() => {
    if (!isLoading && activeChat?.messages.length) {
      chatInputRef.current?.focus();
    }
  }, [isLoading, activeChat]);

  const handleNewChat = (prompt?: string) => {
    const newChatId = uuidv4();
    const newChat: Chat = {
      id: newChatId,
      title: prompt || `Chat ${chats.length + 1}`,
      messages: [],
    };
    setChats((prev) => [...prev, newChat]);
    setActiveChatId(newChatId);
    if (isMobile) {
      setSidebarOpen(false);
    }
    return newChatId;
  };

  const handleDeleteChat = (chatId: string) => {
    setChats((prev) => prev.filter((chat) => chat.id !== chatId));
    if (activeChatId === chatId) {
      const remainingChats = chats.filter((chat) => chat.id !== chatId);
      setActiveChatId(remainingChats.length > 0 ? remainingChats[0].id : null);
    }
  };

  const handleRenameChat = (chatId: string, newTitle: string) => {
    setChats((prev) =>
      prev.map((chat) =>
        chat.id === chatId ? { ...chat, title: newTitle } : chat
      )
    );
  };
  
  const handleSelectChat = (chatId: string) => {
    setActiveChatId(chatId);
    if (isMobile) {
      setSidebarOpen(false);
    }
  };

  const handleSubmit = async (values: z.infer<typeof formSchema>) => {
    let currentChatId = activeChatId;
    if (!currentChatId) {
      currentChatId = handleNewChat(values.prompt);
    }
    
    const userMessage: Message = { role: "user", content: values.prompt };

    setChats((prev) =>
      prev.map((chat) =>
        chat.id === currentChatId
          ? { ...chat, messages: [...chat.messages, userMessage] }
          : chat
      )
    );
    setIsLoading(true);

    try {
      const result = await getAIResponse(values.prompt);
      if (result.success) {
        const aiMessage: Message = {
          role: "assistant",
          content: result.message,
        };
        setChats((prev) =>
          prev.map((chat) =>
            chat.id === currentChatId
              ? { ...chat, messages: [...chat.messages, aiMessage] }
              : chat
          )
        );
      } else {
        toast({
          variant: "destructive",
          title: "Error",
          description: result.message,
        });
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "An unexpected error occurred. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const sidebarComponent = (
    <ChatSidebar
      chats={chats}
      activeChatId={activeChatId}
      onNewChat={() => handleNewChat()}
      onSelectChat={handleSelectChat}
      onDeleteChat={handleDeleteChat}
      onRenameChat={handleRenameChat}
    />
  );

  return (
    <div className="flex h-screen">
      {isMobile ? (
        <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="fixed top-3 left-3 z-10"
            >
              <Menu className="h-6 w-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-64">
             <SheetHeader className="sr-only">
              <SheetTitle>Chat History</SheetTitle>
              <SheetDescription>
                A list of your recent chat conversations. You can start a new chat,
                or select a previous one to continue the conversation.
              </SheetDescription>
            </SheetHeader>
            {sidebarComponent}
          </SheetContent>
        </Sheet>
      ) : (
        <div className="w-64 border-r bg-background">
          {sidebarComponent}
        </div>
      )}
      <div className="flex flex-col flex-1">
        <header className="flex items-center justify-center p-4 border-b shrink-0 h-16">
          <div className="flex items-center gap-2">
            <Logo className="w-6 h-6 text-primary" />
            <h1 className="text-xl font-semibold">ChatAI</h1>
          </div>
        </header>
        <main className="flex-1 flex flex-col overflow-hidden">
          <ChatMessages
            messages={activeChat?.messages ?? []}
            isLoading={isLoading}
          />
          <div className="p-4 border-t bg-background">
            <ChatInput
              ref={chatInputRef}
              onSubmit={handleSubmit}
              isLoading={isLoading}
            />
          </div>
        </main>
      </div>
    </div>
  );
}
