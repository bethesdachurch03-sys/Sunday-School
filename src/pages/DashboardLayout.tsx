import { useEffect } from 'react';
import { Outlet, useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { 
  LayoutDashboard, 
  Users, 
  ClipboardCheck, 
  FileText, 
  Award, 
  Settings,
  LogOut,
  Menu 
} from 'lucide-react';
import { cn } from '@/lib/utils';
import bethesdaLogo from '@/assets/bethesda-logo.png';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from '@/components/ui/sheet';
import { useState } from 'react';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/dashboard/students', label: 'Students', icon: Users },
  { path: '/dashboard/attendance', label: 'Attendance', icon: ClipboardCheck },
  { path: '/dashboard/activities', label: 'Activities', icon: FileText },
  { path: '/dashboard/exams', label: 'Exams', icon: Award },
  { path: '/dashboard/reports', label: 'Reports', icon: FileText },
];

const adminNavItems = [
  { path: '/dashboard/user-management', label: 'User Management', icon: Settings },
];

export default function DashboardLayout() {
  const { user, userRole, loading, signOut, isSuperAdmin, assignedClasses } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (!loading && user && !userRole) {
      // User is authenticated but has no role
    }
  }, [loading, user, userRole]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <img src={bethesdaLogo} alt="Bethesda Church" className="h-20 w-auto mx-auto mb-4 animate-pulse" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  if (!userRole) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <img src={bethesdaLogo} alt="Bethesda Church" className="h-20 w-auto mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-primary mb-2">Access Pending</h1>
          <p className="text-muted-foreground mb-4">
            Your account has been created, but you haven't been assigned a role yet. 
            Please contact the super admin to get access to a class.
          </p>
          <Button onClick={() => signOut()} variant="outline">
            <LogOut className="h-4 w-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </div>
    );
  }

  const allNavItems = isSuperAdmin ? [...navItems, ...adminNavItems] : navItems;

  const NavContent = () => (
    <nav className="flex flex-col gap-1">
      {allNavItems.map((item) => (
        <Link key={item.path} to={item.path} onClick={() => setMobileMenuOpen(false)}>
          <Button
            variant="ghost"
            className={cn(
              'w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
              location.pathname === item.path && 'bg-sidebar-accent text-sidebar-accent-foreground'
            )}
          >
            <item.icon className="h-4 w-4 mr-2" />
            {item.label}
          </Button>
        </Link>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-background flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 bg-sidebar flex-col border-r border-sidebar-border">
        <div className="p-4 border-b border-sidebar-border">
          <div className="flex items-center gap-3">
            <img src={bethesdaLogo} alt="Bethesda Church" className="h-12 w-auto" />
            <div>
              <h1 className="font-bold text-sidebar-foreground">Sunday School</h1>
              <p className="text-xs text-sidebar-foreground/70">Bethesda Church</p>
            </div>
          </div>
        </div>
        
        <div className="flex-1 p-4 overflow-auto">
          <NavContent />
        </div>

        <div className="p-4 border-t border-sidebar-border">
          <div className="mb-2 text-xs text-sidebar-foreground/70">
            <p>{user.email}</p>
            <p className="font-medium">
              {isSuperAdmin ? 'Super Admin' : `${assignedClasses[0]} Admin`}
            </p>
          </div>
          <Button 
            onClick={() => signOut()} 
            variant="ghost" 
            className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Mobile Header */}
        <header className="lg:hidden bg-sidebar p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={bethesdaLogo} alt="Bethesda Church" className="h-10 w-auto" />
            <span className="font-bold text-sidebar-foreground">Sunday School</span>
          </div>
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="text-sidebar-foreground">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="bg-sidebar border-sidebar-border w-64 p-0">
              <div className="p-4 border-b border-sidebar-border">
                <div className="flex items-center gap-3">
                  <img src={bethesdaLogo} alt="Bethesda Church" className="h-12 w-auto" />
                  <div>
                    <h1 className="font-bold text-sidebar-foreground">Sunday School</h1>
                    <p className="text-xs text-sidebar-foreground/70">Bethesda Church</p>
                  </div>
                </div>
              </div>
              <div className="p-4">
                <NavContent />
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-sidebar-border">
                <div className="mb-2 text-xs text-sidebar-foreground/70">
                  <p>{user.email}</p>
                  <p className="font-medium">
                    {isSuperAdmin ? 'Super Admin' : `${assignedClasses[0]} Admin`}
                  </p>
                </div>
                <Button 
                  onClick={() => signOut()} 
                  variant="ghost" 
                  className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Sign Out
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 lg:p-8 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
