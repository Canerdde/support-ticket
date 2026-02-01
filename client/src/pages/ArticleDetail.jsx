import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Book, Calendar, User, ArrowLeft, Tag, Eye } from 'lucide-react';

const ArticleDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [article, setArticle] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchArticle();
    }, [id]);

    const fetchArticle = async () => {
        try {
            const response = await api.get(`/KnowledgeBase/${id}`);
            setArticle(response.data);
        } catch (error) {
            console.error('Makale detayları alınamadı:', error);
            // Optionally redirect or show error
        } finally {
            setLoading(false);
        }
    };

    if (loading) return (
        <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        </div>
    );

    if (!article) return (
        <div className="text-center p-20">
            <h2 className="text-xl text-white font-bold">Makale Bulunamadı</h2>
            <button onClick={() => navigate('/kb')} className="mt-4 text-blue-500 hover:text-blue-400">
                Bilgi Bankasına Dön
            </button>
        </div>
    );

    return (
        <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <button
                onClick={() => navigate('/kb')}
                className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors group mb-4"
            >
                <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
                Bilgi Bankasına Dön
            </button>

            <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-8 backdrop-blur-sm shadow-xl">
                <div className="flex flex-col gap-4 mb-8 border-b border-slate-800 pb-8">
                    <div className="flex items-center gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-blue-500 bg-blue-500/10 px-3 py-1 rounded-full">
                            {article.category}
                        </span>
                        {article.tags.split(';').map((tag, idx) => (
                            <span key={idx} className="flex items-center gap-1 text-[10px] text-slate-400 bg-slate-800 px-2 py-0.5 rounded-full">
                                <Tag size={10} /> {tag.trim()}
                            </span>
                        ))}
                    </div>

                    <h1 className="text-3xl md:text-4xl font-bold text-white leading-tight">
                        {article.title}
                    </h1>

                    <div className="flex items-center gap-6 text-sm text-slate-400 mt-2">
                        <div className="flex items-center gap-2">
                            <User size={16} className="text-blue-500" />
                            <span>{article.authorFullName}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Calendar size={16} className="text-blue-500" />
                            <span>{new Date(article.createdAt).toLocaleDateString('tr-TR', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Eye size={16} className="text-blue-500" />
                            <span>{article.viewCount} görüntülenme</span>
                        </div>
                    </div>
                </div>

                <div className="prose prose-invert max-w-none prose-headings:text-white prose-p:text-slate-300 prose-a:text-blue-400 prose-strong:text-white">
                    {/* Render content as paragraphs if plain text, or dangerouslySetInnerHTML if HTML (assuming plain text for now based on seed) */}
                    {article.content.split('\n').map((paragraph, idx) => (
                        <p key={idx} className="mb-4 leading-relaxed text-lg text-slate-300">
                            {paragraph}
                        </p>
                    ))}
                </div>
            </div>

            <div className="bg-blue-600/10 border border-blue-500/20 rounded-2xl p-6 flex items-center justify-between">
                <div>
                    <h3 className="text-lg font-bold text-white mb-1">Bu makale yardımcı oldu mu?</h3>
                    <p className="text-sm text-slate-400">Geri bildiriminiz içeriklerimizi geliştirmemize yardımcı olur.</p>
                </div>
                <div className="flex gap-3">
                    <button className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-sm font-bold transition-colors">Hayır</button>
                    <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-bold transition-colors shadow-lg shadow-blue-500/20">Evet, Teşekkürler</button>
                </div>
            </div>
        </div>
    );
};

export default ArticleDetail;
