"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { useToast } from "@/hooks/use-toast";
import { getAIResponse } from "./actions";
import { ChatInput } from "@/components/chat/chat-input";
import type { ChatInputHandle } from "@/components/chat/chat-input";
import { ChatMessages } from "@/components/chat/chat-messages";
import { Logo } from "@/components/icons";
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
import {
  addMessage,
  createNewChat,
  deleteChat,
  getAllChats,
  renameChat,
  type Chat,
  type Message,
} from "@/lib/chat-service";

export type { Chat, Message };

const sortChats = (a: Chat, b: Chat) => {
  const dateA = a.updatedAt ? new Date(a.updatedAt.seconds * 1000) : new Date(0);
  const dateB = b.updatedAt ? new Date(b.updatedAt.seconds * 1000) : new Date(0);
  return dateB.getTime() - dateA.getTime();
};

export default function Home() {
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const isMobile = useIsMobile();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const chatInputRef = useRef<ChatInputHandle>(null);

  const activeChat = useMemo(
    () => chats.find((chat) => chat.id === activeChatId),
    [chats, activeChatId]
  );

  useEffect(() => {
    const loadChats = async () => {
      const fetchedChats = await getAllChats();
      setChats(fetchedChats.sort(sortChats));

      if (fetchedChats.length > 0) {
        setActiveChatId(fetchedChats[0].id);
      } else {
        await handleNewChat();
      }
      chatInputRef.current?.focus();
    };
    loadChats();
  }, []);

  useEffect(() => {
    if (!isLoading && activeChat?.messages.length) {
      chatInputRef.current?.focus();
    }
  }, [isLoading, activeChat]);

  const handleNewChat = async (prompt?: string) => {
    const title = typeof prompt === 'string' && prompt.trim() ? prompt : `Chat ${chats.length + 1}`;
    const newChat = await createNewChat(title);
    setChats((prev) => [newChat, ...prev].sort(sortChats));
    setActiveChatId(newChat.id);
    if (isMobile) {
      setSidebarOpen(false);
    }
    return newChat.id;
  };

  const handleDeleteChat = async (chatId: string) => {
    await deleteChat(chatId);
    const updatedChats = chats.filter((chat) => chat.id !== chatId);
    setChats(updatedChats);

    if (activeChatId === chatId) {
      const newActiveChat = updatedChats.length > 0 ? updatedChats[0].id : null;
      setActiveChatId(newActiveChat);
    }
  };

  const handleRenameChat = async (chatId: string, newTitle: string) => {
    await renameChat(chatId, newTitle);
    setChats((prev) =>
      prev.map((chat) =>
        chat.id === chatId ? { ...chat, title: newTitle, updatedAt: new Date() } : chat
      ).sort(sortChats)
    );
  };

  const handleSelectChat = (chatId: string) => {
    setActiveChatId(chatId);
    if (isMobile) {
      setSidebarOpen(false);
    }
  };

  const handleSubmit = async (values: { prompt: string }) => {
    let currentChatId = activeChatId;
    if (!currentChatId) {
      currentChatId = await handleNewChat(values.prompt);
    }

    const userMessage: Message = { role: "user", content: values.prompt };

    setChats((prev) => {
      const chatToUpdate = prev.find((chat) => chat.id === currentChatId);
      const otherChats = prev.filter((chat) => chat.id !== currentChatId);
      if (chatToUpdate) {
        const updatedChat = {
          ...chatToUpdate,
          messages: [...chatToUpdate.messages, userMessage],
          updatedAt: new Date(),
        };
        return [updatedChat, ...otherChats].sort(sortChats);
      }
      return prev;
    });
    setIsLoading(true);

    try {
      await addMessage(currentChatId, userMessage);
      const result = await getAIResponse(values.prompt);
      if (result.success) {
        const aiMessage: Message = {
          role: "assistant",
          content: result.message,
        };
        await addMessage(currentChatId, aiMessage);
        setChats((prev) =>
          prev.map((chat) =>
            chat.id === currentChatId
              ? { ...chat, messages: [...chat.messages, aiMessage], updatedAt: new Date() }
              : chat
          )
        );
      } else {
        toast({
          variant: "destructive",
          title: "Error",
          description: result.message,
        });
        // Revert user message on error
         setChats((prev) =>
          prev.map((chat) =>
            chat.id === currentChatId
              ? { ...chat, messages: chat.messages.slice(0, -1) }
              : chat
          )
        );
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description:
          error.message || "An unexpected error occurred. Please try again.",
      });
       // Revert user message on error
       setChats((prev) =>
        prev.map((chat) =>
          chat.id === currentChatId
            ? { ...chat, messages: chat.messages.slice(0, -1) }
            : chat
        )
      );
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
                A list of your recent chat conversations. You can start a new
                chat, or select a previous one to continue the conversation.
              </-SheetDescription>
            </SheetHeader>
            {sidebarComponent}
          </SheetContent>
        </Sheet>
      ) : (
        <div className="w-64 border-r bg-background">{sidebarComponent}</div>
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
