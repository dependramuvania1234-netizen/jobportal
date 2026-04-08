import { Link, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarHeader, SidebarFooter
} from '@/components/ui/sidebar'
import {
  LayoutDashboard, Briefcase, Users, FileText, Lightbulb, Star,
  PlusCircle, ClipboardList, Search, Bookmark, Settings
} from 'lucide-react'

const adminNav = [
  { label: 'Dashboard', icon: LayoutDashboard, to: '/admin' },
  { label: 'Manage Users', icon: Users, to: '/admin/users' },
  { label: 'Job Approvals', icon: Briefcase, to: '/admin/jobs' },
  { label: 'Idea Approvals', icon: Lightbulb, to: '/admin/ideas' },
]

const recruiterNav = [
  { label: 'Dashboard', icon: LayoutDashboard, to: '/recruiter' },
  { label: 'Post a Job', icon: PlusCircle, to: '/recruiter/post-job' },
  { label: 'My Jobs', icon: Briefcase, to: '/recruiter/jobs' },
  { label: 'Submit Idea', icon: Lightbulb, to: '/recruiter/submit-idea' },
]

const jobSeekerNav = [
  { label: 'Dashboard', icon: LayoutDashboard, to: '/dashboard' },
  { label: 'Browse Jobs', icon: Search, to: '/jobs' },
  { label: 'My Applications', icon: ClipboardList, to: '/applications' },
  { label: 'Startup Ideas', icon: Lightbulb, to: '/ideas' },
  { label: 'My Ideas', icon: Star, to: '/ideas/mine' },
  { label: 'Bookmarks', icon: Bookmark, to: '/ideas/bookmarks' },
]

const navMap = { admin: adminNav, recruiter: recruiterNav, job_seeker: jobSeekerNav }

export default function AppSidebar() {
  const { user } = useSelector(state => state.auth)
  const location = useLocation()
  const navItems = navMap[user?.role] || []

  return (
    <Sidebar>
      <SidebarHeader className="border-b p-4">
        <div className="flex items-center gap-2">
          <Briefcase className="h-5 w-5 text-primary" />
          <span className="font-bold text-lg">JobHub</span>
        </div>
        <p className="text-xs text-muted-foreground capitalize mt-1">{user?.role?.replace('_', ' ')} Portal</p>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.to}>
                  <SidebarMenuButton
                    asChild
                    isActive={location.pathname === item.to}
                  >
                    <Link to={item.to} className="flex items-center gap-2">
                      <item.icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t p-4">
        <div className="text-xs text-muted-foreground">
          <p className="font-medium">{user?.first_name} {user?.last_name}</p>
          <p>{user?.email}</p>
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}
