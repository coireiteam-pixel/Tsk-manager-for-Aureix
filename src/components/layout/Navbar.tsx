import { Bell, Moon, Search, Sun } from 'lucide-react';

interface NavbarProps {
  role: 'admin' | 'employee';
  onToggleTheme: () => void;
  darkMode: boolean;
}

export function Navbar({ role, onToggleTheme, darkMode }: NavbarProps) {
  return (
    <header className="topbar">
      <div className="search-box">
        <Search size={18} />
        <input aria-label="Search" placeholder="Search tasks or employees" />
      </div>
      <div className="topbar-actions">
        <button className="icon-btn" aria-label="Toggle theme" onClick={onToggleTheme}>
          {darkMode ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <button className="icon-btn" aria-label="Notifications">
          <Bell size={18} />
        </button>
        <div className="user-chip">
          <span>{role === 'admin' ? 'Admin' : 'Employee'}</span>
        </div>
      </div>
    </header>
  );
}
