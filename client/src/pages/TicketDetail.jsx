import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import useAuthStore from '../store/authStore';
import {
    Ticket, Clock, User, AlertCircle, MessageSquare,
    Send, ChevronLeft, CheckCircle, Play, Pause, XCircle,
    Paperclip, FileText, Image as ImageIcon, ExternalLink, X, Eye, Zap
} from 'lucide-react';
import SLAIndicator from '../components/SLAIndicator';
import Timeline from '../components/Timeline';
import FileUploader from '../components/FileUploader';

const FILE_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5050/api').replace('/api', '');

const TicketDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuthStore();
    const [ticket, setTicket] = useState(null);
    const [loading, setLoading] = useState(true);
    const [staff, setStaff] = useState([]);
    const [newComment, setNewComment] = useState('');
    const [isInternal, setIsInternal] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [stagedAttachments, setStagedAttachments] = useState([]);
    const [uploading, setUploading] = useState(false);
    const [previewFile, setPreviewFile] = useState(null);
    const [logs, setLogs] = useState([]);
    const [showCannedResponses, setShowCannedResponses] = useState(false);

    const cannedResponses = [
        { title: 'İncelemeye Aldım', text: 'Merhabalar,\n\nKonuyu incelemeye aldım. Gerekli kontrolleri yaptıktan sonra size geri dönüş yapacağım.\n\nİyi çalışmalar.' },
        { title: 'Bilgi Eksik', text: 'Merhabalar,\n\nSorunun tespiti için bize hata ekran görüntüsünü veya hata kodunu paylaşabilir misiniz?\n\nTeşekkürler.' },
        { title: 'Şifre Sıfırlama', text: 'Merhabalar,\n\nTalebiniz üzerine şifreniz sıfırlanmıştır. Yeni şifreniz sistemde kayıtlı cep telefonunuza SMS olarak gönderildi.\n\nLütfen giriş yaptıktan sonra güvenliğiniz için şifrenizi değiştirmeyi unutmayın.' },
        { title: 'Çözüldü', text: 'Merhabalar,\n\nTalebiniz çözüme kavuşturulmuştur. Yapılan testlerde sorunun giderildiği teyit edilmiştir. Farklı bir sorununuz olursa lütfen bizimle iletişime geçin.\n\nİyi günler.' },
    ];

    useEffect(() => {
        fetchTicket();

        if (user.role === 'Admin' || user.role === 'ITPersonnel') {
            fetchLogs();
            fetchStaff();
        }
    }, [id]);

    const fetchTicket = async () => {
        try {
            const response = await api.get(`/tickets/${id}`);
            setTicket(response.data);
        } catch (error) {
            console.error('Ticket detayı alınamadı:', error);
            navigate('/tickets');
        } finally {
            setLoading(false);
        }
    };

    const fetchLogs = async () => {
        try {
            const response = await api.get(`/Audit/Ticket/${id}`);
            setLogs(response.data);
        } catch (error) {
            console.error('Audit logs alınamadı:', error);
        }
    };

    const fetchStaff = async () => {
        try {
            const response = await api.get('/users/staff');
            setStaff(response.data);
        } catch (error) {
            console.error('Personel listesi alınamadı:', error);
        }
    };

    const handleAssign = async (staffId) => {
        if (!staffId) return;
        try {
            await api.post(`/tickets/${id}/assign`, { userId: staffId });
            fetchTicket();
        } catch (error) {
            alert('Atama işlemi başarısız.');
        }
    };

    const handleAddComment = async (e) => {
        e.preventDefault();
        if (!newComment.trim() && stagedAttachments.length === 0) return;
        setSubmitting(true);
        try {
            await api.post(`/tickets/${id}/comments`, {
                content: newComment,
                isInternal: isInternal,
                attachmentIds: stagedAttachments.map(a => a.id)
            });
            setNewComment('');
            setIsInternal(false);
            setStagedAttachments([]);
            fetchTicket();
        } catch (error) {
            alert('Yorum eklenirken hata oluştu.');
        } finally {
            setSubmitting(false);
        }
    };

    const handlePaste = async (e) => {
        const items = e.clipboardData.items;
        for (let i = 0; i < items.length; i++) {
            if (items[i].type.indexOf('image') !== -1) {
                const blob = items[i].getAsFile();
                if (blob) {
                    await uploadFile(blob);
                }
            }
        }
    };

    const handleFileSelect = async (e) => {
        const files = e.target.files;
        if (!files) return;
        for (let i = 0; i < files.length; i++) {
            await uploadFile(files[i]);
        }
    };

    const uploadFile = async (file) => {
        setUploading(true);
        const formData = new FormData();
        formData.append('file', file);
        try {
            const response = await api.post(`/Attachments/upload?ticketId=${id}`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setStagedAttachments(prev => [...prev, response.data]);
        } catch (error) {
            console.error('Yükleme hatası:', error);
            alert('Dosya yüklenemedi.');
        } finally {
            setUploading(false);
        }
    };

    const removeStagedAttachment = (attId) => {
        setStagedAttachments(prev => prev.filter(a => a.id !== attId));
        // Optionally delete from server too
    };

    const AttachmentList = ({ attachments }) => {
        if (!attachments || attachments.length === 0) return null;
        return (
            <div className="flex flex-wrap gap-2 mt-3">
                {attachments.map(att => (
                    <div
                        key={att.id}
                        onClick={() => setPreviewFile(att)}
                        className="flex items-center gap-2 bg-slate-800/80 border border-slate-700 px-3 py-1.5 rounded-lg cursor-pointer hover:bg-slate-700 transition-all group"
                    >
                        {att.contentType.startsWith('image/') ? (
                            <ImageIcon size={14} className="text-blue-400" />
                        ) : (
                            <FileText size={14} className="text-slate-400" />
                        )}
                        <span className="text-[11px] text-slate-300 max-w-[120px] truncate">{att.fileName}</span>
                        <Eye size={12} className="text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                ))}
            </div>
        );
    };

    const updateStatus = async (status) => {
        try {
            await api.put(`/tickets/${id}/status`, { status });
            fetchTicket();
        } catch (error) {
            alert('Durum güncellenirken hata oluştu.');
        }
    };

    const handleDelete = async () => {
        if (!window.confirm('Bu talebi silmek istediğinize emin misiniz? Bu işlem geri alınamaz!')) return;

        try {
            await api.delete(`/tickets/${id}`);
            alert('Talep silindi.');
            navigate('/tickets');
        } catch (error) {
            console.error('Silme hatası:', error);
            alert('Talep silinirken hata oluştu.');
        }
    };

    if (loading) return <div className="p-8 text-white animate-pulse">Yükleniyor...</div>;
    if (!ticket) return null;

    const statusMap = {
        1: { label: 'Açık', color: 'text-blue-500', bg: 'bg-blue-500/10', icon: AlertCircle },
        2: { label: 'İşlemde', color: 'text-amber-500', bg: 'bg-amber-500/10', icon: Play },
        3: { label: 'Beklemede', color: 'text-purple-500', bg: 'bg-purple-500/10', icon: Pause },
        4: { label: 'Kapalı', color: 'text-slate-400', bg: 'bg-slate-500/10', icon: CheckCircle },
    };

    const priorityMap = {
        1: { label: 'Düşük', color: 'text-slate-400' },
        2: { label: 'Orta', color: 'text-blue-400' },
        3: { label: 'Yüksek', color: 'text-amber-500' },
        4: { label: 'Kritik', color: 'text-red-500' },
    };

    const currentStatus = statusMap[ticket.status] || statusMap[1];

    return (
        <div className="max-w-5xl mx-auto space-y-6">
            <button
                onClick={() => navigate('/tickets')}
                className="flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors group mb-2"
            >
                <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform" /> Taleplere Dön
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Sol Kolon: Ticket Bilgileri */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 backdrop-blur-sm shadow-sm">
                        <div className="flex justify-between items-start mb-4">
                            <div className="space-y-1">
                                <span className="text-xs font-mono text-blue-600 dark:text-blue-500">{ticket.ticketNumber}</span>
                                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{ticket.title}</h1>
                            </div>
                            <div className={`flex items-center gap-2 px-3 py-1 rounded-full ${currentStatus.bg} ${currentStatus.color} border border-current/10`}>
                                <currentStatus.icon size={16} />
                                <span className="text-sm font-bold uppercase">{currentStatus.label}</span>
                            </div>
                        </div>



                        {/* Timeline */}
                        <Timeline logs={logs} />

                        <p className="text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap mb-6">
                            {ticket.description}
                        </p>

                        <AttachmentList attachments={ticket.attachments} />

                        <div className="flex flex-wrap gap-6 border-t border-slate-200 dark:border-slate-800 pt-6 text-sm">
                            <div className="flex items-center gap-2 text-slate-400">
                                <User size={16} className="text-blue-600 dark:text-blue-500" />
                                <span>Oluşturan: <strong className="text-slate-700 dark:text-slate-200">{ticket.createdByFullName}</strong></span>
                            </div>
                            <div className="flex items-center gap-2 text-slate-400">
                                <Clock size={16} className="text-blue-600 dark:text-blue-500" />
                                <span>Tarih: <strong className="text-slate-700 dark:text-slate-200">{new Date(ticket.createdAt).toLocaleString('tr-TR')}</strong></span>
                            </div>
                            <div className="flex items-center gap-2 text-slate-400">
                                <AlertCircle size={16} className="text-blue-600 dark:text-blue-500" />
                                <span>Öncelik: <strong className={priorityMap[ticket.priority]?.color || 'text-slate-900 dark:text-white'}>{priorityMap[ticket.priority]?.label || 'Unknown'}</strong></span>
                            </div>
                        </div>
                    </div>

                    {/* Yorumlar Bölümü */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2 px-1">
                            <MessageSquare size={20} className="text-blue-500" /> Görüşmeler
                        </h3>

                        <div className="space-y-4">
                            {ticket.comments.map((comment) => (
                                <div
                                    key={comment.id}
                                    className={`p-4 rounded-2xl border ${comment.isInternal
                                        ? 'bg-amber-50 dark:bg-amber-500/5 border-amber-200 dark:border-amber-500/20 ml-8'
                                        : 'bg-white dark:bg-slate-900/50 border-slate-200 dark:border-slate-800'
                                        }`}
                                >
                                    <div className="flex justify-between items-center mb-2">
                                        <div className="flex items-center gap-2">
                                            <div className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[10px] text-blue-600 dark:text-blue-400 font-bold">
                                                {comment.userFullName.split(' ').map(n => n[0]).join('')}
                                            </div>
                                            <span className="text-xs font-bold text-slate-900 dark:text-slate-200">{comment.userFullName}</span>
                                            {comment.isInternal && (
                                                <span className="text-[10px] bg-amber-500 text-amber-950 px-1.5 py-0.5 rounded font-bold">DAHİLİ</span>
                                            )}
                                        </div>
                                        <span className="text-[10px] text-slate-500">{new Date(comment.createdAt).toLocaleString('tr-TR')}</span>
                                    </div>
                                    <p className="text-sm text-slate-700 dark:text-slate-300">{comment.content}</p>
                                    <AttachmentList attachments={comment.attachments} />
                                </div>
                            ))}
                        </div>

                        {/* Yeni Yorum Formu */}
                        <form onSubmit={handleAddComment} className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl space-y-4 shadow-xl dark:shadow-none">
                            <div className="relative">
                                <textarea
                                    className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white p-4 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none min-h-[120px] text-sm resize-none transition-all placeholder:text-slate-400"
                                    placeholder="Bir cevap yazın... (Resim yapıştırabilirsiniz)"
                                    value={newComment}
                                    onChange={(e) => setNewComment(e.target.value)}
                                    onPaste={handlePaste}
                                />
                                {uploading && (
                                    <div className="absolute right-4 bottom-4">
                                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
                                    </div>
                                )}
                            </div>

                            {/* Staged Attachments Preview */}
                            {stagedAttachments.length > 0 && (
                                <div className="flex flex-wrap gap-2 p-2 bg-slate-950/30 rounded-xl border border-dashed border-slate-800">
                                    {stagedAttachments.map(att => (
                                        <div key={att.id} className="relative group">
                                            <div className="flex items-center gap-2 bg-slate-800 border border-slate-700 px-3 py-1.5 rounded-lg">
                                                {att.contentType.startsWith('image/') ? <ImageIcon size={14} className="text-blue-400" /> : <FileText size={14} className="text-slate-400" />}
                                                <span className="text-[10px] text-slate-300 max-w-[100px] truncate">{att.fileName}</span>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => removeStagedAttachment(att.id)}
                                                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                                            >
                                                <X size={10} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            <div className="flex justify-between items-center">
                                <div className="flex items-center gap-4">
                                    <label className="p-2 text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-500 cursor-pointer transition-colors bg-slate-100 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700">
                                        <Paperclip size={18} />
                                        <input type="file" multiple className="hidden" onChange={handleFileSelect} />
                                    </label>

                                    {(user.role === 'Admin' || user.role === 'ITPersonnel') && (
                                        <div className="relative">
                                            <button
                                                type="button"
                                                onClick={() => setShowCannedResponses(!showCannedResponses)}
                                                className="p-2 text-slate-500 dark:text-slate-400 hover:text-amber-500 cursor-pointer transition-colors bg-slate-100 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700"
                                                title="Hızlı Yanıtlar"
                                            >
                                                <Zap size={18} />
                                            </button>

                                            {showCannedResponses && (
                                                <div className="absolute bottom-full left-0 mb-2 w-72 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden z-20 animate-in fade-in slide-in-from-bottom-2">
                                                    <div className="p-3 bg-slate-950/50 border-b border-slate-800 flex justify-between items-center">
                                                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Hazır Şablonlar</span>
                                                        <button onClick={() => setShowCannedResponses(false)} className="text-slate-500 hover:text-white"><X size={14} /></button>
                                                    </div>
                                                    <div className="p-1 max-h-64 overflow-y-auto custom-scrollbar">
                                                        {cannedResponses.map((cr, i) => (
                                                            <button
                                                                key={i}
                                                                type="button"
                                                                onClick={() => {
                                                                    setNewComment(prev => prev + (prev ? '\n\n' : '') + cr.text);
                                                                    setShowCannedResponses(false);
                                                                }}
                                                                className="w-full text-left p-2.5 text-sm text-slate-300 hover:bg-slate-800 hover:text-white rounded-lg transition-colors border border-transparent hover:border-slate-700 mb-1 last:mb-0"
                                                            >
                                                                <span className="font-bold block text-blue-400 text-xs mb-0.5">{cr.title}</span>
                                                                <span className="text-[11px] text-slate-500 truncate block">{cr.text}</span>
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                    {(user.role === 'Admin' || user.role === 'ITPersonnel') && (
                                        <label className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 cursor-pointer hover:text-slate-900 dark:hover:text-slate-200 group">
                                            <input
                                                type="checkbox"
                                                className="rounded border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-500 focus:ring-blue-500 w-4 h-4"
                                                checked={isInternal}
                                                onChange={(e) => setIsInternal(e.target.checked)}
                                            />
                                            <span className="group-hover:translate-x-0.5 transition-transform">Dahili Not</span>
                                        </label>
                                    )}
                                </div>
                                <button
                                    type="submit"
                                    disabled={submitting || uploading || (!newComment.trim() && stagedAttachments.length === 0)}
                                    className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-6 py-2.5 rounded-xl flex items-center gap-2 text-sm font-bold transition-all shadow-lg shadow-blue-500/30"
                                >
                                    {submitting ? 'Gönderiliyor...' : <><Send size={18} /> Yanıtla</>}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>

                {/* Sağ Kolon: Durum Yönetimi & Detaylar */}
                <div className="space-y-6">
                    {(user.role === 'Admin' || user.role === 'ITPersonnel') && (
                        <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 backdrop-blur-sm">
                            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Durum Yönetimi</h3>
                            <div className="grid grid-cols-1 gap-2">
                                <button
                                    onClick={() => updateStatus(2)}
                                    className={`flex items-center justify-between p-3 rounded-xl border transition-all ${ticket.status === 2 ? 'bg-amber-500/10 border-amber-500/30 text-amber-500' : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:bg-slate-800'}`}
                                >
                                    <span className="text-sm font-medium">İşleme Al</span>
                                    <Play size={16} />
                                </button>
                                <button
                                    onClick={() => updateStatus(3)}
                                    className={`flex items-center justify-between p-3 rounded-xl border transition-all ${ticket.status === 3 ? 'bg-purple-500/10 border-purple-500/30 text-purple-500' : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:bg-slate-800'}`}
                                >
                                    <span className="text-sm font-medium">Beklemeye Al</span>
                                    <Pause size={16} />
                                </button>
                                <button
                                    onClick={() => updateStatus(4)}
                                    className={`flex items-center justify-between p-3 rounded-xl border transition-all ${ticket.status === 4 ? 'bg-green-500/10 border-green-500/30 text-green-500' : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:bg-slate-800'}`}
                                >
                                    <span className="text-sm font-medium">Talebi Kapat</span>
                                    <CheckCircle size={16} />
                                </button>
                                {user.role === 'Admin' && (
                                    <button
                                        onClick={handleDelete}
                                        className="flex items-center justify-between p-3 rounded-xl border border-red-500/30 bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-all mt-4"
                                    >
                                        <span className="text-sm font-bold">Talebi Sil</span>
                                        <div className="bg-red-500 text-white p-1 rounded">
                                            <X size={12} />
                                        </div>
                                    </button>
                                )}
                            </div>
                        </div>
                    )}

                    <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 backdrop-blur-sm">
                        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Görev Atama</h3>
                        <div className="space-y-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-blue-400">
                                    <User size={20} />
                                </div>
                                <div>
                                    <p className="text-xs text-slate-500">Sorumlu Kişi</p>
                                    <p className="text-sm text-white font-medium">{ticket.assignedToFullName || 'Henüz atanmadı'}</p>
                                </div>
                            </div>
                            {(user.role === 'Admin' || user.role === 'ITPersonnel') ? (
                                <div className="space-y-3">
                                    <select
                                        className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg text-xs p-2 outline-none focus:ring-1 focus:ring-blue-500"
                                        value={ticket.assignedToId || ''}
                                        onChange={(e) => handleAssign(e.target.value)}
                                    >
                                        <option value="">Atama Yapın...</option>
                                        {staff.map(s => (
                                            <option key={s.id} value={s.id}>{s.firstName} {s.lastName}</option>
                                        ))}
                                    </select>
                                    <p className="text-[10px] text-slate-500 text-center italic">Seçim yapıldığında otomatik atanır.</p>
                                </div>
                            ) : (
                                <button
                                    disabled
                                    className="w-full py-2 bg-slate-800/50 text-slate-500 rounded-lg text-xs font-bold border border-slate-800 cursor-not-allowed"
                                >
                                    Sorumluyu Değiştirme Yetkisi Yok
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="bg-bg-surface border border-border-color rounded-2xl p-6 backdrop-blur-sm">
                        <h3 className="text-sm font-bold text-text-muted uppercase tracking-wider mb-4">SLA Takibi</h3>
                        <div className="space-y-4">
                            <div className="flex flex-col items-center justify-center py-4 bg-bg-base rounded-xl border border-border-color">
                                <p className="text-[10px] text-text-muted mb-2 uppercase tracking-widest font-bold">Kalan Süre</p>
                                <SLAIndicator
                                    targetDate={ticket.slA_TargetDate}
                                    status={ticket.slA_Status}
                                    resolutionTime={ticket.resolutionTime}
                                />
                            </div>
                            <div className="space-y-2">
                                <div className="flex justify-between text-[11px]">
                                    <span className="text-text-muted">Hedef:</span>
                                    <span className="text-text-base">{new Date(ticket.slA_TargetDate).toLocaleString('tr-TR')}</span>
                                </div>
                                {ticket.resolutionTime && (
                                    <div className="flex justify-between text-[11px]">
                                        <span className="text-text-muted">Çözüm:</span>
                                        <span className="text-text-base">{new Date(ticket.resolutionTime).toLocaleString('tr-TR')}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="bg-bg-surface border border-border-color rounded-2xl p-6 backdrop-blur-sm">
                        <h3 className="text-sm font-bold text-text-muted uppercase tracking-wider mb-4">Süreci Takip Et</h3>
                        <Timeline logs={logs} />
                    </div>
                </div>
            </div>

            {/* File Preview Modal */}
            {
                previewFile && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-200">
                        <div className="bg-bg-surface border border-border-color w-full max-w-5xl rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
                            <div className="flex justify-between items-center p-6 border-b border-border-color bg-bg-surface/50">
                                <div className="flex items-center gap-3">
                                    {previewFile.contentType.startsWith('image/') ? <ImageIcon size={20} className="text-primary-500" /> : <FileText size={20} className="text-text-muted" />}
                                    <h3 className="text-lg font-bold text-text-base truncate max-w-md">{previewFile.fileName}</h3>
                                </div>
                                <div className="flex items-center gap-3">
                                    <a
                                        href={`${FILE_BASE_URL}${previewFile.filePath}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="p-2 text-text-muted hover:text-text-base hover:bg-bg-base rounded-xl transition-all"
                                        title="Yeni Sekmede Aç"
                                    >
                                        <ExternalLink size={20} />
                                    </a>
                                    <button
                                        onClick={() => setPreviewFile(null)}
                                        className="p-2 text-text-muted hover:text-text-base hover:bg-bg-base rounded-xl transition-all"
                                    >
                                        <X size={24} />
                                    </button>
                                </div>
                            </div>
                            <div className="flex-1 overflow-auto bg-bg-base/50 p-6 flex items-center justify-center min-h-[300px]">
                                {previewFile.contentType.startsWith('image/') ? (
                                    <img
                                        src={`${FILE_BASE_URL}${previewFile.filePath}`}
                                        alt={previewFile.fileName}
                                        className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
                                    />
                                ) : (
                                    <div className="text-center space-y-6 max-w-sm">
                                        <div className="w-24 h-24 bg-bg-base rounded-3xl flex items-center justify-center mx-auto border border-border-color">
                                            <FileText size={48} className="text-text-muted" />
                                        </div>
                                        <div className="space-y-2">
                                            <p className="text-text-base font-bold text-xl">Döküman Önizleme</p>
                                            <p className="text-text-muted text-sm">Bu dosya türü için yerleşik bir önizleme bulunmamaktadır. Lütfen dosyayı yeni sekmede açın veya indirin.</p>
                                        </div>
                                        <a
                                            href={`${FILE_BASE_URL}${previewFile.filePath}`}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-8 py-3 rounded-2xl font-bold transition-all shadow-xl shadow-primary-500/30"
                                        >
                                            Dosyayı Aç <ExternalLink size={18} />
                                        </a>
                                    </div>
                                )}
                            </div>
                            <div className="p-4 border-t border-border-color bg-bg-surface/50 flex justify-end">
                                <button
                                    onClick={() => setPreviewFile(null)}
                                    className="px-6 py-2 text-sm font-bold text-text-muted hover:text-text-base transition-colors"
                                >
                                    Kapat
                                </button>
                            </div>
                        </div>
                    </div>
                )
            }
        </div >
    );
};

export default TicketDetail;
