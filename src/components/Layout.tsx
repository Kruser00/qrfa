import { NavLink, Outlet } from 'react-router-dom';
import { QrCode, ScanLine, Layers, Clock } from 'lucide-react';
import { cn } from '../lib/utils';

export default function Layout() {
  const navItems = [
    { to: '/generate', icon: QrCode, label: 'تولید QR' },
    { to: '/scan', icon: ScanLine, label: 'اسکن QR' },
    { to: '/batch', icon: Layers, label: 'تولید گروهی' },
    { to: '/history', icon: Clock, label: 'تاریخچه' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row pb-16 md:pb-0">
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-l border-gray-200">
        <div className="p-6 border-b border-gray-100 flex items-center justify-center gap-2">
          <QrCode className="w-8 h-8 text-blue-600" />
          <h1 className="text-xl font-bold text-gray-900">کیوآر فا</h1>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium text-sm",
                  isActive
                    ? "bg-blue-50 text-blue-700 shadow-sm border border-blue-100/50"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900 border border-transparent"
                )
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon className={cn("w-5 h-5", isActive ? "text-blue-600" : "text-gray-400")} />
                  {item.label}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto w-full">
        {/* Mobile Header */}
        <header className="md:hidden bg-white border-b border-gray-200 p-4 shrink-0 flex items-center justify-center gap-2 sticky top-0 z-10">
          <QrCode className="w-6 h-6 text-blue-600" />
          <h1 className="text-lg font-bold text-gray-900">کیوآر فا</h1>
        </header>

        <div className="p-4 md:p-8 max-w-5xl mx-auto w-full">
          <Outlet />
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex justify-around p-2 pb-safe z-50">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                "flex flex-col items-center p-2 rounded-lg min-w-[4rem] text-xs transition-colors",
                isActive ? "text-blue-600" : "text-gray-500 hover:text-gray-900"
              )
            }
          >
            {({ isActive }) => (
              <>
                <item.icon className={cn("w-6 h-6 mb-1", isActive ? "fill-blue-50/50" : "")} />
                <span className="font-medium">{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
