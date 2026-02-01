import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, Send, Info, User, Clock, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import useAuthStore from '../store/authStore';
import chatService from '../services/chatService';

const Messages = () => {
    const { user, token } = useAuthStore();
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [newMessage, setNewMessage] = useState('');
    const [sending, setSending] = useState(false);
    const [onlineStaff, setOnlineStaff] = useState([]);
    const scrollRef = useRef(null);

    useEffect(() => {
        // Fetch history
        const fetchHistory = async () => {
            // ... existing history fetch ...
            try {
                const response = await api.get('/Chat/history');
                setMessages(response.data);
            } catch (err) {
                console.error('Mesaj geçmişi yüklenemedi:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchHistory();

        // Start SignalR
        const startChat = async () => {
            await chatService.start(token);
            // Verify connection before fetching online
            setTimeout(async () => {
                try {
                    const online = await chatService.getOnlineIT();
                    setOnlineStaff(online);
                } catch (e) {
                    console.log("Could not fetch online users yet");
                }
            }, 1000);
        };
        startChat();

        const unsubscribeMsg = chatService.onMessage((msg) => {
            setMessages(prev => [...prev, msg]);
        });

        const unsubscribeStatus = chatService.onITStatusChange((status) => {
            if (status.type === 'connected') {
                setOnlineStaff(prev => {
                    if (prev.find(u => u.userId === status.user.userId)) return prev;
                    return [...prev, status.user];
                });
            } else if (status.type === 'disconnected') {
                setOnlineStaff(prev => prev.filter(u => u.userId !== status.userId));
            }
        });

        return () => {
            unsubscribeMsg();
            unsubscribeStatus();
        };
    }, [token]);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || sending) return;

        try {
            setSending(true);
            await chatService.sendMessage(newMessage);
            setNewMessage('');
        } catch (err) {
            console.error('Mesaj gönderilemedi:', err);
        } finally {
            setSending(false);
        }
    };

    if (loading) {
        return (
            <div className="h-full flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
            </div>
        );
    }

    return (
        <div className="h-[calc(100vh-140px)] flex gap-6 max-w-6xl mx-auto w-full">

            {/* Sidebar (Online Users) - Desktop Only for now */}
            <div className="hidden md:flex flex-col w-64 bg-slate-900/40 backdrop-blur-md border border-slate-800/60 rounded-[2rem] p-6 shadow-xl">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                    <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                    Çevrimiçi Destek
                </h3>
                <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-thin scrollbar-thumb-slate-700">
                    {onlineStaff.length > 0 ? (
                        onlineStaff.map(staff => (
                            <div key={staff.userId} className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-800/50 transition-colors cursor-default group">
                                <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center text-xs font-bold border border-blue-500/30">
                                    {staff.fullName.split(' ').map(n => n[0]).join('')}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-bold text-white truncate group-hover:text-blue-400 transition-colors">
                                        {staff.fullName}
                                    </p>
                                    <p className="text-[10px] text-emerald-500 font-medium">Çevrimiçi</p>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="text-center py-10 text-slate-600 text-xs">
                            <User size={24} className="mx-auto mb-2 opacity-50" />
                            <p>Çevrimiçi uzman yok</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Chat Container */}
            <div className="flex-1 flex flex-col gap-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-black text-white flex items-center gap-3">
                            <div className="p-2 bg-blue-500/20 rounded-xl text-blue-500">
                                <MessageCircle size={24} />
                            </div>
                            İç İletişim
                        </h1>
                        <p className="text-slate-400 text-sm mt-1">Ekip üyeleriyle gerçek zamanlı koordinasyon sağlayın.</p>
                    </div>
                </div>

                <div className="flex-1 bg-slate-900/40 backdrop-blur-md border border-slate-800/60 rounded-[2rem] flex flex-col overflow-hidden shadow-2xl relative">
                    {/* Messages Area */}
                    <div
                        ref={scrollRef}
                        className="flex-1 overflow-y-auto p-6 space-y-4 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent"
                    >
                        {messages.map((msg, idx) => {
                            const isMe = msg.senderId === user.id;
                            return (
                                <motion.div
                                    key={msg.id || idx}
                                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div className={`flex gap-3 max-w-[80%] ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                                        <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-[10px] font-black border ${isMe ? 'bg-blue-600/20 border-blue-500/30 text-blue-400' : 'bg-slate-800 border-slate-700 text-slate-400'
                                            }`}>
                                            {msg.senderFullName.split(' ').map(n => n[0]).join('')}
                                        </div>
                                        <div>
                                            {!isMe && (
                                                <div className="flex items-center gap-2 mb-1">
                                                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">
                                                        {msg.senderFullName}
                                                    </p>
                                                    {msg.senderRole === 'ITPersonnel' || msg.senderRole === 'Admin' ? (
                                                        <span className="text-[9px] bg-blue-500/10 text-blue-400 px-1.5 py-0.5 rounded border border-blue-500/20 font-bold">IT</span>
                                                    ) : null}
                                                </div>
                                            )}
                                            <div className={`px-4 py-2.5 rounded-2xl shadow-sm ${isMe
                                                ? 'bg-blue-600 text-white rounded-tr-none shadow-blue-500/10'
                                                : 'bg-slate-800 text-slate-200 rounded-tl-none border border-slate-700/50'
                                                }`}>
                                                <p className="text-sm leading-relaxed">{msg.content}</p>
                                            </div>
                                            <p className={`text-[9px] font-bold text-slate-600 mt-1 flex items-center gap-1 ${isMe ? 'justify-end' : 'justify-start'}`}>
                                                <Clock size={8} /> {new Date(msg.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </p>
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>

                    {/* Input Area */}
                    <div className="p-6 bg-slate-900/60 border-t border-slate-800/60 backdrop-blur-xl">
                        <form onSubmit={handleSend} className="relative flex items-center gap-3">
                            <input
                                type="text"
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                placeholder="Mesajınızı yazın..."
                                className="flex-1 bg-slate-900 border border-slate-700/50 rounded-2xl px-5 py-3.5 text-sm focus:outline-none focus:border-blue-500/50 transition-all placeholder:text-slate-600 shadow-inner"
                            />
                            <button
                                type="submit"
                                disabled={!newMessage.trim() || sending}
                                className={`p-3.5 rounded-2xl transition-all flex items-center justify-center shadow-lg ${newMessage.trim() && !sending
                                    ? 'bg-blue-600 text-white hover:bg-blue-500 shadow-blue-500/20 active:scale-95'
                                    : 'bg-slate-800 text-slate-600 cursor-not-allowed'
                                    }`}
                            >
                                {sending ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Messages;
