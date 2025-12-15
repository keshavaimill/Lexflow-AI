import {
  LayoutDashboard,
  PenLine,
  Search,
  Users,
  CheckSquare,
  BookOpen,
  Settings,
} from "lucide-react";
import { NavLink } from "@/components/NavLink";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";

const navigationItems = [
  { title: "Client Workspace", url: "/clients", icon: Users },
  { title: "Drafting Studio", url: "/drafting", icon: PenLine, parent: "clients" },
  { title: "Research & Case Law", url: "/research", icon: Search, parent: "clients" },
  { title: "Dashboard", url: "/", icon: LayoutDashboard },
  { title: "Compliance Engine", url: "/compliance", icon: CheckSquare },
  { title: "Knowledge Vault", url: "/knowledge", icon: BookOpen },
];

export function AppSidebar() {
  return (
    <Sidebar className="border-r border-sidebar-border">
      <SidebarHeader className="border-b border-sidebar-border px-6 py-4">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-sidebar-accent flex items-center justify-center">
            <span className="text-lg font-bold text-sidebar-accent-foreground">L</span>
          </div>
          <span className="text-lg font-semibold text-sidebar-foreground">LexFlow AI</span>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-sidebar-foreground/60 text-xs uppercase tracking-wide px-4">
            Main
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navigationItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      end={item.url === "/"}
                    className={`flex items-center gap-3 px-4 py-2 text-sidebar-foreground hover:bg-sidebar-accent/10 rounded-md transition-colors ${item.parent ? "text-sm" : ""}`}
                      activeClassName="bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                    >
                      <item.icon className="h-5 w-5" />
                      <span>{item.title}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild>
              <NavLink
                to="/settings"
                className="flex items-center gap-3 px-4 py-2 text-sidebar-foreground hover:bg-sidebar-accent/10 rounded-md transition-colors"
                activeClassName="bg-sidebar-accent text-sidebar-accent-foreground font-medium"
              >
                <Settings className="h-5 w-5" />
                <span>Settings</span>
              </NavLink>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
