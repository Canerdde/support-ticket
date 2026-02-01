import { useState, useEffect } from 'react';
import api from '../services/api';
import { Book, Search, Filter, Plus, ChevronRight, Eye, Clock, User, X } from 'lucide-react';
import useAuthStore from '../store/authStore';

const KnowledgeBase = () => {
    const { user } = useAuthStore();
    const [articles, setArticles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [category, setCategory] = useState('All');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newArticle, setNewArticle] = useState({ title: '', content: '', category: 'Genel', tags: '' });
    const [creating, setCreating] = useState(false);

    useEffect(() => {
        fetchArticles();
    }, [category]);

    const fetchArticles = async () => {
        try {
            const params = category !== 'All' ? { category } : {};
            const response = await api.get('/KnowledgeBase', { params });
            setArticles(response.data);
        } catch (error) {
            console.error('Makale getirme hatası:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateArticle = async (e) => {
        e.preventDefault();
        setCreating(true);
        try {
            await api.post('/KnowledgeBase', newArticle);
            setIsModalOpen(false);
            setNewArticle({ title: '', content: '', category: 'Genel', tags: '' });
            fetchArticles();
        } catch (error) {
            alert('Makale oluşturulurken bir hata oluştu.');
        } finally {
            setCreating(false);
        }
    };

    const filteredArticles = articles.filter(a =>
        a.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.tags.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const categories = ['All', 'Genel', 'Ağ ve İnternet', 'Donanım', 'Yazılım', 'E-Posta', 'Güvenlik'];

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                        <Book className="text-blue-500" /> Bilgi Bankası
                    </h1>
                    <p className="text-slate-400 text-sm mt-1">Sıkça sorulan sorular ve teknik rehberler</p>
                </div>
                {(user.role === 'Admin' || user.role === 'ITPersonnel') && (
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-all shadow-lg shadow-blue-500/20"
                    >
                        <Plus size={18} /> Yeni Makale Ekle
                    </button>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="md:col-span-3 relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                    <input
                        type="text"
                        placeholder="Sorun, anahtar kelime veya makale ara..."
                        className="w-full bg-slate-900/50 border border-slate-800 text-white pl-10 pr-4 py-2.5 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="flex items-center gap-2 bg-slate-900/50 border border-slate-800 px-3 py-1 rounded-xl">
                    <Filter size={16} className="text-slate-400" />
                    <select
                        className="bg-transparent text-white border-none focus:ring-0 text-sm w-full py-1.5 outline-none"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                    >
                        {categories.map(c => (
                            <option key={c} value={c}>{c === 'All' ? 'Tüm Kategoriler' : c}</option>
                        ))}
                    </select>
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center p-20">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredArticles.length > 0 ? filteredArticles.map((article) => (
                        <div key={article.id} className="bg-slate-900/50 border border-slate-800 p-5 rounded-2xl hover:border-slate-700 transition-all group flex flex-col justify-between">
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-blue-500 bg-blue-500/10 px-2 py-0.5 rounded-full">
                                        {article.category}
                                    </span>
                                    <div className="flex items-center gap-3 text-slate-500 text-[10px]">
                                        <span className="flex items-center gap-1"><Eye size={12} /> {article.viewCount}</span>
                                        <span className="flex items-center gap-1"><Clock size={12} /> {new Date(article.createdAt).toLocaleDateString('tr-TR')}</span>
                                    </div>
                                </div>
                                <h3 className="text-lg font-bold text-white group-hover:text-blue-400 transition-colors">{article.title}</h3>
                                <p className="text-slate-400 text-sm line-clamp-3 leading-relaxed">
                                    {article.content}
                                </p>
                                <div className="flex flex-wrap gap-2 pt-2">
                                    {article.tags.split(';').map((tag, idx) => (
                                        <span key={idx} className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded">#{tag.trim()}</span>
                                    ))}
                                </div>
                            </div>
                            <div className="flex items-center justify-between mt-6 border-t border-slate-800 pt-4">
                                <div className="flex items-center gap-2">
                                    <div className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center text-[10px] text-blue-400 font-bold border border-slate-700">
                                        {article.authorFullName.split(' ').map(n => n[0]).join('')}
                                    </div>
                                    <span className="text-[11px] text-slate-400 font-medium">{article.authorFullName}</span>
                                </div>
                                <button
                                    onClick={() => window.location.href = `/kb/${article.id}`}
                                    className="text-blue-500 hover:text-blue-400 text-xs font-bold flex items-center gap-1 group/btn"
                                >
                                    Makaleyi Oku <ChevronRight size={14} className="group-hover/btn:translate-x-1 transition-transform" />
                                </button>
                            </div>
                        </div>
                    )) : (
                        <div className="col-span-full text-center p-20 bg-slate-900/30 rounded-3xl border border-dashed border-slate-800">
                            <Book size={48} className="text-slate-700 mx-auto mb-4" />
                            <p className="text-slate-500">Aradığınız kriterlere uygun makale bulunamadı.</p>
                        </div>
                    )}
                </div>
            )}

            {/* Create Article Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
                    <div className="bg-slate-900 border border-slate-800 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="flex justify-between items-center p-6 border-b border-slate-800">
                            <h2 className="text-xl font-bold text-white">Yeni Bilgi Bankası Makalesi</h2>
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
                            >
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleCreateArticle} className="p-6 space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm text-slate-400 font-medium">Başlık</label>
                                    <input
                                        required
                                        type="text"
                                        placeholder="Makale başlığı..."
                                        className="w-full bg-slate-800 border border-slate-700 text-white px-4 py-2.5 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                                        value={newArticle.title}
                                        onChange={(e) => setNewArticle({ ...newArticle, title: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm text-slate-400 font-medium">Kategori</label>
                                    <select
                                        className="w-full bg-slate-800 border border-slate-700 text-white px-4 py-2.5 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                                        value={newArticle.category}
                                        onChange={(e) => setNewArticle({ ...newArticle, category: e.target.value })}
                                    >
                                        {categories.filter(c => c !== 'All').map(c => (
                                            <option key={c} value={c}>{c}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm text-slate-400 font-medium">Etiketler (Noktalı virgül ile ayırın)</label>
                                <input
                                    type="text"
                                    placeholder="şifre; sıfırlama; vpn..."
                                    className="w-full bg-slate-800 border border-slate-700 text-white px-4 py-2.5 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={newArticle.tags}
                                    onChange={(e) => setNewArticle({ ...newArticle, tags: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm text-slate-400 font-medium">İçerik</label>
                                <textarea
                                    required
                                    rows={8}
                                    placeholder="Makale detaylarını buraya yazın..."
                                    className="w-full bg-slate-800 border border-slate-700 text-white px-4 py-2.5 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                                    value={newArticle.content}
                                    onChange={(e) => setNewArticle({ ...newArticle, content: e.target.value })}
                                />
                            </div>
                            <div className="pt-4 flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="flex-1 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold transition-colors"
                                >
                                    İptal
                                </button>
                                <button
                                    type="submit"
                                    disabled={creating}
                                    className="flex-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl font-bold transition-all shadow-lg shadow-blue-500/20"
                                >
                                    {creating ? 'Kaydediliyor...' : 'Makaleyi Yayınla'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default KnowledgeBase;
