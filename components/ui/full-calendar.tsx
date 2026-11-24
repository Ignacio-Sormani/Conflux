"use client";

import React from "react";
import {
  Calendar,
  dateFnsLocalizer,
  View,
  Views,
  Components,
  HeaderProps,
  ResourceHeaderProps,
  ToolbarProps,
} from "react-big-calendar";
import { format, parse, startOfWeek, getDay, isAfter } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { ChevronRight } from "lucide-react";
import "react-big-calendar/lib/css/react-big-calendar.css";
import "./full-calendar.css";

const locales = {
  es: es,
};

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: (date: Date) => startOfWeek(date, { locale: es }),
  getDay,
  locales,
});

export interface CalendarResource {
  id: string;
  title: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  resourceId?: string | number;
  resource?: unknown;
}

export interface SlotInfo {
  start: Date;
  end: Date;
  slots: Date[];
  action: "select" | "click" | "doubleClick";
  resourceId?: string | number;
}

export interface FullCalendarProps {
  events?: CalendarEvent[];
  resources?: CalendarResource[];
  defaultView?: View;
  className?: string;
  onSelectSlot?: (slotInfo: SlotInfo) => void;
  onSelectEvent?: (event: CalendarEvent) => void;
  selectable?: boolean;
}

export function FullCalendar({
  events = [],
  resources = [],
  defaultView = Views.WEEK,
  className,
  onSelectSlot,
  onSelectEvent,
  selectable = false,
}: FullCalendarProps) {
  const [view, setView] = React.useState<View>(defaultView);
  const [date, setDate] = React.useState<Date>(new Date());

  const messages = {
    today: "Hoy",
    previous: "Anterior",
    next: "Siguiente",
    month: "Mes",
    week: "Semana",
    day: "Día",
    agenda: "Agenda",
    date: "Fecha",
    time: "Hora",
    event: "Evento",
    allDay: "Todo el día",
    work_week: "Semana laboral",
    yesterday: "Ayer",
    tomorrow: "Mañana",
    noEventsInRange: "No hay eventos en este rango",
    showMore: (total: number) => `+ Ver más (${total})`,
  };

  const handleNavigate = (newDate: Date) => {
    setDate(newDate);
  };

  const goToNextEvent = () => {
    const now = new Date();
    const upcomingEvents = events
      .filter((event) => isAfter(event.start, now))
      .sort((a, b) => a.start.getTime() - b.start.getTime());

    if (upcomingEvents.length > 0) {
      setDate(upcomingEvents[0].start);
      setView(Views.DAY);
    }
  };

  const CustomToolbar = (toolbarProps: ToolbarProps<CalendarEvent, CalendarResource>) => {
    const goToBack = () => {
      toolbarProps.onNavigate("PREV");
    };

    const goToNext = () => {
      toolbarProps.onNavigate("NEXT");
    };

    const goToToday = () => {
      toolbarProps.onNavigate("TODAY");
    };

    return (
      <div className="rbc-toolbar">
        <span className="rbc-btn-group">
          <button type="button" onClick={goToBack}>
            Anterior
          </button>
          <button type="button" onClick={goToToday}>
            Hoy
          </button>
          <button type="button" onClick={goToNext}>
            Siguiente
          </button>
        </span>
        <span className="rbc-toolbar-label">{toolbarProps.label}</span>
        <span className="rbc-btn-group">
          <button
            type="button"
            onClick={goToNextEvent}
            className="next-event-btn"
            title="Ir al próximo evento"
          >
            <ChevronRight className="inline-block h-4 w-4 mr-1" />
            Próximo Evento
          </button>
          <button
            type="button"
            className={view === Views.DAY ? "rbc-active" : ""}
            onClick={() => toolbarProps.onView(Views.DAY)}
          >
            Día
          </button>
          <button
            type="button"
            className={view === Views.WEEK ? "rbc-active" : ""}
            onClick={() => toolbarProps.onView(Views.WEEK)}
          >
            Semana
          </button>
        </span>
      </div>
    );
  };

  const ResourceHeader = ({ resource }: ResourceHeaderProps<CalendarResource>) => {
    if (resource) {
      return <span className="resource-name">{resource.title}</span>;
    }
    return null;
  };

  const TimeGutterHeader = () => {
    return <span></span>;
  };

  const Header = ({ label, resource }: HeaderProps & { resource?: CalendarResource }) => {
    if (view === Views.DAY && resource) {
      return <span className="resource-name">{resource.title}</span>;
    }
    return <span>{label}</span>;
  };

  const components: Components<CalendarEvent, CalendarResource> = {
    toolbar: CustomToolbar,
    resourceHeader: ResourceHeader,
    timeGutterHeader: TimeGutterHeader,
    header: Header,
  };

  return (
    <div className={cn("conflux-full-calendar", selectable && "selectable", className)}>
      <Calendar<CalendarEvent, CalendarResource>
        localizer={localizer}
        events={events}
        resources={view === Views.DAY && resources.length > 0 ? resources : undefined}
        resourceIdAccessor="id"
        resourceTitleAccessor="title"
        startAccessor="start"
        endAccessor="end"
        views={[Views.DAY, Views.WEEK]}
        view={view}
        onView={setView}
        date={date}
        onNavigate={handleNavigate}
        messages={messages}
        culture="es"
        style={{ height: "100%" }}
        step={30}
        timeslots={1}
        showMultiDayTimes
        selectable={selectable}
        onSelectSlot={onSelectSlot}
        onSelectEvent={onSelectEvent}
        components={components}
      />
    </div>
  );
}
