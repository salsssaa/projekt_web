# Dokumentacja projektu - Aplikacja Kalendarza

**Autorzy:**
- Krystian Nowak, 177132
- Filip Konfederak, 177104

## Spis treści

1. Opis projektu
2. Użyte technologie
3. Struktura projektu
4. Baza danych
5. API Endpoints
6. Instrukcja uruchomienia

---

## Opis projektu

Aplikacja webowa pozwalająca na zarządzanie kalendarzem. Użytkownik może tworzyć wydarzenia, przypisywać je do kategorii i kalendarzy, a także przeglądać statystyki. Interfejs oparty jest na bibliotece FullCalendar z widokami miesiąca, tygodnia i dnia.

Główne funkcjonalności:

- Dodawanie, edycja i usuwanie wydarzeń
- Tworzenie wielu kalendarzy
- Kategoryzacja wydarzeń
- Wyszukiwanie wydarzeń po tytule
- Statystyki (liczba wydarzeń, wydarzenia w tym miesiącu, nadchodzące)

---

## Użyte technologie

### Frontend

- React 18 z TypeScript
- FullCalendar (wyświetlanie kalendarza)
- Axios (komunikacja z API)
- Vite (build tool)

### Backend

- Node.js z Express
- PostgreSQL (baza danych)
- pg (sterownik PostgreSQL)
- CORS (obsługa zapytań cross-origin)

---

## Struktura projektu

```
projekt_web/
├── frontend/
│   └── src/
│       ├── api/               # Serwisy do komunikacji z backendem
│       │   ├── axios.ts       # Konfiguracja axios
│       │   ├── eventsService.ts
│       │   ├── calendarsService.ts
│       │   └── categoriesService.ts
│       ├── components/        # Komponenty React
│       │   ├── Header.tsx     # Nagłówek z wyszukiwarką
│       │   ├── Sidebar.tsx    # Panel boczny
│       │   └── EventModal.tsx # Modal do edycji wydarzeń
│       ├── App.tsx            # Główny komponent aplikacji
│       └── index.css          # Style CSS
├── backend/
│   ├── server.js              # Punkt wejściowy serwera
│   └── src/
│       ├── config/
│       │   ├── db.js          # Konfiguracja połączenia z bazą
│       │   └── init.sql       # Skrypt tworzący tabele
│       └── routes/
│           ├── eventRoutes.js     # Endpointy dla wydarzeń
│           ├── categoryRoutes.js  # Endpointy dla kategorii
│           ├── calendarRoutes.js  # Endpointy dla kalendarzy
│           └── statsRoutes.js     # Endpointy dla statystyk
└── dbinfo.env                 # Dane dostępu do bazy
```

---

## Baza danych

Baza PostgreSQL składa się z trzech tabel.

### Tabela calendars

| Kolumna     | Typ          | Opis                         |
|-------------|--------------|------------------------------|
| id          | SERIAL       | Klucz główny                 |
| name        | VARCHAR(255) | Nazwa kalendarza             |
| description | TEXT         | Opis                         |
| color       | VARCHAR(7)   | Kolor w formacie hex         |
| created_at  | TIMESTAMP    | Data utworzenia              |

### Tabela categories

| Kolumna    | Typ          | Opis                         |
|------------|--------------|------------------------------|
| id         | SERIAL       | Klucz główny                 |
| name       | VARCHAR(100) | Nazwa kategorii (unikalna)   |
| color      | VARCHAR(7)   | Kolor w formacie hex         |
| created_at | TIMESTAMP    | Data utworzenia              |

### Tabela events

| Kolumna     | Typ          | Opis                         |
|-------------|--------------|------------------------------|
| id          | SERIAL       | Klucz główny                 |
| title       | VARCHAR(255) | Tytuł wydarzenia             |
| description | TEXT         | Opis wydarzenia              |
| start       | TIMESTAMP    | Data początku                |
| end         | TIMESTAMP    | Data końca                   |
| all_day     | BOOLEAN      | Czy wydarzenie całodniowe    |
| category_id | INTEGER      | FK do tabeli categories      |
| calendar_id | INTEGER      | FK do tabeli calendars       |
| created_at  | TIMESTAMP    | Data utworzenia              |
| updated_at  | TIMESTAMP    | Data modyfikacji             |

### Relacje między tabelami

- events.category_id -> categories.id (ON DELETE SET NULL)
- events.calendar_id -> calendars.id (ON DELETE CASCADE)

---

## API Endpoints

Wszystkie endpointy dostępne są pod adresem http://localhost:3001/api

### Wydarzenia /events

| Metoda | Endpoint          | Opis                              |
|--------|-------------------|-----------------------------------|
| GET    | /events           | Pobiera wydarzenia (opcjonalnie z parametrami start i end) |
| GET    | /events/search?q= | Wyszukuje wydarzenia po tytule    |
| GET    | /events/:id       | Pobiera wydarzenie o podanym ID   |
| POST   | /events           | Tworzy nowe wydarzenie            |
| PUT    | /events/:id       | Aktualizuje wydarzenie            |
| DELETE | /events/:id       | Usuwa wydarzenie                  |

Przykładowe body dla POST/PUT:

```json
{
  "title": "Spotkanie",
  "description": "Opis wydarzenia",
  "start": "2026-01-27T10:00:00",
  "end": "2026-01-27T11:00:00",
  "all_day": false,
  "category_id": 1,
  "calendar_id": 1
}
```

### Kategorie /categories

| Metoda | Endpoint        | Opis                        |
|--------|-----------------|---------------------------- |
| GET    | /categories     | Pobiera wszystkie kategorie |
| GET    | /categories/:id | Pobiera kategorię po ID     |
| POST   | /categories     | Tworzy nową kategorię       |
| PUT    | /categories/:id | Aktualizuje kategorię       |
| DELETE | /categories/:id | Usuwa kategorię             |

### Kalendarze /calendars

| Metoda | Endpoint       | Opis                         |
|--------|----------------|------------------------------|
| GET    | /calendars     | Pobiera wszystkie kalendarze |
| GET    | /calendars/:id | Pobiera kalendarz po ID      |
| POST   | /calendars     | Tworzy nowy kalendarz        |
| PUT    | /calendars/:id | Aktualizuje kalendarz        |
| DELETE | /calendars/:id | Usuwa kalendarz              |

### Statystyki /stats

| Metoda | Endpoint | Opis                                   |
|--------|----------|----------------------------------------|
| GET    | /stats   | Zwraca statystyki wydarzeń i kategorii |

Przykładowa odpowiedź:

```json
{
  "total": 15,
  "currentMonth": 5,
  "categories": 4,
  "calendars": 2,
  "upcoming": 3
}
```

---

## Instrukcja uruchomienia

### Wymagania

- Node.js (wersja 18 lub wyższa)
- PostgreSQL
- npm

### Konfiguracja bazy danych

1. Utwórz bazę danych PostgreSQL
2. Edytuj plik dbinfo.env w katalogu głównym:

```
DB_USER=postgres
DB_PASSWORD=twoje_haslo
DB_HOST=localhost
DB_PORT=5432
DB_NAME=nazwa_bazy
```

### Uruchomienie backendu

```bash
cd backend
npm install
npm start
```

Serwer uruchomi się na porcie 3001. Przy pierwszym uruchomieniu automatycznie utworzy tabele w bazie danych.

### Uruchomienie frontendu

```bash
cd frontend
npm install
npm run dev
```

Aplikacja będzie dostępna pod adresem http://localhost:5173

---

Projekt wykonany w ramach zajęć z Programowania Aplikacji Webowych.
