import api from './axios';

export interface Calendar {
    id?: number;
    name: string;
    description?: string;
    color?: string;
    user_id?: number;
    created_at?: string;
}

export const calendarsService = {
    getAll: async () => {
        const response = await api.get<Calendar[]>('/calendars');
        return response.data;
    },
    getById: async (id: number) => {
        const response = await api.get<Calendar>(`/calendars/${id}`);
        return response.data;
    },
    create: async (calendar: Calendar) => {
        const response = await api.post<Calendar>('/calendars', calendar);
        return response.data;
    },
    update: async (id: number, calendar: Partial<Calendar>) => {
        const response = await api.put<Calendar>(`/calendars/${id}`, calendar);
        return response.data;
    },
    delete: async (id: number) => {
        const response = await api.delete(`/calendars/${id}`);
        return response.data;
    }
};
