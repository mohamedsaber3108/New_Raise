import {
  LayoutDashboard, Users, Mic2, CalendarDays, Building2, Ticket,
  Percent, FileText, LogOut, Layers, Inbox
} from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { clearAdminToken } from "@/lib/api";
import { useNavigate } from "react-router-dom";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent,
  SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem,
  SidebarFooter, useSidebar,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";

const navItems = [
  {
    group: "Overview",
    items: [
      { title: "Dashboard",   url: "/admin",             icon: LayoutDashboard },
      { title: "Applications", url: "/admin/applications", icon: Inbox },
    ],
  },
  {
    group: "Content",
    items: [
      { title: "Speakers",    url: "/admin/speakers",    icon: Mic2 },
      { title: "Sessions",    url: "/admin/sessions",    icon: CalendarDays },
      { title: "Tracks",      url: "/admin/tracks",      icon: Layers },
      { title: "Companies",   url: "/admin/companies",   icon: Building2 },
      { title: "Pages",       url: "/admin/pages",       icon: FileText },
    ],
  },
  {
    group: "Commerce",
    items: [
      { title: "Tickets",     url: "/admin/tickets",     icon: Ticket },
      { title: "Discounts",   url: "/admin/discounts",   icon: Percent },
    ],
  },
  {
    group: "Users",
    items: [
      { title: "User Roles",  url: "/admin/roles",       icon: Users },
    ],
  },
];

export function AdminSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const navigate = useNavigate();

  const handleLogout = () => {
    clearAdminToken();
    navigate("/admin/login");
  };

  return (
    <Sidebar collapsible="icon">
      <SidebarContent>
        {navItems.map((group) => (
          <SidebarGroup key={group.group}>
            {!collapsed && <SidebarGroupLabel>{group.group}</SidebarGroupLabel>}
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild>
                      <NavLink
                        to={item.url}
                        end={item.url === "/admin"}
                        className="hover:bg-muted/50"
                        activeClassName="bg-muted text-primary font-medium"
                      >
                        <item.icon className="mr-2 h-4 w-4 shrink-0" />
                        {!collapsed && <span>{item.title}</span>}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter>
        <Button variant="ghost" size="sm" className="w-full justify-start" onClick={handleLogout}>
          <LogOut className="mr-2 h-4 w-4 shrink-0" />
          {!collapsed && "Sign Out"}
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
