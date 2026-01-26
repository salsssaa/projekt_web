import React, { useEffect, useState, useCallback } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { eventsService, type Event } from './api/eventsService';
import { calendarsService, type Calendar } from './api/calendarsService';
import { categoriesService, type Category } from './api/categoriesService';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import EventModal from './components/EventModal';
import './App.css';

interface Stats {
  total: number;
  currentMonth: number;
  categories: number;
  calendars: number;
  upcoming: number;
}

const App: React.FC = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [calendars, setCalendars] = useState<Calendar[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [selectedCalendars, setSelectedCalendars] = useState<number[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [calendarsData, categoriesData, statsData] = await Promise.all([
        calendarsService.getAll(),
        categoriesService.getAll(),
        eventsService.getStats()
      ]);
      setCalendars(calendarsData);
      setCategories(categoriesData);
      setStats(statsData as Stats);

      if (calendarsData.length > 0 && selectedCalendars.length === 0) {
        setSelectedCalendars(calendarsData.map(c => c.id!));
      }
    } catch (error) {
      console.error('Error loading data:', error);
    }
  }, [selectedCalendars.length]);

  const loadEvents = useCallback(async () => {
    try {
      if (searchQuery) {
        const data = await eventsService.search(searchQuery);
        setEvents(data);
      } else {
        const now = new Date();
        const start = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString();
        const end = new Date(now.getFullYear(), now.getMonth() + 3, 0).toISOString();
        const data = await eventsService.getAll(start, end);
        setEvents(data);
      }
    } catch (error) {
      console.error('Error loading events:', error);
    }
  }, [searchQuery]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const handleDateSelect = (selectInfo: any) => {
    setEditingEvent({
      title: '',
      start: selectInfo.startStr,
      end: selectInfo.endStr || selectInfo.startStr,
      all_day: selectInfo.allDay,
      calendar_id: calendars[0]?.id
    });
    setIsModalOpen(true);
  };

  const handleEventClick = (clickInfo: any) => {
    const event = events.find(e => e.id === Number(clickInfo.event.id));
    if (event) {
      setEditingEvent(event);
      setIsModalOpen(true);
    }
  };

  const handleSaveEvent = async (eventData: Event) => {
    try {
      if (eventData.id) {
        await eventsService.update(eventData.id, eventData);
      } else {
        await eventsService.create(eventData);
      }
      setIsModalOpen(false);
      setEditingEvent(null);
      loadEvents();
      loadData();
    } catch (error) {
      console.error('Error saving event:', error);
    }
  };

  const handleDeleteEvent = async (id: number) => {
    try {
      await eventsService.delete(id);
      setIsModalOpen(false);
      setEditingEvent(null);
      loadEvents();
      loadData();
    } catch (error) {
      console.error('Error deleting event:', error);
    }
  };

  const handleToggleCalendar = (id: number) => {
    setSelectedCalendars(prev =>
      prev.includes(id)
        ? prev.filter(cid => cid !== id)
        : [...prev, id]
    );
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const handleAddCalendar = async () => {
    const name = prompt('Nazwa nowego kalendarza:');
    if (name) {
      try {
        const newCalendar = await calendarsService.create({ name, color: '#3788d8' });
        setCalendars(prev => [...prev, newCalendar]);
        setSelectedCalendars(prev => [...prev, newCalendar.id!]);
      } catch (error) {
        console.error('Error creating calendar:', error);
      }
    }
  };

  const handleAddCategory = async () => {
    const name = prompt('Nazwa nowej kategorii:');
    if (name) {
      const colors = ['#ef4444', '#22c55e', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899'];
      const color = colors[Math.floor(Math.random() * colors.length)];
      try {
        const newCategory = await categoriesService.create({ name, color });
        setCategories(prev => [...prev, newCategory]);
      } catch (error) {
        console.error('Error creating category:', error);
      }
    }
  };

  const filteredEvents = events.filter(event =>
    !event.calendar_id || selectedCalendars.includes(event.calendar_id)
  );

  const calendarEvents = filteredEvents.map(event => {
    const category = categories.find(c => c.id === event.category_id);
    const calendar = calendars.find(c => c.id === event.calendar_id);
    return {
      id: String(event.id),
      title: event.title,
      start: event.start,
      end: event.end,
      allDay: event.all_day,
      backgroundColor: category?.color || calendar?.color || '#3788d8',
      borderColor: category?.color || calendar?.color || '#3788d8'
    };
  });

  return (
    <div className="app-container">
      <Sidebar
        calendars={calendars}
        categories={categories}
        stats={stats}
        selectedCalendars={selectedCalendars}
        onToggleCalendar={handleToggleCalendar}
        onAddEvent={() => { setEditingEvent(null); setIsModalOpen(true); }}
        onAddCalendar={handleAddCalendar}
        onAddCategory={handleAddCategory}
      />

      <main className="main-content">
        <Header onSearch={handleSearch} />

        <div className="calendar-wrapper">
          <FullCalendar
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
            initialView="dayGridMonth"
            headerToolbar={{
              left: 'prev,next today',
              center: 'title',
              right: 'dayGridMonth,timeGridWeek,timeGridDay'
            }}
            events={calendarEvents}
            selectable={true}
            select={handleDateSelect}
            eventClick={handleEventClick}
            locale="pl"
            height="100%"
            nowIndicator={true}
            dayMaxEvents={3}
            eventDisplay="block"
          />
        </div>
      </main>

      <EventModal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setEditingEvent(null); }}
        onSave={handleSaveEvent}
        onDelete={handleDeleteEvent}
        event={editingEvent}
        categories={categories}
        calendars={calendars}
      />
    </div>
  );
};

export default App;
