import api from './axios';

// Definicja struktury wydarzenia zgodnie z opisem bazy danych w dokumentacji
export interface Event {
  id?: number;                
  title: string;              
  start: string;              
  end: string;                
  all_day: boolean;           
  description?: string;       
  color?: string;             
  user_id?: number;           
}
 
export const eventsService = {
  getAll: async (start: string, end: string) => {
    const response = await api.get<Event[]>(`/events?start=${start}&end=${end}`);
    return response.data;
  },
  getById: async (id: number) => {
    const response = await api.get<Event>(`/events/${id}`);
    return response.data;
  },
  create: async (event: Event) => {
    const response = await api.post<Event>('/events', event);
    return response.data;
  },
  update: async (id: number, event: Partial<Event>) => {
    const response = await api.put<Event>(`/events/${id}`, event);
    return response.data;
  },
  delete: async (id: number) => {
    const response = await api.delete(`/events/${id}`);
    return response.data;
  },
  search: async (query: string) => {
    const response = await api.get<Event[]>(`/events/search?q=${query}`);
    return response.data;
  },
  getStats: async () => {
    const response = await api.get<{ total: number; currentMonth: number }>('/stats');
    return response.data;
  }
};
