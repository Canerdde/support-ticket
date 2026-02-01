import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import useAuthStore from '../store/authStore';
import {
    Ticket, Clock, CheckCircle2, AlertCircle, TrendingUp,
    ArrowUpRight, Loader2, Zap, ShieldCheck, BarChart3, PieChart, FileText,
    Timer, Award, Briefcase, AlertTriangle // New Icons
} from 'lucide-react';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip,
    ResponsiveContainer, PieChart as RePieChart, Pie, Cell, Legend as ReLegend,
    BarChart, Bar
} from 'recharts';

const StatCard = ({ icon: Icon, label, value, bgColor, textColor, borderColor, subtitle, delay }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay }}
        className="bg-white dark:bg-slate-900/50 backdrop-blur-md border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-sm dark:shadow-none transition-colors duration-300"
    >
        <div className="flex items-start justify-between">
            <div className={`p-3 rounded-2xl ${bgColor} ${textColor} ${borderColor} border`}>
                <Icon size={22} />
            </div>
            {subtitle && (
                <span className="flex items-center text-[10px] uppercase font-bold tracking-wider text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800/50 px-2.5 py-1 rounded-full border border-slate-200 dark:border-slate-700">
                    {subtitle}
                </span>
            )}
        </div>
        <div className="mt-4">
            <h3 className="text-slate-500 dark:text-gray-400 text-xs font-bold uppercase tracking-widest">{label}</h3>
            <p className="text-3xl font-black mt-2 text-slate-800 dark:text-white">{value}</p>
        </div>
    </motion.div>
);

const Dashboard = () => {
    const navigate = useNavigate();
    const { user } = useAuthStore();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await api.get('/Dashboard/stats');
                setStats(response.data);
            } catch (error) {
                console.error('Stats error:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (loading) {
        return (
            <div className="h-[calc(100vh-200px)] flex items-center justify-center">
                <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
            </div>
        );
    }

    return (
        <div className="space-y-8 pb-10">
            <div className="flex justify-between items-end">
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                >
                    <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Analiz Paneli</h1>
                    <p className="text-slate-500 dark:text-slate-400 font-medium">Sistem performansı ve operasyonel verimlilik takibi.</p>
                </motion.div>
                <div className="flex gap-3">
                    <button
                        onClick={() => window.location.reload()}
                        className="bg-white dark:bg-slate-800 hover:bg-white dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-4 py-2 rounded-xl text-xs font-bold transition-all border border-slate-200 dark:border-slate-700 shadow-sm"
                    >
                        Yenile
                    </button>
                    {(user.role === 'Admin' || user.role === 'ITPersonnel') && (
                        <button
                            onClick={() => navigate('/reports')}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-lg shadow-blue-500/20 flex items-center gap-2"
                        >
                            <FileText size={16} /> Sistem Raporu
                        </button>
                    )}
                </div>
            </div>

            {/* Yan Yana Metrikler */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    icon={Timer}
                    label="MTTR (Ort. Çözüm)"
                    value={`${stats?.mttrValuesHours || 0}s`}
                    subtitle="Saat Bazlı"
                    bgColor="bg-blue-50 dark:bg-blue-500/10"
                    borderColor="border-blue-100 dark:border-blue-500/20"
                    textColor="text-blue-600 dark:text-blue-400"
                    delay={0.1}
                />
                <StatCard
                    icon={Award}
                    label="SLA Uyum Oranı"
                    value={`%${stats?.slaComplianceRate || 0}`}
                    subtitle="Başarı Hedefi"
                    bgColor="bg-emerald-50 dark:bg-emerald-500/10"
                    borderColor="border-emerald-100 dark:border-emerald-500/20"
                    textColor="text-emerald-600 dark:text-emerald-400"
                    delay={0.2}
                />
                <StatCard
                    icon={Briefcase}
                    label="Toplam İş Yükü"
                    value={stats?.totalTickets || 0}
                    subtitle="Aktif Talepler"
                    bgColor="bg-violet-50 dark:bg-violet-500/10"
                    borderColor="border-violet-100 dark:border-violet-500/20"
                    textColor="text-violet-600 dark:text-violet-400"
                    delay={0.3}
                />
                <StatCard
                    icon={AlertTriangle}
                    label="Kritik Sorunlar"
                    value={stats?.criticalTickets || 0}
                    subtitle="Acil Müdahale"
                    bgColor="bg-rose-50 dark:bg-rose-500/10"
                    borderColor="border-rose-100 dark:border-rose-500/20"
                    textColor="text-rose-600 dark:text-rose-400"
                    delay={0.4}
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Haftalık Grafik */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="lg:col-span-2 bg-white dark:bg-slate-900/50 backdrop-blur-md border border-slate-100 dark:border-slate-800 p-8 rounded-[2rem] shadow-xl dark:shadow-2xl transition-colors duration-300"
                >
                    <div className="flex items-center justify-between mb-10">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-blue-50 dark:bg-blue-500/20 rounded-xl text-blue-600 dark:text-blue-500">
                                <TrendingUp size={20} />
                            </div>
                            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Talep Yoğunluğu Trendi</h3>
                        </div>
                    </div>
                    <div style={{ width: '100%', height: 350 }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={stats?.weeklyVolume || []}>
                                <defs>
                                    <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" dark:stroke="#334155" vertical={false} opacity={0.5} />
                                <XAxis
                                    dataKey="day"
                                    stroke="#94a3b8"
                                    fontSize={12}
                                    tickLine={false}
                                    axisLine={false}
                                    dy={10}
                                />
                                <YAxis
                                    stroke="#94a3b8"
                                    fontSize={12}
                                    tickLine={false}
                                    axisLine={false}
                                    dx={-10}
                                />
                                <RechartsTooltip
                                    cursor={{ stroke: '#94a3b8', strokeWidth: 1 }}
                                    contentStyle={{
                                        backgroundColor: 'var(--bg-surface, #fff)',
                                        border: '1px solid var(--border-color, #e2e8f0)',
                                        borderRadius: '12px',
                                        fontSize: '12px',
                                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                                        color: 'var(--text-base, #0f172a)'
                                    }}
                                    itemStyle={{ color: 'var(--text-base, #0f172a)' }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="count"
                                    stroke="#3b82f6"
                                    strokeWidth={3}
                                    fillOpacity={1}
                                    fill="url(#colorCount)"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>

                {/* Durum Dağılımı (Pie) */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.6 }}
                    className="bg-white dark:bg-slate-900/50 backdrop-blur-md border border-slate-100 dark:border-slate-800 p-8 rounded-[2rem] shadow-xl dark:shadow-2xl transition-colors duration-300"
                >
                    <div className="flex items-center gap-3 mb-10">
                        <div className="p-2 bg-purple-50 dark:bg-purple-500/20 rounded-xl text-purple-600 dark:text-purple-500">
                            <PieChart size={20} />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white">Durum Dağılımı</h3>
                    </div>
                    <div style={{ width: '100%', height: 300, marginTop: '1rem' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <RePieChart>
                                <Pie
                                    data={stats?.statusDistribution || []}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={70}
                                    outerRadius={100}
                                    paddingAngle={8}
                                    dataKey="value"
                                >
                                    {(stats?.statusDistribution || []).map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                                    ))}
                                </Pie>
                                <RechartsTooltip
                                    contentStyle={{
                                        backgroundColor: 'var(--bg-surface, #fff)',
                                        border: '1px solid var(--border-color, #e2e8f0)',
                                        borderRadius: '12px',
                                        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                                    }}
                                    itemStyle={{ color: 'var(--text-base, #0f172a)' }}
                                />
                                <ReLegend verticalAlign="bottom" height={36} formatter={(value) => <span style={{ color: 'var(--text-base, #94a3b8)' }}>{value}</span>} />
                            </RePieChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>
            </div>

            {/* Öncelik Dağılımı (Bar) */}
            <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7 }}
                className="bg-white dark:bg-slate-900/50 backdrop-blur-md border border-slate-100 dark:border-slate-800 p-8 rounded-[2rem] shadow-xl dark:shadow-2xl transition-colors duration-300"
            >
                <div className="flex items-center gap-3 mb-10">
                    <div className="p-2 bg-amber-50 dark:bg-amber-500/20 rounded-xl text-amber-600 dark:text-amber-500">
                        <BarChart3 size={20} />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">Öncelik Dağılımı</h3>
                </div>
                <div style={{ width: '100%', height: 300 }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={stats?.priorityDistribution || []} barSize={40}>
                            <defs>
                                <linearGradient id="priorityGradient" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.8} />
                                    <stop offset="100%" stopColor="#d97706" stopOpacity={0.4} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" dark:stroke="#334155" opacity={0.5} />
                            <XAxis
                                dataKey="name"
                                stroke="#94a3b8"
                                fontSize={12}
                                axisLine={false}
                                tickLine={false}
                                dy={10}
                                tick={{ fill: '#64748b', fontWeight: 600 }}
                            />
                            <YAxis hide />
                            <RechartsTooltip
                                cursor={{ fill: '#334155', opacity: 0.1 }}
                                contentStyle={{
                                    backgroundColor: 'var(--bg-surface, #fff)',
                                    border: '1px solid var(--border-color, #e2e8f0)',
                                    borderRadius: '12px',
                                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                                    color: 'var(--text-base, #0f172a)'
                                }}
                                itemStyle={{ color: 'var(--text-base, #0f172a)' }}
                            />
                            <Bar dataKey="value" radius={[12, 12, 4, 4]}>
                                {(stats?.priorityDistribution || []).map((entry, index) => (
                                    <Cell
                                        key={`cell-${index}`}
                                        fill={entry.color || '#3b82f6'}
                                        strokeWidth={0}
                                    />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </motion.div>

            {/* Operasyonel Akış (Timeline Design) */}
            <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.8 }}
                className="lg:col-span-2 bg-white/80 dark:bg-[#1e293b]/50 backdrop-blur-md border border-slate-200 dark:border-gray-800 p-8 rounded-[2rem] shadow-xl dark:shadow-2xl relative overflow-hidden transition-colors duration-300"
            >
                {/* Decorative Elements */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none" />

                <div className="flex items-center gap-3 mb-8">
                    <div className="p-2 bg-blue-50 dark:bg-blue-500/20 rounded-xl text-blue-600 dark:text-blue-500">
                        <TrendingUp size={20} />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">Operasyonel Akış</h3>
                </div>

                <div className="relative pl-4 space-y-0">
                    {/* Vertical Timeline Line */}
                    <div className="absolute left-[27px] top-4 bottom-4 w-[2px] bg-slate-200 dark:bg-slate-800/50 rounded-full" />

                    {stats?.recentActivities.map((activity, i) => (
                        <div key={i} className="relative pl-12 py-4 group hover:bg-white dark:hover:bg-slate-800/20 rounded-2xl transition-all duration-300">
                            {/* Timeline Node */}
                            <div className="absolute left-[18px] top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-white dark:bg-[#0f172a] border-2 border-slate-300 dark:border-slate-700 group-hover:border-blue-500 group-hover:scale-110 transition-all z-10 flex items-center justify-center">
                                <div className="w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-white/80 group-hover:bg-blue-400 transition-colors" />
                            </div>

                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shadow-sm
                                            ${i % 3 === 0 ? 'bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-500/20' :
                                            i % 3 === 1 ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-500/20' :
                                                'bg-purple-50 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-100 dark:border-purple-500/20'
                                        }`}
                                    >
                                        {activity.fullName.split(' ').map(n => n[0]).join('')}
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-slate-700 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                            {activity.fullName}
                                        </p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                                            {activity.detail}
                                        </p>
                                    </div>
                                </div>

                                <div className="text-right pl-4">
                                    <div className="flex items-center justify-end gap-1.5 text-xs font-bold text-slate-400 dark:text-slate-300 group-hover:text-blue-500 dark:group-hover:text-blue-300 transition-colors">
                                        <Clock size={12} />
                                        {new Date(activity.time).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}
                                    </div>
                                    <p className="text-[10px] text-slate-400 dark:text-slate-600 font-medium mt-0.5">
                                        {new Date(activity.time).toLocaleDateString('tr-TR')}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </motion.div>
        </div>
    );
};

export default Dashboard;
