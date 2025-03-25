import {
  BadgeDollarSign,
  Building2,
  CalendarClock,
  House,
  LayoutDashboard,
  Ticket,
  User,
  type LucideIcon,
} from "lucide-react";
import { UserRole } from "@/lib/enums";

interface LinkProps {
  name: string;
  title: string;
  url: string;
  icon: LucideIcon;
}

export const getSidebarItems = (role: UserRole): LinkProps[] => {
  switch (role) {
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
    case UserRole.CLIENT:
    default:
      return [];
  }
};

// export const adminNavMap: Record<string, string> = {
//   "/admin": "Admin Dashboard",
//   "/admin/spaces": "Espacios",
//   "/admin/reservations": "Reservas",
//   "/admin/requests": "Solicitudes",
//   "/admin/payments": "Pagos",
// };

// export const superadminNavMap: Record<string, string> = {
//   "/superadmin": "Superadmin Dashboard",
//   "/superadmin/tickets": "Tickets",
//   "/superadmin/institutions": "Instituciones",
//   "/superadmin/spaces": "Espacios",
//   "/superadmin/users": "Usuarios",
// };
