import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FileQuestion, 
  FileText, 
  BarChart3,
  ClipboardList,
  Trophy,
  BookOpen
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';

const AdminLinks = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/questions', label: 'Questions', icon: FileQuestion },
  { to: '/admin/exams', label: 'Exams', icon: FileText },
  { to: '/admin/results', label: 'Results', icon: ClipboardList },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
];

const StudentLinks = [
  { to: '/student/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/student/exams', label: 'Available Exams', icon: BookOpen },
  { to: '/student/results', label: 'My Results', icon: ClipboardList },
  { to: '/student/performance', label: 'Performance', icon: Trophy },
];

export const Sidebar = () => {
  const { user } = useAuth();
  const location = useLocation();
  
  const links = user?.role === 'admin' ? AdminLinks : StudentLinks;

  return (
    <aside className="hidden lg:block w-64 border-r bg-background/95 backdrop-blur min-h-[calc(100vh-4rem)]">
      <nav className="p-4 space-y-1">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = location.pathname === link.to;
          
          return (
            <Link
              key={link.to}
              to={link.to}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-lg transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground font-medium"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              )}
            >
              <Icon className="h-5 w-5" />
              <span>{link.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
};
