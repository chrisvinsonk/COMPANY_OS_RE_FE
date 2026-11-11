import { UserButton } from "@clerk/react";
import { ArrowLeft, Landmark, ScrollText, UsersRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sidebar as ShadcnSidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
} from "@/components/ui/sidebar";

export default function Sidebar({ activeView, onNavigate, onExit }) {
  const links = [
    { key: "chamber", label: "Council Chamber", icon: Landmark },
    { key: "executives", label: "Executives", icon: UsersRound },
    { key: "conclaves", label: "Conclaves", icon: ScrollText },
  ];

  return (
    <ShadcnSidebar collapsible="icon" variant="sidebar">
      <SidebarHeader className="px-3 py-4">
        <div className="flex items-center gap-3 px-1">
          <div className="grid size-9 shrink-0 place-items-center rounded-lg border border-primary/30 bg-primary/10 font-heading text-lg text-primary">
            P
          </div>
          <div className="min-w-0 group-data-[collapsible=icon]:hidden">
            <p className="font-heading text-xs tracking-[0.13em] text-foreground">THE PANTHEON</p>
            <p className="mt-1 font-mono text-[9px] tracking-[0.15em] text-muted-foreground">
              FOUNDER CONSOLE
            </p>
          </div>
        </div>
      </SidebarHeader>
      <SidebarSeparator className="mx-0" />
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="font-mono text-[9px] tracking-[0.2em] text-muted-foreground">
            COUNCIL
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {links.map(({ key, label, icon: Icon }) => (
                <SidebarMenuItem key={key}>
                  <SidebarMenuButton
                    isActive={activeView === key}
                    tooltip={label}
                    onClick={() => onNavigate(key)}
                    className="h-10"
                  >
                    <Icon className="size-4" />
                    <span>{label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="gap-3 p-3">
        <Badge
          variant="outline"
          className="w-fit border-primary/25 font-mono text-[9px] tracking-[0.12em] text-primary group-data-[collapsible=icon]:hidden"
        >
          LOCAL INSTANCE
        </Badge>
        <Separator />
        <div className="flex min-w-0 items-center gap-3 px-1">
          <UserButton afterSignOutUrl="/" />
          <div className="min-w-0 group-data-[collapsible=icon]:hidden">
            <p className="truncate text-xs font-medium text-foreground">Your account</p>
            <p className="truncate text-[11px] text-muted-foreground">Profile and sign out</p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onExit}
          className="justify-start gap-2 text-muted-foreground group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
        >
          <ArrowLeft className="size-4 shrink-0" />
          <span className="group-data-[collapsible=icon]:hidden">Return to Portal</span>
        </Button>
      </SidebarFooter>
    </ShadcnSidebar>
  );
}
