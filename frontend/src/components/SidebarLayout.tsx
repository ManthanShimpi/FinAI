import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Receipt, LineChart, TrendingUp, User, Zap, Bell, LogOut } from 'lucide-react';
import clsx from 'clsx';
import { useAuth } from '../context/AuthContext';

const SidebarLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const navItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/' },
    { name: 'Transactions', icon: Receipt, path: '/expenses' },
    { name: 'Investments', icon: LineChart, path: '/investments' },
    { name: 'Market Insights', icon: TrendingUp, path: '/market' },
    { name: 'Profile', icon: User, path: '/profile' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  return (
    <div className="flex h-screen w-full bg-finai-gray overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-100 flex flex-col pt-6 pb-4">
        <div className="flex items-center gap-2 px-6 mb-10">
          <div className="bg-finai-teal text-white p-1.5 rounded-md">
            <Zap size={20} />
          </div>
          <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-finai-dark to-finai-teal">
            FinAI
          </span>
        </div>

        <nav className="flex-1 px-4 space-y-1 mt-4">
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                clsx(
                  "flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors duration-200",
                  isActive
                    ? "bg-finai-mint text-finai-teal"
                    : "text-gray-500 hover:text-finai-dark hover:bg-gray-50",
                )
              }
            >
              <item.icon size={20} />
              {item.name}
            </NavLink>
          ))}
        </nav>

        {/* Logout button at bottom */}
        <div className="px-4 mt-4 border-t border-gray-100 pt-4">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 rounded-lg font-medium text-gray-500 hover:text-red-500 hover:bg-red-50 transition-colors duration-200 w-full"
          >
            <LogOut size={20} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content Pane */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* Header */}
        <header className="h-16 flex items-center justify-between px-8 bg-white border-b border-gray-100">
          <div className="flex items-center gap-2 text-gray-500 font-medium">
            <LayoutDashboard size={18} />
            Welcome back, {user?.name?.split(' ')[0] || 'User'}
          </div>
          <div className="flex items-center gap-4">
            <button className="relative hover:text-finai-dark transition text-gray-400">
              <Bell size={20} />
              <span className="absolute top-0 right-0 w-2 h-2 bg-red-400 rounded-full border border-white"></span>
            </button>
            <NavLink to="/profile" className="hover:opacity-80 transition">
              <div className="w-8 h-8 bg-gradient-to-br from-finai-teal to-cyan-400 text-white rounded-full flex items-center justify-center text-xs font-bold shadow-md shadow-finai-teal/20">
                {initials}
              </div>
            </NavLink>
          </div>
        </header>

        {/* Dynamic Outlet */}
        <div className="flex-1 overflow-y-auto p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default SidebarLayout;
