import React, { useState, useEffect } from 'react';
import { type Event } from '../api/eventsService';
import { type Category } from '../api/categoriesService';
import { type Calendar } from '../api/calendarsService';

interface EventModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (event: Event) => void;
    onDelete?: (id: number) => void;
    event?: Event | null;
    categories: Category[];
    calendars: Calendar[];
}

const EventModal: React.FC<EventModalProps> = ({
    isOpen,
    onClose,
    onSave,
    onDelete,
    event,
    categories,
    calendars
}) => {
    const [formData, setFormData] = useState<Event>({
        title: '',
        description: '',
        start: '',
        end: '',
        all_day: false,
        category_id: undefined,
        calendar_id: undefined
    });

    useEffect(() => {
        if (event) {
            setFormData({
                ...event,
                start: event.start ? new Date(event.start).toISOString().slice(0, 16) : '',
                end: event.end ? new Date(event.end).toISOString().slice(0, 16) : ''
            });
        } else {
            const now = new Date();
            const later = new Date(now.getTime() + 60 * 60 * 1000);
            setFormData({
                title: '',
                description: '',
                start: now.toISOString().slice(0, 16),
                end: later.toISOString().slice(0, 16),
                all_day: false,
                category_id: undefined,
                calendar_id: calendars[0]?.id
            });
        }
    }, [event, calendars, isOpen]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.title || !formData.start || !formData.end) return;
        onSave(formData);
    };

    const handleDelete = () => {
        if (event?.id && onDelete && window.confirm('Czy na pewno chcesz usunąć to wydarzenie?')) {
            onDelete(event.id);
        }
    };

    if (!isOpen) return null;

    const selectedCategory = categories.find(c => c.id === formData.category_id);

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>{event ? 'Edytuj Wydarzenie' : 'Nowe Wydarzenie'}</h2>
                    <button className="modal-close" onClick={onClose}>×</button>
                </div>

                <form onSubmit={handleSubmit} className="modal-form">
                    <div className="form-group">
                        <label>Tytuł</label>
                        <input
                            type="text"
                            value={formData.title}
                            onChange={e => setFormData({ ...formData, title: e.target.value })}
                            placeholder="Nazwa wydarzenia"
                            required
                            autoFocus
                        />
                    </div>

                    <div className="form-group">
                        <label>Opis</label>
                        <textarea
                            value={formData.description || ''}
                            onChange={e => setFormData({ ...formData, description: e.target.value })}
                            placeholder="Dodaj opis (opcjonalnie)"
                            rows={3}
                        />
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Początek</label>
                            <input
                                type="datetime-local"
                                value={formData.start}
                                onChange={e => setFormData({ ...formData, start: e.target.value })}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Koniec</label>
                            <input
                                type="datetime-local"
                                value={formData.end}
                                onChange={e => setFormData({ ...formData, end: e.target.value })}
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group checkbox-group">
                        <label>
                            <input
                                type="checkbox"
                                checked={formData.all_day}
                                onChange={e => setFormData({ ...formData, all_day: e.target.checked })}
                            />
                            <span>Cały dzień</span>
                        </label>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Kategoria</label>
                            <div className="select-wrapper">
                                {selectedCategory && (
                                    <span
                                        className="color-dot"
                                        style={{ backgroundColor: selectedCategory.color || '#3788d8' }}
                                    />
                                )}
                                <select
                                    value={formData.category_id || ''}
                                    onChange={e => setFormData({
                                        ...formData,
                                        category_id: e.target.value ? Number(e.target.value) : undefined
                                    })}
                                >
                                    <option value="">Brak kategorii</option>
                                    {categories.map(cat => (
                                        <option key={cat.id} value={cat.id}>
                                            {cat.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        <div className="form-group">
                            <label>Kalendarz</label>
                            <select
                                value={formData.calendar_id || ''}
                                onChange={e => setFormData({
                                    ...formData,
                                    calendar_id: e.target.value ? Number(e.target.value) : undefined
                                })}
                            >
                                <option value="">Wybierz kalendarz</option>
                                {calendars.map(cal => (
                                    <option key={cal.id} value={cal.id}>
                                        {cal.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="modal-actions">
                        {event && onDelete && (
                            <button type="button" className="btn-delete" onClick={handleDelete}>
                                Usuń
                            </button>
                        )}
                        <div className="modal-actions-right">
                            <button type="button" className="btn-cancel" onClick={onClose}>
                                Anuluj
                            </button>
                            <button type="submit" className="btn-save">
                                {event ? 'Zapisz' : 'Utwórz'}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EventModal;
