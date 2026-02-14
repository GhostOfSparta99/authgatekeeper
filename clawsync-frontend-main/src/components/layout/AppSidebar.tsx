import { useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderOpen,
  Activity,
  FileText,
  Download,
  Monitor,
  Image,
  Video,
  Shield,
} from 'lucide-react';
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
  SidebarSeparator,
} from '@/components/ui/sidebar';
import { NavLink } from '@/components/NavLink';

const mainNav = [
  { title: 'Dashboard', url: '/', icon: LayoutDashboard },
  { title: 'File Explorer', url: '/explorer', icon: FolderOpen },
  { title: 'Activity Log', url: '/activity', icon: Activity },
];

const scopeNav = [
  { title: 'Documents', url: '/explorer?scope=Documents', icon: FileText },
  { title: 'Downloads', url: '/explorer?scope=Downloads', icon: Download },
  { title: 'Desktop', url: '/explorer?scope=Desktop', icon: Monitor },
  { title: 'Pictures', url: '/explorer?scope=Pictures', icon: Image },
  { title: 'Videos', url: '/explorer?scope=Videos', icon: Video },
];

export function AppSidebar() {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 glow-primary">
            <Shield className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="text-sm font-semibold tracking-tight font-mono">ClawGatekeeper</h2>
            <p className="text-xs text-muted-foreground">File Access Control</p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarSeparator />

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainNav.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location.pathname === item.url}>
                    <NavLink to={item.url} end activeClassName="bg-sidebar-accent text-sidebar-accent-foreground">
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator />

        <SidebarGroup>
          <SidebarGroupLabel>Scopes</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {scopeNav.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    onClick={() => navigate(item.url)}
                    isActive={location.search.includes(item.title)}
                  >
                    <item.icon className="h-4 w-4" />
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4">
        <p className="text-xs text-muted-foreground text-center font-mono">v2.0 — Stealth Mode</p>
      </SidebarFooter>
    </Sidebar>
  );
}
