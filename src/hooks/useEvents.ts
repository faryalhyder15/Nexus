import { useState, useEffect } from 'react';

export interface CalendarEvent {
  id: string;
  title: string;
  start: string;
  end: string;
  type: 'availability' | 'pending' | 'confirmed';
  requesterId?: string;
  requesterName?: string;
  message?: string;
}

const STORAGE_KEY = 'nexus-events';

const useEvents = () => {
  const [events, setEvents] = useState<CalendarEvent[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
  }, [events]);

  const addEvent = (event: CalendarEvent) => {
    setEvents(prev => [...prev, event]);
  };

  const updateEvent = (id: string, updatedFields: Partial<CalendarEvent>) => {
    setEvents(prev =>
      prev.map(ev => (ev.id === id ? { ...ev, ...updatedFields } : ev))
    );
  };

  const deleteEvent = (id: string) => {
    setEvents(prev => prev.filter(ev => ev.id !== id));
  };

  // Derived helpers
  const pendingEvents   = events.filter(e => e.type === 'pending');
  const confirmedEvents = events.filter(e => e.type === 'confirmed');
  const availabilitySlots = events.filter(e => e.type === 'availability');

  return {
    events,
    pendingEvents,
    confirmedEvents,
    availabilitySlots,
    addEvent,
    updateEvent,
    deleteEvent,
  };
};

export default useEvents;