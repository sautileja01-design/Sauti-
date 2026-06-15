'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import './globals.css';

interface User {
  fullName: string;
  email: string;
  businessName: string;
  language: string;
}

const NAV_LINKS = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/transactions', label: 'Transactions' },
  { href: '/inventory', label: 'Inventory' },
  { href: '/ai', label: 'AI Insights' },
  { href: '/bot', label: 'SautiBot' },
  { href: '/reports', label: 'Reports' },
  { href: '/subscription', label: 'Plans' },
];

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [language, setLanguage] = useState('en');
  const isAuthPage = pathname === '/login' || pathname === '/register' || pathname === '/';

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    const storedLanguage = localStorage.getItem('language') || 'en';
    setLanguage(storedLanguage);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user');
    window.location.href = '/';
  };

  const handleLanguageChange = (lang: string) => {
    setLanguage(lang);
    localStorage.setItem('language', lang);
  };

  if (isAuthPage) {
    return (
      <html lang="en">
        <body className="bg-gradient-to-br from-blue-50 to-green-50">
          <div className="min-h-screen flex flex-col">
            <nav className="bg-white shadow-md">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                <Link href="/" className="text-2xl font-bold text-primary">
                  SautiLeja
                </Link>
                <div className="flex gap-2">
                  <select
                    value={language}
                    onChange={(e) => handleLanguageChange(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  >
                    <option value="en">English</option>
                    <option value="sw">Kiswahili</option>
                    <option value="sheng">Sheng</option>
                  </select>
                </div>
              </div>
            </nav>
            <main className="flex-1">{children}</main>
          </div>
        </body>
      </html>
    );
  }

  if (!user) {
    return (
      <html lang="en">
        <body className="bg-white">
          <div className="min-h-screen flex items-center justify-center">
            <div className="text-center">
              <p className="text-xl text-gray-600 mb-4">Redirecting to login...</p>
            </div>
          </div>
        </body>
      </html>
    );
  }

  return (
    <html lang="en">
      <body className="bg-gray-50">
        <div className="flex flex-col md:flex-row min-h-screen">
          {/* Mobile Sidebar Toggle */}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="md:hidden fixed top-4 left-4 z-50 bg-primary text-white p-2 rounded-lg"
          >
            ☰
          </button>

          {/* Sidebar */}
          <aside
            className={`${
              sidebarOpen ? 'translate-x-0' : '-translate-x-full'
            } md:translate-x-0 transition-transform fixed md:relative w-64 bg-white shadow-lg md:shadow-none h-screen md:h-auto flex flex-col z-40`}
          >
            <div className="p-6 border-b">
              <h1 className="text-2xl font-bold text-primary">SautiLeja</h1>
              <p className="text-sm text-gray-600 mt-1">{user.businessName}</p>
            </div>

            <nav className="flex-1 p-4 space-y-2">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`block px-4 py-3 rounded-lg transition-colors ${
                    pathname === link.href
                      ? 'bg-primary text-white'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                  onClick={() => setSidebarOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className="p-4 border-t space-y-3">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-gray-600">Language:</span>
              </div>
              <select
                value={language}
                onChange={(e) => handleLanguageChange(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              >
                <option value="en">English</option>
                <option value="sw">Kiswahili</option>
                <option value="sheng">Sheng</option>
              </select>
              <button
                onClick={handleLogout}
                className="w-full px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
              >
                Logout
              </button>
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1 pt-16 md:pt-0 p-4 md:p-8">{children}</main>
        </div>
      </body>
    </html>
  );
}
