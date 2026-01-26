import React from 'react';
import { type Calendar } from '../api/calendarsService';
import { type Category } from '../api/categoriesService';

interface Stats {
    total: number;
    currentMonth: number;
    categories: number;
    calendars: number;
    upcoming: number;
}

interface SidebarProps {
    calendars: Calendar[];
    categories: Category[];
    stats: Stats | null;
    selectedCalendars: number[];
    onToggleCalendar: (id: number) => void;
    onAddEvent: () => void;
    onAddCalendar: () => void;
    onAddCategory: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({
    calendars,
    categories,
    stats,
    selectedCalendars,
    onToggleCalendar,
    onAddEvent,
    onAddCalendar,
    onAddCategory
}) => {
    return (
        <aside className="sidebar">
            <div className="sidebar-header">
                <div className="logo">
                    <span className="logo-icon">📅</span>
                    <span className="logo-text">Kalendarz</span>
                </div>
            </div>

            <button className="add-event-btn" onClick={onAddEvent}>
                <span className="plus-icon">+</span>
                <span>Dodaj Wydarzenie</span>
            </button>

            {stats && (
                <div className="stats-section">
                    <h3>Statystyki</h3>
                    <div className="stats-grid">
                        <div className="stat-card">
                            <span className="stat-value">{stats.total}</span>
                            <span className="stat-label">Wszystkich</span>
                        </div>
                        <div className="stat-card">
                            <span className="stat-value">{stats.currentMonth}</span>
                            <span className="stat-label">Ten miesiąc</span>
                        </div>
                        <div className="stat-card">
                            <span className="stat-value">{stats.upcoming}</span>
                            <span className="stat-label">Nadchodzące</span>
                        </div>
                    </div>
                </div>
            )}

            <div className="sidebar-section">
                <div className="section-header">
                    <h3>Moje Kalendarze</h3>
                    <button className="section-add-btn" onClick={onAddCalendar} title="Dodaj kalendarz">
                        +
                    </button>
                </div>
                <div className="calendar-list">
                    {calendars.length === 0 ? (
                        <p className="empty-text">Brak kalendarzy</p>
                    ) : (
                        calendars.map(calendar => (
                            <label key={calendar.id} className="calendar-item">
                                <input
                                    type="checkbox"
                                    checked={selectedCalendars.includes(calendar.id!)}
                                    onChange={() => onToggleCalendar(calendar.id!)}
                                />
                                <span
                                    className="calendar-color"
                                    style={{ backgroundColor: calendar.color || '#3788d8' }}
                                />
                                <span className="calendar-name">{calendar.name}</span>
                            </label>
                        ))
                    )}
                </div>
            </div>

            <div className="sidebar-section">
                <div className="section-header">
                    <h3>Kategorie</h3>
                    <button className="section-add-btn" onClick={onAddCategory} title="Dodaj kategorię">
                        +
                    </button>
                </div>
                <div className="category-list">
                    {categories.length === 0 ? (
                        <p className="empty-text">Brak kategorii</p>
                    ) : (
                        categories.map(category => (
                            <div key={category.id} className="category-item">
                                <span
                                    className="category-color"
                                    style={{ backgroundColor: category.color || '#3788d8' }}
                                />
                                <span className="category-name">{category.name}</span>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
