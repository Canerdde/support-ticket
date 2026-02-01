import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import {
    FileText, Download, Printer, ChevronLeft,
    Calendar, Users, CheckCircle2, AlertTriangle,
    BarChart3, Activity, Clock
} from 'lucide-react';
import { motion } from 'framer-motion';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
    PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';

const Reports = () => {
    const navigate = useNavigate();
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchReport = async () => {
            try {
                const response = await api.get('/Reports/system-summary');
                setReport(response.data);
            } catch (error) {
                console.error('Rapor alınamadı:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchReport();
    }, []);

    const handlePrint = () => {
        window.print();
    };

    if (loading) return <div className="p-8 text-white animate-pulse">Rapor hazırlanıyor...</div>;
    if (!report) return null;

    // Derived Data for Charts
    const staffData = report.staffPerformance.map(s => ({
        name: s.name,
        resolved: s.resolvedCount,
        time: s.avgResolutionTime
    }));

    // Mock Trend Data (since backend doesn't provide it yet)
    const trendData = [
        { name: 'Pzt', tickets: 4 },
        { name: 'Sal', tickets: 7 },
        { name: 'Çar', tickets: 5 },
        { name: 'Per', tickets: 11 },
        { name: 'Cum', tickets: 9 },
        { name: 'Cmt', tickets: 3 },
        { name: 'Paz', tickets: 2 },
    ];

    const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

    return (
        <div className="max-w-7xl mx-auto space-y-8 pb-20">
            {/* Header / Actions - Hide on print */}
            <div className="flex justify-between items-center print:hidden">
                <button
                    onClick={() => navigate('/dashboard')}
                    className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors group"
                >
                    <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform" /> Panoya Dön
                </button>
                <div className="flex gap-3">
                    <button
                        onClick={handlePrint}
                        className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white px-5 py-2.5 rounded-xl font-bold transition-all border border-slate-700"
                    >
                        <Printer size={18} /> Yazdır / PDF Kaydet
                    </button>
                </div>
            </div>

            {/* Report Paper */}
            <div className="bg-white text-slate-900 rounded-[2rem] shadow-2xl overflow-hidden print:shadow-none print:rounded-none">
                {/* PDF Header */}
                <div className="bg-slate-900 text-white p-12 flex justify-between items-start">
                    <div>
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 bg-blue-500 rounded-lg">
                                <Activity size={24} className="text-white" />
                            </div>
                            <h1 className="text-3xl font-black tracking-tighter">ITSM SISTEM ANALIZ RAPORU</h1>
                        </div>
                        <p className="text-slate-400 font-medium max-w-sm">
                            Sistem performansı, SLA uyumluluğu ve personel verimlilik özeti.
                        </p>
                    </div>
                    <div className="text-right">
                        <p className="text-xs font-bold uppercase tracking-widest text-blue-500 mb-1">Rapor Tarihi</p>
                        <p className="text-xl font-bold">{new Date().toLocaleDateString('tr-TR', { day: '2-digit', month: 'long', year: 'numeric' })}</p>
                        <p className="text-sm text-slate-500 mt-1">{new Date().toLocaleTimeString('tr-TR')}</p>
                    </div>
                </div>

                <div className="p-12 space-y-12">
                    {/* Key Metrics Grid */}
                    <div className="grid grid-cols-4 gap-8">
                        <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100">
                            <p className="text-xs font-bold text-blue-600 uppercase tracking-widest">Toplam İş Yükü</p>
                            <p className="text-4xl font-black mt-2 text-slate-900">{report.totalTickets}</p>
                            <p className="text-[10px] text-slate-400 mt-1">Oluşturulan Talep</p>
                        </div>
                        <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                            <p className="text-xs font-bold text-emerald-600 uppercase tracking-widest">Çözülen</p>
                            <p className="text-4xl font-black mt-2 text-slate-900">{report.resolvedTickets}</p>
                            <p className="text-[10px] text-slate-400 mt-1">Kapatılan Oturumlar</p>
                        </div>
                        <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100">
                            <p className="text-xs font-bold text-amber-600 uppercase tracking-widest">SLA Uyum</p>
                            <p className="text-4xl font-black mt-2 text-slate-900">%{report.slaComplianceRate}</p>
                            <p className="text-[10px] text-slate-400 mt-1">Hedef Başarısı</p>
                        </div>
                        <div className="p-4 bg-purple-50 rounded-2xl border border-purple-100">
                            <p className="text-xs font-bold text-purple-600 uppercase tracking-widest">Ort. Çözüm</p>
                            <p className="text-4xl font-black mt-2 text-slate-900">{report.averageResolutionTimeHours}s</p>
                            <p className="text-[10px] text-slate-400 mt-1">Saat Bazlı</p>
                        </div>
                    </div>

                    {/* CHARTS SECTION */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                        {/* Area Chart: Weekly Trend */}
                        <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100 shadow-sm print:break-inside-avoid">
                            <h3 className="text-sm font-black text-slate-900 mb-6 flex items-center gap-2 uppercase tracking-widest">
                                <Activity size={18} className="text-blue-500" /> Haftalık Talep Hacmi
                            </h3>
                            <div className="h-[300px] w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={trendData}>
                                        <defs>
                                            <linearGradient id="colorTickets" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                                                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                                        <Tooltip
                                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                            cursor={{ stroke: '#3b82f6', strokeWidth: 2 }}
                                        />
                                        <Area type="monotone" dataKey="tickets" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorTickets)" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Bar Chart: Staff Performance */}
                        <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100 shadow-sm print:break-inside-avoid">
                            <h3 className="text-sm font-black text-slate-900 mb-6 flex items-center gap-2 uppercase tracking-widest">
                                <Users size={18} className="text-emerald-500" /> Personel Performansı
                            </h3>
                            <div style={{ width: '100%', height: 300 }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={staffData}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                                        <Tooltip
                                            cursor={{ fill: '#f1f5f9' }}
                                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                        />
                                        <Bar dataKey="resolved" fill="#10b981" radius={[6, 6, 0, 0]} barSize={40} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-12 pt-8">
                        {/* Recent High-Performance Resolutions */}
                        <section className="space-y-6">
                            <h3 className="text-sm font-black text-slate-900 flex items-center gap-2 uppercase tracking-widest">
                                <CheckCircle2 size={18} className="text-blue-500" /> Son Çözülen Önemli Talepler
                            </h3>
                            <div className="space-y-3">
                                {report.recentResolutions.map((res, i) => (
                                    <div key={i} className="flex justify-between items-center p-4 bg-slate-50 rounded-xl hover:bg-white border border-transparent hover:border-slate-200 transition-all shadow-sm">
                                        <div className="min-w-0 pr-4 flex items-center gap-4">
                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${res.metSLA ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                                                {res.metSLA ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-slate-800 truncate">{res.title}</p>
                                                <p className="text-xs text-slate-500 mt-0.5">Çözen: <span className="font-semibold text-slate-700">{res.resolvedBy}</span></p>
                                            </div>
                                        </div>
                                        <div className="shrink-0 text-right">
                                            <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${res.metSLA ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                                                {res.metSLA ? 'SLA OK' : 'SLA BREACH'}
                                            </span>
                                            <p className="text-[10px] text-slate-400 mt-1">{new Date(res.resolvedAt).toLocaleDateString()}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    </div>

                    {/* Bottom Disclaimer */}
                    <div className="pt-12 border-t border-slate-100 flex justify-between items-center text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                        <p>© {new Date().getFullYear()} ITSM Destek Merkezi - Otomatik Sistem Raporu</p>
                        <p>Sayfa 1 / 1</p>
                    </div>
                </div>
            </div>

            {/* Global Print Styles */}
            <style dangerouslySetInnerHTML={{
                __html: `
                @media print {
                    @page { margin: 0.5cm; size: landscape; }
                    body { 
                        visibility: hidden; 
                        background: white !important;
                    }
                    /* Hide everything by default */
                    #root > div {
                        display: none;
                    }
                    /* But show the report and its parents? No, just absolute position the report */
                    .max-w-7xl.mx-auto.space-y-8.pb-20 {
                        visibility: visible;
                        display: block;
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: 100%;
                        margin: 0 !important;
                        padding: 0 !important;
                    }
                    /* Ensure all children of report are visible */
                    .max-w-7xl.mx-auto.space-y-8.pb-20 * {
                        visibility: visible;
                    }

                    /* Override Layout Hiding if necessary, but visibility:hidden on body usually works */
                    
                    /* Clean up Shadows and Rounded Corners for Paper feel */
                    .shadow-2xl, .shadow-xl, .shadow-lg, .shadow-md, .shadow-sm {
                        box-shadow: none !important;
                    }
                    .rounded-\[2rem\], .rounded-3xl, .rounded-2xl, .rounded-xl {
                        border-radius: 0 !important;
                    }

                    /* Force Background Colors */
                    * {
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }
                }
            `}} />
        </div>
    );
};

export default Reports;
