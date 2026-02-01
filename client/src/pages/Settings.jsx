import { useState } from 'react';
import useAuthStore from '../store/authStore';
import api from '../services/api';
import {
    User, Lock, Settings as SettingsIcon, Save,
    Bell, Shield, Palette, Smartphone, Mail,
    CheckCircle2, CreditCard, Monitor, Server, Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Settings = () => {
    const { user } = useAuthStore();
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState(null);
    const [activeTab, setActiveTab] = useState('profile');

    const [form, setForm] = useState({
        firstName: user.fullName.split(' ')[0],
        lastName: user.fullName.split(' ').slice(1).join(' '),
        email: user.email || '',
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
        phone: '',
        notifications: {
            email: true,
            push: true,
            monthlyReport: false
        },
        theme: 'dark'
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setSuccess(false);

        if (form.newPassword && form.newPassword !== form.confirmPassword) {
            setError('Yeni şifreler eşleşmiyor.');
            setLoading(false);
            return;
        }

        try {
            await api.put('/users/profile', {
                firstName: form.firstName,
                lastName: form.lastName,
                currentPassword: form.currentPassword,
                newPassword: form.newPassword,
                // Add other fields as backend supports them
            });
            setSuccess(true);
            // Clear password fields on success
            setForm(prev => ({ ...prev, currentPassword: '', newPassword: '', confirmPassword: '' }));
            setTimeout(() => setSuccess(false), 3000);
        } catch (err) {
            setError(err.response?.data?.message || 'Profil güncellenirken bir hata oluştu.');
        } finally {
            setLoading(false);
        }
    };

    const tabs = [
        { id: 'profile', label: 'Profil Bilgileri', icon: User },
        { id: 'notifications', label: 'Bildirim Tercihleri', icon: Bell },
        { id: 'security', label: 'Güvenlik & Gizlilik', icon: Shield },
        // Appearance tab removed to enforce Dark Mode only
    ];

    if (user?.role === 'Admin') {
        tabs.push({ id: 'admin', label: 'Yönetici Paneli', icon: Server });
    }

    return (
        <div className="max-w-6xl mx-auto pb-10">
            {/* Header */}
            <div className="flex items-end justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Ayarlar</h1>
                    <p className="text-slate-500 dark:text-slate-400 font-medium">Hesap tercihlerinizi ve kişisel bilgilerinizi yönetin.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                {/* Sidebar Navigation */}
                <div className="lg:col-span-1 space-y-2">
                    {tabs.map((tab) => {
                        const Icon = tab.icon;
                        const isActive = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-bold transition-all
                                    ${isActive
                                        ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/25'
                                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/50'
                                    }`}
                            >
                                <Icon size={18} />
                                {tab.label}
                            </button>
                        );
                    })}

                    <div className="pt-6 mt-6 border-t border-slate-200 dark:border-slate-800">
                        <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-500 flex items-center justify-center font-bold">
                                    {user.fullName.substring(0, 2).toUpperCase()}
                                </div>
                                <div className="overflow-hidden">
                                    <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{user.fullName}</p>
                                    <p className="text-xs text-slate-500 truncate">{user.role}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Content Area */}
                <div className="lg:col-span-3">
                    <motion.div
                        key={activeTab}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2 }}
                        className="bg-white/80 dark:bg-[#1e293b]/50 backdrop-blur-md border border-slate-200 dark:border-gray-800 p-8 rounded-[2rem] shadow-xl dark:shadow-2xl relative"
                    >
                        {/* Decorative Background */}
                        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />

                        <form onSubmit={handleSubmit} className="relative z-10 space-y-8">

                            {/* PROFILE TAB */}
                            {activeTab === 'profile' && (
                                <div className="space-y-8">
                                    <div>
                                        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                                            <User size={20} className="text-blue-600 dark:text-blue-500" /> Kişisel Bilgiler
                                        </h2>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider ml-1">Ad</label>
                                                <div className="relative">
                                                    <input
                                                        type="text"
                                                        className="w-full bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white px-4 pl-10 py-3 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all placeholder:text-slate-400 dark:placeholder:text-slate-600 font-medium"
                                                        value={form.firstName}
                                                        onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                                                    />
                                                    <User size={16} className="absolute left-3.5 top-3.5 text-slate-400 dark:text-slate-500" />
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider ml-1">Soyad</label>
                                                <div className="relative">
                                                    <input
                                                        type="text"
                                                        className="w-full bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white px-4 pl-10 py-3 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all placeholder:text-slate-400 dark:placeholder:text-slate-600 font-medium"
                                                        value={form.lastName}
                                                        onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                                                    />
                                                    <User size={16} className="absolute left-3.5 top-3.5 text-slate-400 dark:text-slate-500" />
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider ml-1">Email Adresi</label>
                                                <div className="relative">
                                                    <input
                                                        type="email"
                                                        disabled
                                                        className="w-full bg-slate-100 dark:bg-slate-900/30 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 px-4 pl-10 py-3 rounded-xl cursor-not-allowed font-medium"
                                                        value={form.email || 'user@example.com'} // Fallback
                                                    />
                                                    <Mail size={16} className="absolute left-3.5 top-3.5 text-slate-400 dark:text-slate-600" />
                                                </div>
                                                <p className="text-[10px] text-slate-400 dark:text-slate-500 ml-1">Email adresi yönetici onayıyla değiştirilebilir.</p>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider ml-1">Telefon</label>
                                                <div className="relative">
                                                    <input
                                                        type="tel"
                                                        className="w-full bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white px-4 pl-10 py-3 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all placeholder:text-slate-400 dark:placeholder:text-slate-600 font-medium"
                                                        placeholder="+90 (___) __ "
                                                        value={form.phone}
                                                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                                                    />
                                                    <Smartphone size={16} className="absolute left-3.5 top-3.5 text-slate-400 dark:text-slate-500" />
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="pt-8 border-t border-slate-200 dark:border-slate-800">
                                        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                                            <Lock size={20} className="text-blue-600 dark:text-blue-500" /> Şifre Güncelleme
                                        </h2>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="space-y-2 md:col-span-2">
                                                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider ml-1">Mevcut Şifre</label>
                                                <div className="relative">
                                                    <input
                                                        type="password"
                                                        autoComplete="new-password"
                                                        className="w-full bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white px-4 pl-10 py-3 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all placeholder:text-slate-400 dark:placeholder:text-slate-600 font-medium"
                                                        placeholder="Sadece şifrenizi değiştirecekseniz girin"
                                                        value={form.currentPassword}
                                                        onChange={(e) => setForm({ ...form, currentPassword: e.target.value })}
                                                    />
                                                    <Lock size={16} className="absolute left-3.5 top-3.5 text-slate-400 dark:text-slate-500" />
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider ml-1">Yeni Şifre</label>
                                                <div className="relative">
                                                    <input
                                                        type="password"
                                                        className="w-full bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white px-4 pl-10 py-3 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all placeholder:text-slate-400 dark:placeholder:text-slate-600 font-medium"
                                                        value={form.newPassword}
                                                        onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
                                                    />
                                                    <Shield size={16} className="absolute left-3.5 top-3.5 text-slate-400 dark:text-slate-500" />
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider ml-1">Yeni Şifre (Tekrar)</label>
                                                <div className="relative">
                                                    <input
                                                        type="password"
                                                        className="w-full bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white px-4 pl-10 py-3 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all placeholder:text-slate-400 dark:placeholder:text-slate-600 font-medium"
                                                        value={form.confirmPassword}
                                                        onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                                                    />
                                                    <Shield size={16} className="absolute left-3.5 top-3.5 text-slate-400 dark:text-slate-500" />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* NOTIFICATIONS TAB */}
                            {activeTab === 'notifications' && (
                                <div className="space-y-6">
                                    <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                                        <Bell size={20} className="text-blue-600 dark:text-blue-500" /> Bildirim Tercihleri
                                    </h2>

                                    <div className="space-y-4">
                                        {[
                                            { id: 'email', label: 'E-posta Bildirimleri', desc: 'Önemli güncellemeler ve aktivite özetleri.' },
                                            { id: 'push', label: 'Anlık Bildirimler', desc: 'Tarayıcı üzerinden anlık uyarılar.' },
                                            { id: 'reports', label: 'Haftalık Raporlar', desc: 'Her Pazartesi performans raporu gönder.' },
                                        ].map((item) => (
                                            <div key={item.id} className="flex items-start justify-between p-4 bg-slate-50 dark:bg-slate-800/30 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-all cursor-pointer"
                                                onClick={() => setForm(prev => ({ ...prev, notifications: { ...prev.notifications, [item.id]: !prev.notifications[item.id] } }))}>
                                                <div className="flex gap-3">
                                                    <div className={`mt-1 p-1.5 rounded-lg ${form.notifications[item.id] ? 'bg-blue-600 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400'}`}>
                                                        <CheckCircle2 size={16} className={form.notifications[item.id] ? 'opacity-100' : 'opacity-0'} />
                                                    </div>
                                                    <div>
                                                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">{item.label}</h3>
                                                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{item.desc}</p>
                                                    </div>
                                                </div>
                                                <div className={`w-11 h-6 rounded-full transition-colors relative ${form.notifications[item.id] ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'}`}>
                                                    <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${form.notifications[item.id] ? 'left-6' : 'left-1'}`} />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="p-4 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 rounded-xl text-amber-600 dark:text-amber-500 text-xs font-medium flex items-center gap-2">
                                        <SettingsIcon size={14} />
                                        Bazı kritik sistem bildirimleri kapatılamaz.
                                    </div>
                                </div>
                            )}

                            {/* SECURITY TAB */}
                            {activeTab === 'security' && (
                                <div className="space-y-6">
                                    <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                                        <Shield size={20} className="text-blue-600 dark:text-blue-500" /> Güvenlik Kayıtları
                                    </h2>

                                    <div className="space-y-4">
                                        <div className="p-4 bg-slate-50 dark:bg-slate-800/30 rounded-xl border border-slate-200 dark:border-slate-800">
                                            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Aktif Oturumlar</h3>
                                            <div className="space-y-3">
                                                <div className="flex items-center justify-between p-3 bg-white dark:bg-slate-900/50 rounded-lg border border-slate-100 dark:border-transparent">
                                                    <div className="flex items-center gap-3">
                                                        <Monitor size={18} className="text-slate-400 dark:text-slate-400" />
                                                        <div>
                                                            <p className="text-sm font-semibold text-slate-900 dark:text-white">Windows 11 · Chrome</p>
                                                            <p className="text-xs text-green-500">Şu anda aktif</p>
                                                        </div>
                                                    </div>
                                                    <span className="text-xs text-slate-500">İstanbul, TR</span>
                                                </div>
                                                <div className="flex items-center justify-between p-3 bg-white dark:bg-slate-900/50 rounded-lg opacity-50 border border-slate-100 dark:border-transparent">
                                                    <div className="flex items-center gap-3">
                                                        <Smartphone size={18} className="text-slate-400 dark:text-slate-400" />
                                                        <div>
                                                            <p className="text-sm font-semibold text-slate-900 dark:text-white">iPhone 13 · Safari</p>
                                                            <p className="text-xs text-slate-500 dark:text-slate-400">2 saat önce</p>
                                                        </div>
                                                    </div>
                                                    <span className="text-xs text-slate-500">İstanbul, TR</span>
                                                </div>
                                            </div>
                                        </div>

                                        <button type="button" className="text-red-500 dark:text-red-400 text-sm font-bold hover:text-red-600 dark:hover:text-red-300 transition-colors flex items-center gap-2">
                                            <Shield size={14} /> Tüm Diğer Oturumları Kapat
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* APPEARANCE TAB REMOVED */}{/* ADMIN TAB */}

                            {/* ADMIN TAB */}
                            {activeTab === 'admin' && user?.role === 'Admin' && (
                                <div className="space-y-6">
                                    <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                                        <Server size={20} className="text-blue-600 dark:text-blue-500" /> Sistem Yönetimi
                                    </h2>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="p-4 bg-slate-50 dark:bg-slate-800/30 rounded-xl border border-slate-200 dark:border-slate-800">
                                            <div className="flex items-center gap-3 mb-2">
                                                <div className="w-8 h-8 rounded-lg bg-green-500/20 text-green-500 flex items-center justify-center">
                                                    <CheckCircle2 size={18} />
                                                </div>
                                                <h3 className="font-bold text-slate-900 dark:text-white">Sistem Durumu</h3>
                                            </div>
                                            <p className="text-xs text-slate-500 mb-4">API ve Veritabanı bağlantıları aktif.</p>
                                            <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400 bg-slate-200 dark:bg-slate-900 px-2 py-1 rounded">
                                                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                                                ONLINE
                                            </div>
                                        </div>

                                        <div className="p-4 bg-slate-50 dark:bg-slate-800/30 rounded-xl border border-slate-200 dark:border-slate-800">
                                            <div className="flex items-center gap-3 mb-2">
                                                <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-500 flex items-center justify-center">
                                                    <Trash2 size={18} />
                                                </div>
                                                <h3 className="font-bold text-slate-900 dark:text-white">Önbellek Temizliği</h3>
                                            </div>
                                            <p className="text-xs text-slate-500 mb-4">Tarayıcı önbelleğini ve geçici verileri temizle.</p>
                                            <button
                                                type="button"
                                                onClick={() => window.location.reload()}
                                                className="text-xs font-bold bg-white dark:bg-slate-700 hover:bg-slate-50 dark:hover:bg-slate-600 border border-slate-200 dark:border-slate-600 px-3 py-1.5 rounded-lg transition-colors"
                                            >
                                                Yenile & Temizle
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Actions */}
                            <div className="pt-8 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                                {success && (
                                    <motion.div
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 text-sm font-bold bg-emerald-100 dark:bg-emerald-500/10 px-4 py-2 rounded-lg"
                                    >
                                        <CheckCircle2 size={16} /> Değişiklikler kaydedildi!
                                    </motion.div>
                                )}
                                {error && (
                                    <div className="text-red-600 dark:text-red-400 text-sm font-bold bg-red-100 dark:bg-red-500/10 px-4 py-2 rounded-lg">
                                        {error}
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="ml-auto bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-blue-500/20 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {loading ? (
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    ) : (
                                        <>
                                            <Save size={18} />
                                            Kaydet
                                        </>
                                    )}
                                </button>
                            </div>

                        </form>
                    </motion.div>
                </div>
            </div>
        </div>
    );
};

export default Settings;
