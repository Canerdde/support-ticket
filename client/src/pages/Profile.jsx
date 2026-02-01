import { useState, useEffect } from 'react';
import useAuthStore from '../store/authStore';
import api from '../services/api';
import { User, Mail, Shield, Moon, Sun, Bell, Layout, Camera } from 'lucide-react';

const Profile = () => {
    const { user, theme, setTheme, updateUser } = useAuthStore();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await api.post('/users/upload-photo', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            // Update user in store (needs updateUser action in store)
            if (response.data.path) {
                updateUser({ profilePicturePath: response.data.path });
            }
        } catch (error) {
            console.error('File upload failed', error);
        }
    };

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await api.get('/users/stats');
                setStats(response.data);
            } catch (error) {
                console.error('Stats loading failed', error);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (!user) return null;
    const isIT = user.role === 'Admin' || user.role === 'ITPersonnel';

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <h1 className="text-3xl font-bold text-white mb-6">Profilim</h1>

            {/* Profile Card */}
            <div className="bg-bg-surface border border-border-color rounded-3xl p-8 backdrop-blur-sm relative overflow-hidden">
                <div className={`absolute top-0 left-0 w-full h-32 bg-gradient-to-r ${isIT ? 'from-purple-600 to-pink-600' : 'from-blue-600 to-cyan-600'} opacity-20`} />

                <div className="relative flex flex-col md:flex-row items-center md:items-end gap-6 pt-10">
                    <div className="relative group cursor-pointer">
                        <div className="w-32 h-32 rounded-full bg-slate-800 border-4 border-bg-surface flex items-center justify-center text-4xl font-bold text-white shadow-2xl shrink-0 overflow-hidden relative">
                            {user.profilePicturePath ? (
                                <img
                                    src={`${import.meta.env.VITE_API_URL}${user.profilePicturePath}`}
                                    alt="Profile"
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <span>{(user.firstName?.[0] || '')}{(user.lastName?.[0] || '')}</span>
                            )}

                            <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                                onClick={() => document.getElementById('fileInput').click()}>
                                <Camera size={24} className="text-white" />
                            </div>
                        </div>
                        <input
                            type="file"
                            id="fileInput"
                            className="hidden"
                            accept="image/*"
                            onChange={handleFileUpload}
                        />
                    </div>
                    <div className="flex-1 text-center md:text-left mb-2">
                        <h2 className="text-3xl font-bold text-text-base">{user.firstName} {user.lastName}</h2>
                        <p className="text-text-muted flex items-center justify-center md:justify-start gap-2 mt-1">
                            <Mail size={16} /> {user.email}
                        </p>
                    </div>
                    <div className="mb-4">
                        <span className={`px-4 py-1.5 rounded-full border text-sm font-bold flex items-center gap-2 ${isIT
                            ? 'bg-purple-500/20 text-purple-400 border-purple-500/30'
                            : 'bg-blue-500/20 text-blue-400 border-blue-500/30'
                            }`}>
                            <Shield size={16} />
                            {user.role === 'ITPersonnel' ? 'IT Destek Uzmanı' : user.role === 'Admin' ? 'Sistem Yöneticisi' : 'Kullanıcı'}
                        </span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Statistics */}
                <div className="bg-bg-surface border border-border-color rounded-2xl p-6 backdrop-blur-sm">
                    <h3 className="text-lg font-bold text-text-base mb-4 flex items-center gap-2">
                        <Layout size={20} className={isIT ? "text-purple-500" : "text-blue-500"} />
                        {isIT ? 'Performans Özeti' : 'Talep Geçmişim'}
                    </h3>

                    {loading ? (
                        <div className="animate-pulse space-y-4">
                            <div className="h-20 bg-slate-800 rounded-xl"></div>
                            <div className="h-20 bg-slate-800 rounded-xl"></div>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 gap-4">
                            {isIT ? (
                                <>
                                    <div className="bg-bg-base/50 p-4 rounded-xl border border-border-color text-center hover:border-purple-500/50 transition-colors">
                                        <p className="text-3xl font-bold text-white mb-1">{stats?.assignedTickets || 0}</p>
                                        <p className="text-[10px] text-text-muted uppercase tracking-wider">Üzerimdeki İşler</p>
                                    </div>
                                    <div className="bg-bg-base/50 p-4 rounded-xl border border-border-color text-center hover:border-emerald-500/50 transition-colors">
                                        <p className="text-3xl font-bold text-emerald-500 mb-1">{stats?.resolvedTickets || 0}</p>
                                        <p className="text-[10px] text-text-muted uppercase tracking-wider">Çözülen</p>
                                    </div>
                                    <div className="bg-bg-base/50 p-4 rounded-xl border border-border-color text-center hover:border-blue-500/50 transition-colors col-span-2">
                                        <p className="text-3xl font-bold text-blue-500 mb-1">{stats?.avgResolutionTimeHours || 0}s</p>
                                        <p className="text-[10px] text-text-muted uppercase tracking-wider">Ort. Çözüm Süresi</p>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="bg-bg-base/50 p-4 rounded-xl border border-border-color text-center">
                                        <p className="text-3xl font-bold text-white mb-1">{stats?.totalTickets || 0}</p>
                                        <p className="text-[10px] text-text-muted uppercase tracking-wider">Toplam Bildirim</p>
                                    </div>
                                    <div className="bg-bg-base/50 p-4 rounded-xl border border-border-color text-center">
                                        <p className="text-3xl font-bold text-amber-500 mb-1">{stats?.openTickets || 0}</p>
                                        <p className="text-[10px] text-text-muted uppercase tracking-wider">Devam Eden</p>
                                    </div>
                                    <div className="bg-bg-base/50 p-4 rounded-xl border border-border-color text-center col-span-2">
                                        <p className="text-3xl font-bold text-emerald-500 mb-1">{stats?.closedTickets || 0}</p>
                                        <p className="text-[10px] text-text-muted uppercase tracking-wider">Çözülen Sorunlar</p>
                                    </div>
                                </>
                            )}
                        </div>
                    )}
                </div>

                {/* Settings */}
                <div className="bg-bg-surface border border-border-color rounded-2xl p-6 backdrop-blur-sm">
                    <h3 className="text-lg font-bold text-text-base mb-4 flex items-center gap-2">
                        <User size={20} className={isIT ? "text-purple-500" : "text-blue-500"} />
                        Ayarlar
                    </h3>
                    <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 bg-bg-base/50 rounded-xl border border-border-color group hover:border-border-color/80 transition-all">
                            <div className="flex items-center gap-3">
                                {theme === 'dark' ? <Moon className="text-blue-400" size={20} /> : <Sun className="text-amber-500" size={20} />}
                                <div>
                                    <p className="text-sm font-bold text-text-base">Görünüm Modu</p>
                                    <p className="text-xs text-text-muted">{theme === 'dark' ? 'Karanlık Mod' : 'Aydınlık Mod'}</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                                className="px-4 py-2 bg-bg-surface hover:bg-bg-base border border-border-color rounded-lg text-sm font-bold text-text-base transition-colors"
                            >
                                Değiştir
                            </button>
                        </div>

                        <div className="flex items-center justify-between p-4 bg-bg-base/50 rounded-xl border border-border-color opacity-50 cursor-not-allowed">
                            <div className="flex items-center gap-3">
                                <Bell className="text-text-muted" size={20} />
                                <div>
                                    <p className="text-sm font-bold text-text-base">Bildirimler</p>
                                    <p className="text-xs text-text-muted">E-posta bildirim ayarları</p>
                                </div>
                            </div>
                            <div className="w-10 h-6 bg-slate-700 rounded-full relative">
                                <div className="absolute top-1 left-1 w-4 h-4 bg-slate-500 rounded-full" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
