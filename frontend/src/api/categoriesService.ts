import api from './axios';

export interface Category {
    id?: number;
    name: string;
    color?: string;
    created_at?: string;
}

export const categoriesService = {
    getAll: async () => {
        const response = await api.get<Category[]>('/categories');
        return response.data;
    },
    getById: async (id: number) => {
        const response = await api.get<Category>(`/categories/${id}`);
        return response.data;
    },
    create: async (category: Category) => {
        const response = await api.post<Category>('/categories', category);
        return response.data;
    },
    update: async (id: number, category: Partial<Category>) => {
        const response = await api.put<Category>(`/categories/${id}`, category);
        return response.data;
    },
    delete: async (id: number) => {
        const response = await api.delete(`/categories/${id}`);
        return response.data;
    }
};
