import React, { useState } from 'react';

interface HeaderProps {
    onSearch: (query: string) => void;
}

const Header: React.FC<HeaderProps> = ({ onSearch }) => {
    const [searchQuery, setSearchQuery] = useState('');

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        onSearch(searchQuery);
    };

    const handleClear = () => {
        setSearchQuery('');
        onSearch('');
    };

    return (
        <header className="app-header">
            <form className="search-form" onSubmit={handleSearch}>
                <div className="search-input-wrapper">
                    <span className="search-icon"></span>
                    <input
                        type="text"
                        placeholder="Szukaj wydarzeń..."
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        className="search-input"
                    />
                    {searchQuery && (
                        <button type="button" className="search-clear" onClick={handleClear}>
                            ×
                        </button>
                    )}
                </div>
            </form>
        </header>
    );
};

export default Header;
