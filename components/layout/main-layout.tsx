"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  LayoutDashboard,
  TrendingUp,
  MessageSquare,
  Package,
  CheckCircle,
  Trophy,
  Settings,
  FileText,
  Menu,
  Bell,
  LogOut,
  User,
  ChevronDown,
} from "lucide-react";
import { NAV_ITEMS, type NavItem, type UserSession } from "@/lib/types";

// Icon mapping untuk dynamic icons
const iconMap = {
  LayoutDashboard,
  TrendingUp,
  MessageSquare,
  Package,
  CheckCircle,
  Trophy,
  Settings,
  FileText,
};

interface MainLayoutProps {
  children: React.ReactNode;
  user?: UserSession;
}

interface SidebarProps {
  user?: UserSession;
  className?: string;
}

/**
 * Sidebar Navigation Component
 * Menampilkan navigasi utama dengan role-based access control
 */
function Sidebar({ user, className }: SidebarProps) {
  const pathname = usePathname();

  // Filter navigation items berdasarkan permissions user
  const filteredNavItems = NAV_ITEMS.filter((item) => {
    if (!item.permissions || !user) return true;
    return item.permissions.some((permission) =>
      user.permissions.includes(permission) || user.permissions.includes('*')
    );
  });

  return (
    <div className={cn("pb-12", className)}>
      <div className="space-y-4 py-4">
        {/* Logo & Brand */}
        <div className="px-3 py-2">
          <Link href="/dashboard" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <LayoutDashboard className="h-4 w-4 text-primary-foreground" />
            </div>
            <h2 className="text-lg font-semibold tracking-tight">
              ConstructionOps
            </h2>
          </Link>
        </div>

        {/* Navigation Items */}
        <div className="px-3 py-2">
          <div className="space-y-1">
            {filteredNavItems.map((item) => {
              const Icon = iconMap[item.icon as keyof typeof iconMap];
              const isActive = pathname === item.href;

              return (
                <Link key={item.href} href={item.href}>
                  <Button
                    variant={isActive ? "secondary" : "ghost"}
                    className={cn(
                      "w-full justify-start",
                      isActive && "bg-secondary"
                    )}
                  >
                    <Icon className="mr-2 h-4 w-4" />
                    {item.title}
                    {item.badge && item.badge > 0 && (
                      <Badge variant="destructive" className="ml-auto">
                        {item.badge}
                      </Badge>
                    )}
                  </Button>
                </Link>
              );
            })}
          </div>
        </div>

        {/* User Info Section */}
        {user && (
          <div className="px-3 py-2 mt-auto">
            <div className="flex items-center space-x-2 p-2 rounded-lg bg-muted/50">
              <Avatar className="h-8 w-8">
                <AvatarImage src={user.user.avatar_url} />
                <AvatarFallback>
                  {user.user.full_name.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">
                  {user.user.full_name}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {user.groups[0]?.role || 'No Role'}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Mobile Navigation Sheet
 * Sidebar untuk mobile devices menggunakan Sheet component
 */
function MobileNav({ user }: { user?: UserSession }) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          className="mr-2 px-0 text-base hover:bg-transparent focus-visible:bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 md:hidden"
        >
          <Menu className="h-5 w-5" />
          <span className="sr-only">Toggle Menu</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="pr-0">
        <Sidebar user={user} className="w-full" />
      </SheetContent>
    </Sheet>
  );
}

/**
 * Header Component
 * Top navigation bar dengan user menu dan notifications
 */
function Header({ user }: { user?: UserSession }) {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center">
        {/* Mobile Navigation */}
        <MobileNav user={user} />

        {/* Desktop Logo (hidden on mobile) */}
        <div className="mr-4 hidden md:flex">
          <Link href="/dashboard" className="mr-6 flex items-center space-x-2">
            <div className="w-6 h-6 bg-primary rounded flex items-center justify-center">
              <LayoutDashboard className="h-3 w-3 text-primary-foreground" />
            </div>
            <span className="hidden font-bold sm:inline-block">
              ConstructionOps Hub
            </span>
          </Link>
        </div>

        {/* Spacer */}
        <div className="flex flex-1 items-center justify-between space-x-2 md:justify-end">
          <div className="w-full flex-1 md:w-auto md:flex-none">
            {/* Search bisa ditambahkan di sini */}
          </div>

          {/* Notifications & User Menu */}
          <nav className="flex items-center space-x-2">
            {/* Notifications */}
            <Button variant="ghost" size="sm" className="relative">
              <Bell className="h-4 w-4" />
              <Badge
                variant="destructive"
                className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 text-xs"
              >
                3
              </Badge>
            </Button>

            {/* User Menu */}
            {user && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={user.user.avatar_url} />
                      <AvatarFallback>
                        {user.user.full_name.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">
                        {user.user.full_name}
                      </p>
                      <p className="text-xs leading-none text-muted-foreground">
                        {user.user.email}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                    <User className="mr-2 h-4 w-4" />
                    <span>Profile</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Settings className="mr-2 h-4 w-4" />
                    <span>Settings</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}

/**
 * Main Layout Component
 * Layout utama aplikasi dengan sidebar dan header responsif
 */
export function MainLayout({ children, user }: MainLayoutProps) {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <Header user={user} />

      <div className="flex">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 md:block">
          <div className="sticky top-14 h-[calc(100vh-3.5rem)]">
            <Sidebar user={user} className="h-full" />
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-hidden">
          <div className="container mx-auto p-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

export default MainLayout;