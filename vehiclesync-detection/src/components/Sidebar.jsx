import { useState } from 'react';
import ThemeToggle from './ThemeToggle';

function Sidebar({ isOpen, toggleSidebar, theme, handleThemeToggle, activePage, navigateTo }) {
  const navItems = [
    { name: 'Home', icon: 'fas fa-home', id: 'home' },
    { name: 'Features', icon: 'fas fa-cogs', id: 'features' },
    { name: 'Analytics', icon: 'fas fa-chart-bar', id: 'analytics' },
    { name: 'Docs', icon: 'fas fa-book', id: 'docs' },
    { name: 'Support', icon: 'fas fa-headset', id: 'support' },
    { name: 'Settings', icon: 'fas fa-cog', id: 'settings' },
  ];
  
  return (
    <>
      {/* Mobile backdrop */}
      <div
        className={`fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={toggleSidebar}
      ></div>

      <nav
        className={`sidebar bg-[var(--card-bg)] p-5 transform shadow-custom ${
          isOpen ? 'open' : ''
        }`}
      >
        <div className="flex justify-between items-center mb-8">
          <a href="#" className="text-xl font-bold text-[var(--text)] flex items-center gap-2">
            <i className="fas fa-car-side text-[var(--primary)]"></i>
            VehicleSync
          </a>
          <button
            className="lg:hidden text-[var(--text)] text-lg"
            onClick={toggleSidebar}
            aria-label="Close sidebar"
          >
            <i className="fas fa-times"></i>
          </button>
        </div>
        <ul className="space-y-3">
          {navItems.map((item) => (
            <li key={item.name}>
              <a
                href="#"
                className={`flex items-center p-3 rounded-md text-[var(--text-muted)] font-medium hover:bg-[var(--primary)] hover:text-white transition-all duration-200 ${
                  activePage === item.id ? 'bg-[var(--primary)] text-white' : ''
                }`}
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo(item.id);
                }}
              >
                <i className={`${item.icon} mr-3 w-5 text-center`}></i>
                {item.name}
              </a>
            </li>
          ))}
        </ul>

        {/* Theme toggle in sidebar */}
        <div className="absolute bottom-8 left-5 right-5 p-3 border-t border-[var(--text-muted)]/10 pt-4">
          <div className="flex items-center justify-between">
            <span className="text-[var(--text-muted)]">
              {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
            </span>
            <ThemeToggle
              theme={theme}
              handleThemeToggle={handleThemeToggle}
            />
          </div>
        </div>
      </nav>
    </>
  );
}

export default Sidebar;