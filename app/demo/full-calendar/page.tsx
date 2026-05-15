"use client";

import { FullCalendar, type CalendarEvent, type CalendarResource, type SlotInfo } from "@/components/ui/full-calendar";
import { Calendar, Clock, MapPin } from "lucide-react";
import { useState } from "react";
import { startOfWeek, addDays, setHours, setMinutes } from "date-fns";

export default function FullCalendarDemoPage() {
  // Get current week for events
  const today = new Date();
  const weekStart = startOfWeek(today, { weekStartsOn: 0 }); // Sunday

  // Define 5 spaces/resources
  const spaces: CalendarResource[] = [
    { id: "sala-a", title: "Sala A" },
    { id: "sala-b", title: "Sala B" },
    { id: "sala-c", title: "Sala C" },
    { id: "auditorio", title: "Auditorio" },
    { id: "terraza", title: "Terraza" },
  ];

  // Sample events for demonstration - Events distributed across spaces
  const initialEvents: CalendarEvent[] = [
    {
      id: "1",
      title: "Reunión de Equipo",
      start: setMinutes(setHours(addDays(weekStart, 1), 9), 0),
      end: setMinutes(setHours(addDays(weekStart, 1), 10), 30),
      resourceId: "sala-a",
    },
    {
      id: "2",
      title: "Presentación Cliente",
      start: setMinutes(setHours(addDays(weekStart, 1), 14), 0),
      end: setMinutes(setHours(addDays(weekStart, 1), 16), 0),
      resourceId: "auditorio",
    },
    {
      id: "3",
      title: "Workshop Diseño",
      start: setMinutes(setHours(addDays(weekStart, 2), 10), 0),
      end: setMinutes(setHours(addDays(weekStart, 2), 12), 0),
      resourceId: "sala-b",
    },
    {
      id: "4",
      title: "Revisión de Proyecto",
      start: setMinutes(setHours(addDays(weekStart, 2), 15), 0),
      end: setMinutes(setHours(addDays(weekStart, 2), 17), 0),
      resourceId: "sala-c",
    },
    {
      id: "5",
      title: "Conferencia Tech Summit",
      start: setMinutes(setHours(addDays(weekStart, 3), 9), 0),
      end: setMinutes(setHours(addDays(weekStart, 3), 18), 0),
      resourceId: "auditorio",
    },
    {
      id: "6",
      title: "Almuerzo con Cliente",
      start: setMinutes(setHours(addDays(weekStart, 4), 12), 0),
      end: setMinutes(setHours(addDays(weekStart, 4), 14), 0),
      resourceId: "terraza",
    },
    {
      id: "7",
      title: "Sprint Planning",
      start: setMinutes(setHours(addDays(weekStart, 4), 16), 0),
      end: setMinutes(setHours(addDays(weekStart, 4), 17), 30),
      resourceId: "sala-a",
    },
    {
      id: "8",
      title: "Sesión de Brainstorming",
      start: setMinutes(setHours(addDays(weekStart, 5), 10), 0),
      end: setMinutes(setHours(addDays(weekStart, 5), 11), 30),
      resourceId: "sala-b",
    },
    {
      id: "9",
      title: "Code Review",
      start: setMinutes(setHours(addDays(weekStart, 5), 14), 0),
      end: setMinutes(setHours(addDays(weekStart, 5), 15), 0),
      resourceId: "sala-c",
    },
    // Additional events to show multiple spaces usage on same day
    {
      id: "10",
      title: "Training Session",
      start: setMinutes(setHours(today, 9), 0),
      end: setMinutes(setHours(today, 11), 0),
      resourceId: "sala-a",
    },
    {
      id: "11",
      title: "Team Standup",
      start: setMinutes(setHours(today, 9), 30),
      end: setMinutes(setHours(today, 10), 0),
      resourceId: "sala-b",
    },
    {
      id: "12",
      title: "Client Meeting",
      start: setMinutes(setHours(today, 11), 0),
      end: setMinutes(setHours(today, 12), 30),
      resourceId: "sala-c",
    },
    {
      id: "13",
      title: "Product Demo",
      start: setMinutes(setHours(today, 14), 0),
      end: setMinutes(setHours(today, 16), 0),
      resourceId: "auditorio",
    },
    {
      id: "14",
      title: "Happy Hour",
      start: setMinutes(setHours(today, 17), 0),
      end: setMinutes(setHours(today, 19), 0),
      resourceId: "terraza",
    },
  ];

  const [events, setEvents] = useState<CalendarEvent[]>(initialEvents);

  const handleSelectSlot = (slotInfo: SlotInfo) => {
    const title = window.prompt("Nombre del evento:");
    if (title) {
      const newEvent: CalendarEvent = {
        id: String(events.length + 1),
        title,
        start: slotInfo.start,
        end: slotInfo.end,
        resourceId: slotInfo.resourceId,
      };
      setEvents([...events, newEvent]);
    }
  };

  const handleSelectEvent = (event: CalendarEvent) => {
    const deleteEvent = window.confirm(
      `¿Eliminar evento "${event.title}"?`
    );
    if (deleteEvent) {
      setEvents(events.filter((e) => e.id !== event.id));
    }
  };
  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 via-primary-50/30 to-secondary-50/20 p-4 md:p-8">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Header with Gradient */}
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-primary-100 to-secondary-100 px-4 py-1.5">
            <Calendar className="h-4 w-4 text-primary-600" />
            <span className="text-sm font-semibold text-primary-700">Gestión de Eventos</span>
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-neutral-900 md:text-5xl bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent">
            Calendario Completo
          </h1>
          <p className="text-lg text-neutral-600 max-w-2xl">
            Calendario premium con vistas diarias (5 espacios) y semanales. Slots de 30 minutos, navegación inteligente con "Próximo Evento", y creación interactiva de eventos por espacio. Diseñado para Conflux con gradientes cyan/violet y acabado profesional.
          </p>
        </div>

        {/* Calendar Container - Premium Card */}
        <div
          className="bg-white rounded-2xl shadow-xl border border-neutral-200/50 p-2 md:p-4 relative overflow-hidden"
          style={{ height: "750px" }}
        >
          {/* Decorative gradient orbs */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-primary-200/40 to-secondary-200/40 rounded-full blur-3xl -z-0" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-tr from-secondary-200/30 to-primary-200/30 rounded-full blur-3xl -z-0" />

          <div className="relative h-full">
            <FullCalendar
              events={events}
              resources={spaces}
              selectable
              onSelectSlot={handleSelectSlot}
              onSelectEvent={handleSelectEvent}
            />
          </div>
        </div>

        {/* Feature Highlights - Premium Cards */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <div className="group relative bg-white rounded-xl border border-neutral-200 p-6 hover:border-primary-300 transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-t-xl opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-lg bg-gradient-to-br from-primary-100 to-primary-50">
                <Calendar className="h-6 w-6 text-primary-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-neutral-900 mb-2 text-lg">Navegación Inteligente</h3>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  Navega por semanas o salta directamente al próximo evento. Botón "Próximo Evento" te lleva automáticamente al siguiente evento pendiente.
                </p>
              </div>
            </div>
          </div>

          <div className="group relative bg-white rounded-xl border border-neutral-200 p-6 hover:border-primary-300 transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-t-xl opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-lg bg-gradient-to-br from-secondary-100 to-secondary-50">
                <Clock className="h-6 w-6 text-secondary-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-neutral-900 mb-2 text-lg">Múltiples Espacios</h3>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  Vista diaria con 5 espacios simultáneos (Sala A, B, C, Auditorio, Terraza). Gestiona eventos en múltiples ubicaciones el mismo día.
                </p>
              </div>
            </div>
          </div>

          <div className="group relative bg-white rounded-xl border border-neutral-200 p-6 hover:border-primary-300 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 md:col-span-2 lg:col-span-1">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-t-xl opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-lg bg-gradient-to-br from-primary-100 via-secondary-100 to-primary-100">
                <MapPin className="h-6 w-6 text-primary-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-neutral-900 mb-2 text-lg">Creación Interactiva</h3>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  Haz clic y arrastra para crear eventos. Clic en eventos existentes para eliminar. Totalmente responsive desde 320px hasta desktop 4K.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Design System Showcase */}
        <div className="bg-gradient-to-r from-primary-600 to-secondary-600 rounded-2xl p-8 text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAwIDAgTCA2MCAwIiBzdHJva2U9IndoaXRlIiBzdHJva2Utb3BhY2l0eT0iMC4xIiBmaWxsPSJub25lIi8+PHBhdGggZD0iTSAwIDAgTCAwIDYwIiBzdHJva2U9IndoaXRlIiBzdHJva2Utb3BhY2l0eT0iMC4xIiBmaWxsPSJub25lIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-20" />
          <div className="relative">
            <h2 className="text-2xl font-bold mb-3">Diseño Conflux</h2>
            <p className="text-primary-50 max-w-3xl text-lg leading-relaxed">
              Este calendario integra la identidad visual completa de Conflux: tipografía Montserrat/Inter,
              paleta cyan (#2EC8FF) y violet (#9B2DFF), animaciones con cubic-bezier, y un sistema de sombras premium.
              Con slots de 30 minutos estilo Google Calendar, vista diaria con 5 espacios simultáneos para gestión de múltiples
              ubicaciones, navegación inteligente al próximo evento, y creación interactiva mediante click-and-drag.
              Perfecto para administrar reservas de salas, espacios de eventos, o cualquier recurso compartido.
              Cada detalle está diseñado para ofrecer una experiencia de usuario excepcional.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
