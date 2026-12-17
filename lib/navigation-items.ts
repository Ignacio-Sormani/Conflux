import {
  Bell,
  BookOpen,
  Building2,
  CalendarCheck,
  CalendarDays,
  CircleHelp,
  Crown,
  Heart,
  House,
  LayoutDashboard,
  LifeBuoy,
  Search,
  User,
  Users,
  type LucideIcon,
} from "lucide-react";
import { UserRole } from "@/lib/enums";

export interface NavItem {
  key: string;
  title: string;
  href: string;
  icon: LucideIcon;
  // Other paths that belong to this item.
  alsoActiveOn?: string[];
}

export interface NavMenu {
  main: NavItem[];
  secondary: NavItem[];
}

export const ROLE_LABELS: Record<UserRole, string> = {
  [UserRole.CLIENT]: "Cliente",
  [UserRole.ADMIN]: "Administración",
  [UserRole.SUPERADMIN]: "Super Admin",
};

const MENUS: Record<UserRole, NavMenu> = {
  [UserRole.CLIENT]: {
    main: [
      { key: "explore", title: "Explorar", icon: Search, href: "/explore" },
      { key: "favorites", title: "Favoritos", icon: Heart, href: "/client/favorites" },
      {
        key: "bookings",
        title: "Mis Reservas",
        icon: CalendarCheck,
        href: "/client/bookings",
        // Booking a space belongs to Mis Reservas, as in its mockup.
        alsoActiveOn: ["/client/book"],
      },
      { key: "events", title: "Mis Eventos", icon: CalendarDays, href: "/client/events" },
    ],
    secondary: [
      { key: "support", title: "Soporte", icon: CircleHelp, href: "/client/support" },
      { key: "plan", title: "Mi Plan", icon: Crown, href: "/client/plan" },
      { key: "profile", title: "Mi Perfil", icon: User, href: "/client/profile" },
      { key: "notifications", title: "Notificaciones", icon: Bell, href: "/client/notifications" },
    ],
  },
  [UserRole.ADMIN]: {
    main: [
      { key: "home", title: "Inicio", icon: LayoutDashboard, href: "/admin" },
      { key: "spaces", title: "Espacios", icon: House, href: "/admin/spaces" },
      { key: "bookings", title: "Reservas", icon: CalendarCheck, href: "/admin/bookings" },
    ],
    secondary: [
      { key: "administration", title: "Mi Administración", icon: Building2, href: "/admin/administration" },
      { key: "profile", title: "Mi Perfil", icon: User, href: "/admin/profile" },
      { key: "notifications", title: "Notificaciones", icon: Bell, href: "/admin/notifications" },
    ],
  },
  [UserRole.SUPERADMIN]: {
    main: [
      { key: "home", title: "Inicio", icon: LayoutDashboard, href: "/superadmin" },
      { key: "users", title: "Usuarios", icon: Users, href: "/superadmin/users" },
      { key: "administrations", title: "Administraciones", icon: Building2, href: "/superadmin/administrations" },
      { key: "spaces", title: "Espacios", icon: House, href: "/superadmin/spaces" },
      { key: "support", title: "Soporte", icon: LifeBuoy, href: "/superadmin/support" },
      { key: "help", title: "Centro de Ayuda", icon: BookOpen, href: "/superadmin/help" },
    ],
    secondary: [
      { key: "profile", title: "Mi Perfil", icon: User, href: "/superadmin/profile" },
      { key: "notifications", title: "Notificaciones", icon: Bell, href: "/superadmin/notifications" },
    ],
  },
};

export function getNavMenu(role: UserRole): NavMenu {
  return MENUS[role];
}

export function getProfileHref(menu: NavMenu): string | undefined {
  return [...menu.main, ...menu.secondary].find((item) => item.key === "profile")?.href;
}

export function getNotificationsHref(role: UserRole): string | undefined {
  const menu = MENUS[role];
  return [...menu.main, ...menu.secondary].find((item) => item.key === "notifications")?.href;
}

// Section roots like "/admin" only match exactly, or they would stay active on
// every page of the role.
export function isNavItemActive(pathname: string, href: string): boolean {
  const rootSegments = href.split("/").filter(Boolean).length;
  if (rootSegments <= 1) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}
