import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import api from '../services/api';
import { Ticket, Plus, Search, Filter, Clock, AlertCircle, X, LayoutGrid, List as ListIcon, Sparkles, ExternalLink, FileSpreadsheet } from 'lucide-react';
import SLAIndicator from '../components/SLAIndicator';
import KanbanView from '../components/KanbanView';

const Tickets = () => {
    const navigate = useNavigate();
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filter, setFilter] = useState('All');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newTicket, setNewTicket] = useState({ title: '', description: '', priority: 1 });
    const [creating, setCreating] = useState(false);
    const [viewMode, setViewMode] = useState('list'); // 'list' | 'kanban'
    const [suggestions, setSuggestions] = useState([]);
    const [debouncedTerm, setDebouncedTerm] = useState('');

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedTerm(newTicket.title + ' ' + newTicket.description);
        }, 1000);
        return () => clearTimeout(timer);
    }, [newTicket.title, newTicket.description]);

    useEffect(() => {
        if (debouncedTerm.length > 5 && isModalOpen) {
            fetchSuggestions();
        } else {
            setSuggestions([]);
        }
    }, [debouncedTerm, isModalOpen]);

    const fetchSuggestions = async () => {
        try {
            const response = await api.post('/Ai/suggestions', { text: debouncedTerm });
            setSuggestions(response.data);
        } catch (error) {
            console.error('AI suggestions failed', error);
        }
    };

    const handleExport = async () => {
        try {
            const params = {};
            if (activeTab === 'resolved') {
                params.status = 'Closed';
                params.assignedTo = user.id;
            }
            // Add other conditions if we enable export for other tabs later

            const response = await api.get('/tickets/export', {
                params,
                responseType: 'blob'
            });

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `CozulenTalepler_${new Date().toISOString().split('T')[0]}.xlsx`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error('Export failed:', error);
            alert('Dışa aktarma hatası!');
        }
    };

    useEffect(() => {
        fetchTickets();
    }, [filter]);

    const { user } = useAuthStore.getState();
    const canManageTickets = user?.role === 'Admin' || user?.role === 'ITPersonnel';
    const [activeTab, setActiveTab] = useState(canManageTickets ? 'pool' : 'mine'); // 'pool' | 'mine' | 'all'

    useEffect(() => {
        fetchTickets();
    }, [filter, activeTab]);

    const fetchTickets = async () => {
        try {
            setLoading(true);
            const params = {};
            if (filter !== 'All') params.status = filter;

            if (canManageTickets) {
                if (activeTab === 'pool') params.assignedTo = '00000000-0000-0000-0000-000000000000'; // Empty Guid
                else if (activeTab === 'mine') params.assignedTo = user.id;
                else if (activeTab === 'resolved') {
                    params.assignedTo = user.id;
                    params.status = 'Closed';
                }
                // 'all' sends no assignedTo param, returning all (filtered by status)
            }

            const response = await api.get('/tickets', { params });
            setTickets(response.data);
        } catch (error) {
            console.error('Ticketları getirme hatası:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateTicket = async (e) => {
        e.preventDefault();
        setCreating(true);
        try {
            await api.post('/tickets', {
                ...newTicket,
                priority: parseInt(newTicket.priority)
            });
            setIsModalOpen(false);
            setNewTicket({ title: '', description: '', priority: 1 });
            fetchTickets();
        } catch (error) {
            alert('Talebiniz oluşturulurken bir hata oluştu.');
        } finally {
            setCreating(false);
        }
    };

    const handleAssignToMe = async (ticketId) => {
        try {
            await api.post(`/tickets/${ticketId}/assign`, { userId: user.id });
            // Update UI optimistically or refetch
            setTickets(prev => prev.filter(t => t.id !== ticketId)); // Remove from Pool view
            // alert('Talep üzerinize alındı.');
        } catch (error) {
            console.error('Atama hatası:', error);
            alert('Talep atanırken hata oluştu.');
        }
    };

    const handleStatusChange = async (ticketId, newStatus) => {
        // Optimistic update
        setTickets(prev => prev.map(t =>
            t.id === ticketId ? { ...t, status: newStatus } : t
        ));

        try {
            await api.put(`/tickets/${ticketId}/status`, { status: newStatus });
            // Optionally refetch to strict sync
        } catch (error) {
            console.error('Status update failed:', error);
            alert('Durum güncellenemedi.');
            fetchTickets(); // Revert
        }
    };

    const statusColors = {
        0: 'bg-blue-500/10 text-blue-500 border-blue-500/20', // None/Unknown
        1: 'bg-blue-500/10 text-blue-500 border-blue-500/20', // Open
        2: 'bg-amber-500/10 text-amber-500 border-amber-500/20', // InProgress
        3: 'bg-purple-500/10 text-purple-500 border-purple-500/20', // Waiting
        4: 'bg-slate-500/10 text-slate-400 border-slate-500/20', // Closed
    };

    const statusLabels = {
        1: 'Açık',
        2: 'İşlemde',
        3: 'Beklemede',
        4: 'Kapalı'
    };

    const priorityColors = {
        1: 'text-slate-400', // Low
        2: 'text-blue-400',  // Medium
        3: 'text-amber-500', // High
        4: 'text-red-500',   // Critical
    };

    const filteredTickets = tickets.filter(t => {
        // Exclude closed tickets from 'mine' tab (Active Work only)
        if (canManageTickets && activeTab === 'mine' && t.status === 4) return false;

        return t.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            t.ticketNumber.toLowerCase().includes(searchTerm.toLowerCase());
    });

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Ticket className="text-blue-600 dark:text-blue-500" />
                        {canManageTickets ? 'Destek Talepleri Yönetimi' : 'Destek Taleplerim'}
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
                        {canManageTickets ? 'Atanmış ve bekleyen talepleri buradan yönetebilirsiniz.' : 'Tüm yardım taleplerinizi buradan takip edebilirsiniz'}
                    </p>
                </div>
                <div className="flex gap-2">
                    {canManageTickets && activeTab === 'resolved' && (
                        <button
                            onClick={handleExport}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-all shadow-lg shadow-emerald-500/20"
                        >
                            <FileSpreadsheet size={18} /> Rapor Al (Excel)
                        </button>
                    )}
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-all shadow-lg shadow-blue-500/20"
                    >
                        <Plus size={18} /> Yeni Talep Oluştur
                    </button>
                </div>
            </div>

            {/* IT Dashboard Tabs */}
            {canManageTickets && (
                <div className="flex gap-4 border-b border-slate-200 dark:border-slate-800">
                    <button
                        onClick={() => setActiveTab('pool')}
                        className={`pb-3 px-2 text-sm font-bold transition-all border-b-2 ${activeTab === 'pool' ? 'border-blue-600 dark:border-blue-500 text-blue-600 dark:text-blue-500' : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}`}
                    >
                        Havuz (Atanmamış)
                    </button>
                    <button
                        onClick={() => setActiveTab('mine')}
                        className={`pb-3 px-2 text-sm font-bold transition-all border-b-2 ${activeTab === 'mine' ? 'border-blue-600 dark:border-blue-500 text-blue-600 dark:text-blue-500' : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}`}
                    >
                        Üzerimdekiler
                    </button>
                    <button
                        onClick={() => setActiveTab('resolved')}
                        className={`pb-3 px-2 text-sm font-bold transition-all border-b-2 ${activeTab === 'resolved' ? 'border-blue-600 dark:border-blue-500 text-blue-600 dark:text-blue-500' : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}`}
                    >
                        Çözülenler
                    </button>
                    <button
                        onClick={() => setActiveTab('all')}
                        className={`pb-3 px-2 text-sm font-bold transition-all border-b-2 ${activeTab === 'all' ? 'border-blue-600 dark:border-blue-500 text-blue-600 dark:text-blue-500' : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}`}
                    >
                        Tüm Talepler
                    </button>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="md:col-span-2 relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                    <input
                        type="text"
                        placeholder="Talep no veya başlık ara..."
                        className="w-full bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white pl-10 pr-4 py-2.5 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all placeholder:text-slate-400"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="flex items-center gap-2 bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 px-3 py-1 rounded-xl">
                    <Filter size={16} className="text-slate-400" />
                    <select
                        className="bg-transparent text-slate-700 dark:text-white border-none focus:ring-0 text-sm w-full py-1.5 outline-none"
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                    >
                        <option value="All">Tüm Durumlar</option>
                        <option value="Open">Açık</option>
                        <option value="InProgress">İşlemde</option>
                        <option value="Waiting">Beklemede</option>
                        <option value="Closed">Kapalı</option>
                    </select>
                </div>

                <div className="flex bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl p-1 gap-1">
                    <button
                        onClick={() => setViewMode('list')}
                        className={`p-1.5 rounded-lg transition-all ${viewMode === 'list' ? 'bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'}`}
                        title="Liste Görünümü"
                    >
                        <ListIcon size={18} />
                    </button>
                    <button
                        onClick={() => setViewMode('kanban')}
                        className={`p-1.5 rounded-lg transition-all ${viewMode === 'kanban' ? 'bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'}`}
                        title="Kanban Görünümü"
                    >
                        <LayoutGrid size={18} />
                    </button>
                </div>
            </div >

            {
                loading ? (
                    <div className="flex justify-center p-20" >
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                    </div>
                ) : viewMode === 'kanban' ? (
                    <KanbanView tickets={filteredTickets} onStatusChange={handleStatusChange} />
                ) : (
                    <div className="grid grid-cols-1 gap-4">
                        {filteredTickets.length > 0 ? filteredTickets.map((ticket) => (
                            <div key={ticket.id} className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl hover:border-blue-500/50 dark:hover:border-slate-700 transition-all group flex flex-col md:flex-row justify-between gap-4 shadow-sm">
                                <div className="flex gap-4">
                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400`}>
                                        <AlertCircle size={24} className={priorityColors[ticket.priority]} />
                                    </div>
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-mono text-blue-600 dark:text-blue-500">{ticket.ticketNumber}</span>
                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${statusColors[ticket.status]}`}>
                                                {statusLabels[ticket.status]}
                                            </span>
                                        </div>
                                        <h3 className="text-slate-900 dark:text-white font-semibold group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{ticket.title}</h3>
                                        <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                                            <span className="flex items-center gap-1"><Clock size={12} /> {new Date(ticket.createdAt).toLocaleDateString('tr-TR')}</span>
                                            <span>Talep Sahibi: {ticket.createdByFullName}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between md:justify-end gap-4 border-t md:border-t-0 border-slate-100 dark:border-slate-800 pt-3 md:pt-0">
                                    <SLAIndicator
                                        targetDate={ticket.slA_TargetDate}
                                        status={ticket.slA_Status}
                                        resolutionTime={ticket.resolutionTime}
                                    />
                                    <div className="flex gap-2">
                                        {canManageTickets && activeTab === 'pool' && (
                                            <button
                                                onClick={() => handleAssignToMe(ticket.id)}
                                                className="text-sm bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 border border-blue-500/30 px-3 py-2 rounded-lg transition-colors shrink-0 font-bold"
                                            >
                                                Üzerime Al
                                            </button>
                                        )}
                                        <button
                                            onClick={() => navigate(`/tickets/${ticket.id}`)}
                                            className="text-sm bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-lg transition-colors border border-slate-700 shrink-0"
                                        >
                                            Detayları Gör
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )) : (
                            <div className="text-center p-20 bg-white dark:bg-slate-900/30 rounded-3xl border border-dashed border-slate-300 dark:border-slate-800">
                                <Ticket size={48} className="text-slate-300 dark:text-slate-700 mx-auto mb-4" />
                                <p className="text-slate-500">Henüz bir destek talebi bulunmuyor.</p>
                            </div>
                        )}
                    </div>
                )}

            {/* Create Ticket Modal */}
            {
                isModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 dark:bg-slate-950/80 backdrop-blur-sm">
                        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                            <div className="flex justify-between items-center p-6 border-b border-slate-100 dark:border-slate-800">
                                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Yeni Destek Talebi</h2>
                                <button
                                    onClick={() => setIsModalOpen(false)}
                                    className="text-slate-400 hover:text-slate-900 dark:hover:text-white p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                                >
                                    <X size={20} />
                                </button>
                            </div>
                            <form onSubmit={handleCreateTicket} className="p-6 space-y-4">
                                <div className="space-y-2">
                                    <label className="text-sm text-slate-500 dark:text-slate-400 font-medium">Başlık</label>
                                    <input
                                        required
                                        type="text"
                                        placeholder="Sorunu kısaca özetleyin..."
                                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white px-4 py-2.5 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none placeholder:text-slate-400"
                                        value={newTicket.title}
                                        onChange={(e) => setNewTicket({ ...newTicket, title: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm text-slate-500 dark:text-slate-400 font-medium">Öncelik</label>
                                    <select
                                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white px-4 py-2.5 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                                        value={newTicket.priority}
                                        onChange={(e) => setNewTicket({ ...newTicket, priority: e.target.value })}
                                    >
                                        <option value={1}>Düşük</option>
                                        <option value={2}>Orta</option>
                                        <option value={3}>Yüksek</option>
                                        <option value={4}>Kritik</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm text-slate-500 dark:text-slate-400 font-medium">Açıklama</label>
                                    <textarea
                                        required
                                        rows={4}
                                        placeholder="Lütfen sorunun detaylarını paylaşın..."
                                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white px-4 py-2.5 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none resize-none placeholder:text-slate-400"
                                        value={newTicket.description}
                                        onChange={(e) => setNewTicket({ ...newTicket, description: e.target.value })}
                                    />
                                </div>

                                {suggestions.length > 0 && (
                                    <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 space-y-3 animate-in fade-in slide-in-from-top-2">
                                        <h4 className="flex items-center gap-2 text-sm font-bold text-blue-400">
                                            <Sparkles size={16} />
                                            Yapay Zeka Önerileri
                                        </h4>
                                        <p className="text-xs text-slate-400">
                                            Sorununuzla ilgili şu makaleleri buldum. Belki çözüm buradadır?
                                        </p>
                                        <div className="space-y-2">
                                            {suggestions.map(article => (
                                                <a
                                                    key={article.id}
                                                    href={`/kb/${article.id}`} // In real app, open in new tab or modal
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="block p-3 bg-slate-800/50 hover:bg-slate-800 border border-slate-700/50 rounded-lg group transition-colors"
                                                >
                                                    <div className="flex justify-between items-start">
                                                        <span className="text-sm font-medium text-slate-200 group-hover:text-blue-400 transition-colors">
                                                            {article.title}
                                                        </span>
                                                        <ExternalLink size={14} className="text-slate-500 group-hover:text-blue-400" />
                                                    </div>
                                                </a>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <div className="pt-4 flex gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setIsModalOpen(false)}
                                        className="flex-1 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-white rounded-xl font-bold transition-colors"
                                    >
                                        İptal
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={creating}
                                        className="flex-3 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl font-bold transition-all shadow-lg shadow-blue-500/20"
                                    >
                                        {creating ? 'Oluşturuluyor...' : 'Talebi Gönder'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )
            }
        </div >
    );
};

export default Tickets;
