import React, { useEffect, useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { eventsService, type Event } from './api/eventsService';
import './App.css';

const App: React.FC = () => {
  const [events, setEvents] = useState<Event[]>([]);

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    try {
      const now = new Date();
      const start = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
      const end = new Date(now.getFullYear(), now.getMonth() + 2, 0).toISOString();
      const data = await eventsService.getAll(start, end);
      setEvents(data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleDateSelect = (selectInfo: any) => {
    const title = prompt('Nazwa wydarzenia:');
    if (title) {
      const newEvent: Event = {
        title,
        start: selectInfo.startStr,
        end: selectInfo.endStr,
        all_day: selectInfo.allDay,
        color: '#3788d8'
      };
      eventsService.create(newEvent).then(() => loadEvents());
    }
  };

  const handleEventClick = (clickInfo: any) => {
    if (window.confirm('Usunąć wydarzenie?')) {
      eventsService.delete(Number(clickInfo.event.id)).then(() => loadEvents());
    }
  };

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="logo">Kalendarz</div>
        <button className="add-btn" onClick={() => { }}>
          + DODAJ
        </button>
        <div className="calendar-list">
          <h3>Moje Kalendarze</h3>
          <label><input type="checkbox" defaultChecked /> Dom</label>
          <label><input type="checkbox" defaultChecked /> Praca</label>
        </div>
      </aside>

      <main className="calendar-main">
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          headerToolbar={{
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,timeGridWeek,timeGridDay'
          }}
          events={events.map(e => ({ ...e, id: String(e.id) }))}
          selectable={true}
          select={handleDateSelect}
          eventClick={handleEventClick}
          locale="pl"
        />
      </main>
    </div>
  );
};

export default App;
