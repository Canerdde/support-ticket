import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
    LayoutDashboard,
    Ticket,
    Users,
    Settings,
    LogOut,
    Search,
    MessageSquare,
    X,
    Info,
    Book,
    Laptop,
    BarChart3
} from 'lucide-react';
import useAuthStore from '../store/authStore';
import useNotificationStore from '../store/notificationStore';
import NotificationBell from '../components/NotificationBell';
import { Sun, Moon } from 'lucide-react';

const SidebarItem = ({ icon: Icon, label, path, active, onClick }) => (
    <button
        onClick={onClick}
        className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${active
            ? 'bg-primary-600/20 text-primary-400 border-l-4 border-primary-500'
            : 'text-muted hover:bg-bg-base/50 hover:text-base'
            }`}
    >
        <Icon size={20} />
        <span className="font-medium">{label}</span>
    </button>
);

const AppLayout = ({ children }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const { user, logout, theme, setTheme } = useAuthStore();
    const { notifications } = useNotificationStore();
    const [activeToast, setActiveToast] = useState(null);

    // Sync theme with document attribute and class
    // Force Dark Mode always
    useEffect(() => {
        const root = document.documentElement;
        root.setAttribute('data-theme', 'dark');
        root.classList.add('dark');
        // If theme is in store, update it to dark to ensure consistency across reloads if possible, 
        // though strictly we just need the DOM to be dark.
        if (theme !== 'dark') setTheme('dark');
    }, [theme, setTheme]);

    // Watch for new notifications to show toast
    useEffect(() => {
        if (notifications.length > 0) {
            const latest = notifications[0];
            setActiveToast(latest);
            const timer = setTimeout(() => setActiveToast(null), 5000);
            return () => clearTimeout(timer);
        }
    }, [notifications]);

    const menuItems = [
        // { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' }, // Moved to conditional
        { icon: Ticket, label: 'Taleplerim', path: '/tickets' },
        { icon: Book, label: 'Bilgi Bankası', path: '/kb' },
    ];

    if (user?.role === 'Admin' || user?.role === 'ITPersonnel') {
        menuItems.unshift({ icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' });
        menuItems.push({ icon: MessageSquare, label: 'Mesajlar', path: '/messages' });
        menuItems.push({ icon: Laptop, label: 'Envanter', path: '/assets' });

        if (user?.role === 'Admin') {
            menuItems.push({ icon: Users, label: 'User Management', path: '/admin/users' });
        }
        menuItems.push({ icon: BarChart3, label: 'Sistem Analizi', path: '/reports' });
        menuItems.push({ icon: Settings, label: 'Settings', path: '/settings' });
    }

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="flex h-screen bg-bg-base text-text-base overflow-hidden">
            {/* Sidebar */}
            <div className="w-64 bg-bg-surface border-r border-border-color flex flex-col z-20 print:hidden">
                <div className="p-6">
                    <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                            <Ticket size={20} className="text-white" />
                        </div>
                        <span className="text-xl font-bold tracking-tight text-text-base">SupportHub</span>
                    </div>
                </div>

                <nav className="flex-1 px-4 space-y-2">
                    {menuItems.map((item) => (
                        <SidebarItem
                            key={item.path}
                            {...item}
                            active={location.pathname === item.path}
                            onClick={() => navigate(item.path)}
                        />
                    ))}
                </nav>

                <div className="p-4 border-t border-border-color">
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center space-x-3 px-4 py-3 text-red-500 hover:bg-red-500/10 rounded-lg transition-all"
                    >
                        <LogOut size={20} />
                        <span className="font-medium">Logout</span>
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden relative">
                {/* Header */}
                <header className="h-16 bg-bg-surface/50 backdrop-blur-md border-b border-border-color flex items-center justify-between px-8 z-10 print:hidden">
                    <div className="flex items-center bg-bg-base rounded-full px-4 py-2 w-96">
                        <Search size={18} className="text-text-muted" />
                        <input
                            type="text"
                            placeholder="Search tickets..."
                            className="bg-transparent border-none focus:ring-0 text-sm ml-2 w-full text-text-base"
                        />
                    </div>

                    <div className="flex items-center space-x-6">
                        {/* Theme Toggle Removed - Enforced Dark Mode */}
                        <NotificationBell />
                        <div className="h-8 w-px bg-border-color"></div>
                        <div
                            onClick={() => navigate('/profile')}
                            className="flex items-center space-x-3 cursor-pointer hover:bg-bg-base/50 p-2 rounded-xl transition-all"
                        >
                            <div className="text-right">
                                <p className="text-sm font-medium text-text-base">{user?.fullName}</p>
                                <p className="text-xs text-text-muted">{user?.role}</p>
                            </div>
                            <div className="w-10 h-10 bg-primary-600/20 text-primary-400 rounded-full flex items-center justify-center font-bold border border-primary-500/20">
                                {user?.fullName?.split(' ').map(n => n[0]).join('')}
                            </div>
                        </div>
                    </div>
                </header>

                {/* Page Area */}
                <main className="flex-1 overflow-y-auto p-8 bg-bg-base">
                    {children}
                </main>

                {/* Toast Notification */}
                {activeToast && (
                    <div className="absolute bottom-8 right-8 animate-in slide-in-from-right fade-in duration-300 z-50">
                        <div className="bg-bg-surface border-l-4 border-primary-500 p-4 rounded-lg shadow-2xl flex items-start space-x-3 min-w-[300px] border border-border-color">
                            <div className="bg-primary-500/10 p-2 rounded-lg">
                                <Info className="text-primary-500" size={20} />
                            </div>
                            <div className="flex-1">
                                <h4 className="text-sm font-semibold text-text-base">Yeni Bildirim</h4>
                                <p className="text-xs text-text-muted mt-1">{activeToast.message}</p>
                            </div>
                            <button onClick={() => setActiveToast(null)} className="text-text-muted hover:text-text-base transition-colors">
                                <X size={16} />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AppLayout;
