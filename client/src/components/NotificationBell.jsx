import React, { useState, useRef, useEffect } from 'react';
import { Bell, X, Clock } from 'lucide-react';
import useNotificationStore from '../store/notificationStore';
import useAuthStore from '../store/authStore';
import { HubConnectionBuilder, LogLevel } from '@microsoft/signalr';

const NotificationBell = () => {
    const [isOpen, setIsOpen] = useState(false);
    const { notifications, unreadCount, markAsRead, clearNotifications, addNotification } = useNotificationStore();
    const { token } = useAuthStore();
    const dropdownRef = useRef(null);

    useEffect(() => {
        if (!token) return;

        const connection = new HubConnectionBuilder()
            .withUrl("http://localhost:5050/notificationHub", {
                accessTokenFactory: () => token
            })
            .configureLogging(LogLevel.None)
            .withAutomaticReconnect()
            .build();

        connection.start()
            .then(() => console.log("Notification Hub Connected"))
            .catch(err => {
                if (err.name !== 'AbortError') {
                    console.error("Notification Hub Connection Error: ", err);
                }
            });

        connection.on("ReceiveNotification", (message) => {
            addNotification({
                id: Date.now(), // or GUID if backend sent it
                message: message,
                time: new Date()
            });
            // Optional: Play sound or show browser notification
        });

        return () => {
            connection.stop();
        };
    }, [token]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleOpen = () => {
        setIsOpen(!isOpen);
        if (!isOpen) markAsRead();
    };

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={handleOpen}
                className="relative text-gray-400 hover:text-white transition-colors p-2 rounded-full hover:bg-slate-800"
            >
                <Bell size={20} className={unreadCount > 0 ? 'animate-bounce-short' : ''} />
                {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-red-500 text-white text-[10px] flex items-center justify-center rounded-full border-2 border-[#1e293b] animate-pulse">
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
            </button>

            {isOpen && (
                <div className="absolute right-0 mt-3 w-80 bg-[#1e293b] border border-gray-800 rounded-xl shadow-2xl z-50 overflow-hidden transform origin-top-right transition-all">
                    <div className="p-4 border-b border-gray-800 flex justify-between items-center bg-slate-800/50">
                        <h3 className="font-semibold text-sm">Bildirimler</h3>
                        <button
                            onClick={clearNotifications}
                            className="text-xs text-gray-400 hover:text-white transition-colors"
                        >
                            Temizle
                        </button>
                    </div>

                    <div className="max-h-[400px] overflow-y-auto">
                        {notifications.length === 0 ? (
                            <div className="p-8 text-center text-gray-500">
                                <Bell size={32} className="mx-auto mb-2 opacity-20" />
                                <p className="text-xs">Henüz bildirim yok</p>
                            </div>
                        ) : (
                            notifications.map((notif) => (
                                <div
                                    key={notif.id}
                                    className="p-4 border-b border-gray-800/50 hover:bg-slate-800/50 transition-colors cursor-default"
                                >
                                    <p className="text-sm text-gray-200 mb-1">{notif.message}</p>
                                    <div className="flex items-center text-[10px] text-gray-500">
                                        <Clock size={10} className="mr-1" />
                                        {new Date(notif.time).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {notifications.length > 0 && (
                        <div className="p-3 text-center border-t border-gray-800 bg-slate-800/30">
                            <button className="text-xs text-primary-400 hover:text-primary-300 font-medium">
                                Tümünü Gör
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default NotificationBell;
