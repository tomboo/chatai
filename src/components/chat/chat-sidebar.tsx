"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { Plus, MessageSquare, Trash2, Pencil, MoreHorizontal, Folder, FolderOpen } from "lucide-react";
import type { Chat, Project } from "@/lib/chat-service";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";

interface ChatSidebarProps {
  projects: Project[];
  activeProjectId: string | null;
  onNewProject: () => void;
  onSelectProject: (id: string) => void;
  onDeleteProject: (id: string) => void;
  onRenameProject: (id: string, newName: string) => void;
  chats: Chat[];
  activeChatId: string | null;
  onNewChat: () => void;
  onSelectChat: (id: string) => void;
  onDeleteChat: (id: string) => void;
  onRenameChat: (id: string, newTitle: string) => void;
}

export function ChatSidebar({
  projects,
  activeProjectId,
  onNewProject,
  onSelectProject,
  onDeleteProject,
  onRenameProject,
  chats,
  activeChatId,
  onNewChat,
  onSelectChat,
  onDeleteChat,
  onRenameChat,
}: ChatSidebarProps) {
  const [editingChatId, setEditingChatId] = useState<string | null>(null);
  const [editingChatTitle, setEditingChatTitle] = useState("");
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [editingProjectName, setEditingProjectName] = useState("");

  const handleStartEditingChat = (chatId: string, currentTitle: string) => {
    setEditingChatId(chatId);
    setEditingChatTitle(currentTitle);
    setEditingProjectId(null);
  };

  const handleCancelEditingChat = () => {
    setEditingChatId(null);
    setEditingChatTitle("");
  };

  const handleSaveRenameChat = (chatId: string) => {
    if (editingChatTitle.trim()) {
      onRenameChat(chatId, editingChatTitle.trim());
    }
    handleCancelEditingChat();
  };

  const handleStartEditingProject = (projectId: string, currentName: string) => {
    setEditingProjectId(projectId);
    setEditingProjectName(currentName);
    setEditingChatId(null);
  };

  const handleCancelEditingProject = () => {
    setEditingProjectId(null);
    setEditingProjectName("");
  };

  const handleSaveRenameProject = (projectId: string) => {
    if (editingProjectName.trim()) {
      onRenameProject(projectId, editingProjectName.trim());
    }
    handleCancelEditingProject();
  };

  return (
    <div className="flex flex-col h-full bg-background border-r">
      <div className="p-4 flex flex-col gap-2">
        <Button onClick={onNewProject} className="w-full">
          <Plus className="mr-2 h-4 w-4" />
          New Project
        </Button>
        <Button onClick={onNewChat} className="w-full" variant="outline" disabled={!activeProjectId}>
          <Plus className="mr-2 h-4 w-4" />
          New Chat
        </Button>
      </div>
      <Separator />
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          <div>
            <h2 className="px-2 pb-2 text-xs font-semibold text-muted-foreground tracking-wider uppercase">Projects</h2>
            <div className="space-y-1">
              {projects.map((project) => (
                <div
                  key={project.id}
                  className={cn(
                    "group flex cursor-pointer items-center justify-between rounded-md p-2 gap-2 text-sm",
                    activeProjectId === project.id
                      ? "bg-accent text-accent-foreground"
                      : "hover:bg-accent"
                  )}
                  onClick={() => editingProjectId !== project.id && onSelectProject(project.id)}
                >
                  {activeProjectId === project.id ? <FolderOpen className="h-4 w-4 shrink-0" /> : <Folder className="h-4 w-4 shrink-0" />}
                  {editingProjectId === project.id ? (
                     <Input
                        value={editingProjectName}
                        onChange={(e) => setEditingProjectName(e.target.value)}
                        onBlur={() => handleSaveRenameProject(project.id)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleSaveRenameProject(project.id);
                          if (e.key === "Escape") handleCancelEditingProject();
                        }}
                        className="h-7 text-sm"
                        autoFocus
                        onClick={(e) => e.stopPropagation()}
                      />
                  ) : (
                    <span className="flex-1 truncate min-w-0">
                      {project.name || "New Project"}
                    </span>
                  )}
                   {editingProjectId !== project.id && (
                     <DropdownMenu>
                       <DropdownMenuTrigger asChild>
                         <Button variant="ghost" size="icon" className="h-7 w-7 opacity-0 group-hover:opacity-100 shrink-0" onClick={(e) => e.stopPropagation()}>
                           <MoreHorizontal className="h-4 w-4" />
                         </Button>
                       </DropdownMenuTrigger>
                       <DropdownMenuContent onClick={(e) => e.stopPropagation()} side="bottom" align="start">
                         <DropdownMenuItem onClick={() => handleStartEditingProject(project.id, project.name)}>
                           <Pencil className="mr-2 h-4 w-4" />
                           Rename
                         </DropdownMenuItem>
                         <AlertDialog>
                           <AlertDialogTrigger asChild>
                             <div className="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors hover:bg-accent hover:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 text-destructive hover:text-destructive">
                               <Trash2 className="mr-2 h-4 w-4" />
                               Delete
                             </div>
                           </AlertDialogTrigger>
                           <AlertDialogContent>
                             <AlertDialogHeader>
                               <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                               <AlertDialogDescription>This will permanently delete the project and all its chats.</AlertDialogDescription>
                             </AlertDialogHeader>
                             <AlertDialogFooter>
                               <AlertDialogCancel>Cancel</AlertDialogCancel>
                               <AlertDialogAction onClick={() => onDeleteProject(project.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                                 Delete
                               </AlertDialogAction>
                             </AlertDialogFooter>
                           </AlertDialogContent>
                         </AlertDialog>
                       </DropdownMenuContent>
                     </DropdownMenu>
                   )}
                </div>
              ))}
            </div>
          </div>
          {activeProjectId && (
            <div>
              <h2 className="px-2 pb-2 text-xs font-semibold text-muted-foreground tracking-wider uppercase">Chats</h2>
              <div className="space-y-1">
                {chats.map((chat) => (
                  <div
                    key={chat.id}
                    className={cn(
                      "group flex cursor-pointer items-center justify-between rounded-md p-2 gap-2 text-sm",
                      activeChatId === chat.id
                        ? "bg-accent text-accent-foreground"
                        : "hover:bg-accent"
                    )}
                    onClick={() => editingChatId !== chat.id && onSelectChat(chat.id)}
                  >
                    <MessageSquare className="h-4 w-4 shrink-0" />
                    {editingChatId === chat.id ? (
                      <Input
                        value={editingChatTitle}
                        onChange={(e) => setEditingChatTitle(e.target.value)}
                        onBlur={() => handleSaveRenameChat(chat.id)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleSaveRenameChat(chat.id);
                          if (e.key === "Escape") handleCancelEditingChat();
                        }}
                        className="h-7 text-sm"
                        autoFocus
                        onClick={(e) => e.stopPropagation()}
                      />
                    ) : (
                      <span className="flex-1 truncate min-w-0">
                        {chat.title || "New Chat"}
                      </span>
                    )}
                    {editingChatId !== chat.id && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-7 w-7 opacity-0 group-hover:opacity-100 shrink-0" onClick={(e) => e.stopPropagation()}>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent onClick={(e) => e.stopPropagation()} side="bottom" align="start">
                          <DropdownMenuItem onClick={() => handleStartEditingChat(chat.id, chat.title)}>
                            <Pencil className="mr-2 h-4 w-4" />
                            Rename
                          </DropdownMenuItem>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <div className="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors hover:bg-accent hover:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 text-destructive hover:text-destructive">
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete
                              </div>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                <AlertDialogDescription>This will permanently delete the chat.</AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => onDeleteChat(chat.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}