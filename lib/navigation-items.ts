import {
  BadgeDollarSign,
  Building2,
  CalendarClock,
  Heart,
  House,
  LayoutDashboard,
  Search,
  CalendarDays,
  Ticket,
  User,
  type LucideIcon,
} from "lucide-react";
import { UserRole } from "@/lib/enums";

export interface NavItem {
  name: string;
  title: string;
  url: string;
  icon: LucideIcon;
  children?: NavItem[];
}

export const getSidebarItems = (role: UserRole): NavItem[] => {
  switch (role) {
    case UserRole.CLIENT:
      return [
        {
          name: "Client Dashboard",
          title: "Inicio",
          url: "/client",
          icon: LayoutDashboard,
        },
        {
          name: "Explore",
          title: "Explorar",
          url: "/client/explore",
          icon: Search,
          children: [
            {
              name: "Favorites",
              title: "Favoritos",
              url: "/client/explore/favorites",
              icon: Heart,
            },
          ],
        },
        {
          name: "Events",
          title: "Mis Eventos",
          url: "/client/events",
          icon: CalendarDays,
        },
        {
          name: "Bookings",
          title: "Reservas",
          url: "/client/bookings",
          icon: CalendarClock,
        },
      ];
    case UserRole.ADMIN:
      return [
        {
          name: "Admin Dashboard",
          title: "Dashboard",
          url: "/admin",
          icon: LayoutDashboard,
        },
        {
          name: "spaces",
          title: "Espacios",
          url: "/admin/spaces",
          icon: House,
        },
        {
          name: "Bookings",
          title: "Reservas",
          url: "/admin/bookings",
          icon: CalendarClock,
        },
        {
          name: "Requests",
          title: "Solicitudes",
          url: "/admin/requests",
          icon: Ticket,
        },
        {
          name: "Payments",
          title: "Pagos",
          url: "/admin/payments",
          icon: BadgeDollarSign,
        },
      ];
    case UserRole.SUPERADMIN:
      return [
        {
          name: "Superadmin Dashboard",
          title: "Dashboard",
          url: "/superadmin",
          icon: LayoutDashboard,
        },
        {
          name: "Support",
          title: "Tickets",
          url: "/superadmin/tickets",
          icon: Ticket,
        },
        {
          name: "Institutions",
          title: "Instituciones",
          url: "/superadmin/institutions",
          icon: Building2,
        },
        {
          name: "Spaces",
          title: "Espacios",
          url: "/superadmin/spaces",
          icon: House,
        },
        {
          name: "Users",
          title: "Usuarios",
          url: "/superadmin/users",
          icon: User,
        },
      ];
    default:
      return [];
  }
};
