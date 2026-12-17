// Left rail of the chat screen: brand, New chat, the open chat, and a
// footer slot for fleet status (workers + orchestrator). Chats are not
// persisted yet, so the list holds only the current one.
import { type ReactNode } from "react";
import { MessageSquare, SquarePen } from "lucide-react";
import { Button } from "@felafel/ui/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@felafel/ui/components/ui/sidebar";

/**
 * Sidebar for the chat screen.
 * @param props - sidebar props
 * @param props.chatTitle - title of the open chat
 * @param props.onNewChat - clears the open chat
 * @param props.footer - fleet status rendered at the bottom of the rail
 * @returns the sidebar JSX
 */
export function ChatSidebar(props: { chatTitle: string; onNewChat: () => void; footer: ReactNode }) {
  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center gap-2 p-1">
          <div className="
            flex size-8 items-center justify-center rounded-lg bg-primary
            text-sm font-semibold text-primary-foreground
          ">F</div>
          <div className="flex min-w-0 flex-col">
            <span className="text-sm font-semibold">Felafel</span>
            <span className="text-xs text-muted-foreground">Software factory</span>
          </div>
        </div>
        <Button variant="outline" className="justify-start" onClick={props.onNewChat}>
          <SquarePen />
          New chat
        </Button>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Chats</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton isActive>
                  <MessageSquare />
                  <span className="truncate">{props.chatTitle}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="gap-3 border-t border-sidebar-border p-3 text-sm">
        {props.footer}
      </SidebarFooter>
    </Sidebar>
  );
}
