import { useState, useEffect } from 'react';
import api from '../services/api';
import { Laptop, Search, Filter, Plus, User, MapPin, Hash, Tag, Trash2, Edit2, X, AlertCircle, Box, Wrench, FileSpreadsheet, Download } from 'lucide-react';
import useAuthStore from '../store/authStore';
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';

const Assets = () => {
    const { user } = useAuthStore();
    const [assets, setAssets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filters, setFilters] = useState({
        status: 'all',
        type: 'all'
    });
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Status Enum Mappings
    const statusOptions = [
        { value: 0, label: 'Depoda', icon: Box, color: 'text-slate-400', bg: 'bg-slate-500/10', border: 'border-slate-500/20', hexColor: 'FF94A3B8' },
        { value: 1, label: 'Kullanımda', icon: User, color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', hexColor: 'FF34D399' },
        { value: 2, label: 'Tamire Gitti', icon: Wrench, color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20', hexColor: 'FFFBBF24' },
        { value: 3, label: 'Hek (Hurda)', icon: AlertCircle, color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20', hexColor: 'FFF87171' }
    ];

    const assetTypes = ['Laptop', 'Desktop', 'Monitor', 'Telefon', 'Tablet', 'Yazıcı', 'Sunucu', 'Yazılım Lisansı', 'Diğer'];

    const [newAsset, setNewAsset] = useState({
        assetTag: '',
        name: '',
        type: 'Laptop',
        model: '',
        serialNumber: '',
        purchaseDate: new Date().toISOString().split('T')[0],
        location: '',
        assignedToName: '',
        status: 0 // Default: Depoda
    });
    const [creating, setCreating] = useState(false);

    useEffect(() => {
        fetchAssets();
    }, []);

    const fetchAssets = async () => {
        try {
            const response = await api.get('/Assets');
            setAssets(response.data);
        } catch (error) {
            console.error('Envanter getirme hatası:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateAsset = async (e) => {
        e.preventDefault();
        setCreating(true);
        try {
            // Prepare payload
            const payload = {
                ...newAsset,
                status: parseInt(newAsset.status),
                // If status is not Assigned (1), clear assignedToName
                assignedToName: parseInt(newAsset.status) === 1 ? newAsset.assignedToName : null
            };

            await api.post('/Assets', payload);
            setIsModalOpen(false);
            setNewAsset({
                assetTag: '',
                name: '',
                type: 'Laptop',
                model: '',
                serialNumber: '',
                purchaseDate: new Date().toISOString().split('T')[0],
                location: '',
                assignedToName: '',
                status: 0
            });
            fetchAssets();
        } catch (error) {
            console.error(error);
            alert('Envanter kaydedilirken bir hata oluştu.');
        } finally {
            setCreating(false);
        }
    };

    const filteredAssets = assets.filter(a => {
        const matchesSearch =
            a.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            a.assetTag.toLowerCase().includes(searchTerm.toLowerCase()) ||
            a.serialNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (a.assignedToName && a.assignedToName.toLowerCase().includes(searchTerm.toLowerCase()));

        const matchesStatus = filters.status === 'all' || a.status === parseInt(filters.status);
        const matchesType = filters.type === 'all' || a.type === filters.type;

        return matchesSearch && matchesStatus && matchesType;
    });

    const exportToExcel = async () => {
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Envanter Listesi');

        // Define Columns
        worksheet.columns = [
            { header: 'Durum', key: 'status', width: 15 },
            { header: 'Etiket', key: 'assetTag', width: 20 },
            { header: 'Varlık Adı', key: 'name', width: 30 },
            { header: 'Tür', key: 'type', width: 15 },
            { header: 'Model', key: 'model', width: 20 },
            { header: 'Seri No', key: 'serialNumber', width: 20 },
            { header: 'Konum', key: 'location', width: 20 },
            { header: 'Zimmetli Kişi', key: 'assignedToName', width: 25 },
            { header: 'Alım Tarihi', key: 'purchaseDate', width: 15 },
        ];

        // Styling Header Row
        const headerRow = worksheet.getRow(1);
        headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 12 };
        headerRow.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FF2563EB' } // Blue-600
        };
        headerRow.alignment = { vertical: 'middle', horizontal: 'center' };
        headerRow.height = 30;

        // Adding Data Rows
        filteredAssets.forEach(asset => {
            const statusInfo = statusOptions.find(s => s.value === asset.status) || statusOptions[0];

            const row = worksheet.addRow({
                status: statusInfo.label,
                assetTag: asset.assetTag,
                name: asset.name,
                type: asset.type,
                model: asset.model,
                serialNumber: asset.serialNumber,
                location: asset.location || '-',
                assignedToName: asset.assignedToName || '-',
                purchaseDate: new Date(asset.purchaseDate).toLocaleDateString('tr-TR')
            });

            // Colorize Status Cell
            const statusCell = row.getCell('status');
            statusCell.font = { color: { argb: statusInfo.hexColor }, bold: true };
            statusCell.alignment = { horizontal: 'center' };

            // Add borders to all cells
            row.eachCell((cell) => {
                cell.border = {
                    top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
                    left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
                    bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
                    right: { style: 'thin', color: { argb: 'FFCBD5E1' } }
                };
            });
        });

        // Generate and Download
        const buffer = await workbook.xlsx.writeBuffer();
        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        saveAs(blob, `Envanter_Listesi_${new Date().toLocaleDateString('tr-TR').replace(/\./g, '_')}.xlsx`);
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                        <Box className="text-blue-500" /> Envanter Yönetimi
                    </h1>
                    <p className="text-slate-400 text-sm mt-1">Donanım ve yazılım envanterini buradan takip edin</p>
                </div>

                <div className="flex gap-3">
                    <button
                        onClick={exportToExcel}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-all shadow-lg shadow-emerald-500/20"
                    >
                        <FileSpreadsheet size={18} /> Excel İndir
                    </button>

                    {(user.role === 'Admin' || user.role === 'ITPersonnel') && (
                        <button
                            onClick={() => setIsModalOpen(true)}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-all shadow-lg shadow-blue-500/20"
                        >
                            <Plus size={18} /> Yeni Varlık Ekle
                        </button>
                    )}
                </div>
            </div>

            {/* Smart Filters & Search */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="md:col-span-2 relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                    <input
                        type="text"
                        placeholder="Varlık adı, etiket, seri no veya kişi ara..."
                        className="w-full bg-slate-900/50 border border-slate-800 text-white pl-10 pr-4 py-2.5 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="relative">
                    <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                    <select
                        className="w-full bg-slate-900/50 border border-slate-800 text-slate-300 pl-10 pr-4 py-2.5 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none appearance-none cursor-pointer hover:bg-slate-800/50 transition-colors"
                        value={filters.type}
                        onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                    >
                        <option value="all">Tüm Türler</option>
                        {assetTypes.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                </div>

                <div className="relative">
                    <Box className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                    <select
                        className="w-full bg-slate-900/50 border border-slate-800 text-slate-300 pl-10 pr-4 py-2.5 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none appearance-none cursor-pointer hover:bg-slate-800/50 transition-colors"
                        value={filters.status}
                        onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                    >
                        <option value="all">Tüm Durumlar</option>
                        {statusOptions.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                    </select>
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center p-20">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    {filteredAssets.length > 0 ? filteredAssets.map((asset) => {
                        const status = statusOptions.find(s => s.value === asset.status) || statusOptions[0];
                        const StatusIcon = status.icon;

                        return (
                            <div key={asset.id} className="bg-slate-900/50 border border-slate-800 p-5 rounded-2xl hover:border-slate-700 transition-all group relative">
                                <div className="flex justify-between items-start mb-4">
                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center bg-slate-800 text-blue-500 border border-slate-700 shadow-inner`}>
                                        <Laptop size={24} />
                                    </div>
                                    <div className="flex flex-col items-end gap-2">
                                        <span className={`text-[10px] font-bold px-2 py-1 rounded-full border flex items-center gap-1 ${status.color} ${status.bg} ${status.border}`}>
                                            <StatusIcon size={12} /> {status.label}
                                        </span>
                                        <span className="text-[10px] font-mono text-slate-500 bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
                                            {asset.assetTag}
                                        </span>
                                    </div>
                                </div>
                                <div className="space-y-1 mb-4">
                                    <h3 className="text-white font-bold truncate" title={asset.name}>{asset.name}</h3>
                                    <p className="text-xs text-slate-500">{asset.type} | {asset.model}</p>
                                </div>
                                <div className="space-y-3 pt-4 border-t border-slate-800/50">
                                    <div className="flex items-center gap-2 text-[11px] text-slate-400">
                                        <MapPin size={14} className="text-slate-500" />
                                        <span>Konum: <strong className="text-slate-300">{asset.location || '-'}</strong></span>
                                    </div>
                                    <div className="flex items-center gap-2 text-[11px] text-slate-400">
                                        <User size={14} className="text-slate-500" />
                                        <span>Zimmetli: <strong className={asset.assignedToName ? "text-emerald-400" : "text-slate-500"}>{asset.assignedToName || '-'}</strong></span>
                                    </div>
                                    <div className="flex items-center justify-between mt-4">
                                        <div className="flex items-center gap-2 text-[11px] text-slate-400">
                                            <Hash size={14} className="text-slate-500" />
                                            <span className="font-mono">{asset.serialNumber}</span>
                                        </div>
                                        <span className="text-[10px] text-slate-600">
                                            {new Date(asset.purchaseDate).toLocaleDateString('tr-TR')}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        )
                    }) : (
                        <div className="col-span-full text-center p-20 bg-slate-900/30 rounded-3xl border border-dashed border-slate-800">
                            <Tag size={48} className="text-slate-700 mx-auto mb-4" />
                            <p className="text-slate-500">
                                {searchTerm || filters.status !== 'all' || filters.type !== 'all'
                                    ? 'Arama kriterlerine uygun varlık bulunamadı.'
                                    : 'Envanterde kayıtlı varlık bulunamadı.'}
                            </p>
                        </div>
                    )}
                </div>
            )}

            {/* Create Asset Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
                    <div className="bg-slate-900 border border-slate-800 w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="flex justify-between items-center p-6 border-b border-slate-800">
                            <h2 className="text-xl font-bold text-white">Yeni Envanter Kaydı</h2>
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
                            >
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleCreateAsset} className="p-6 space-y-4">
                            {/* Status Selection */}
                            <div className="grid grid-cols-4 gap-2 mb-4">
                                {statusOptions.map((option) => (
                                    <button
                                        key={option.value}
                                        type="button"
                                        onClick={() => setNewAsset({ ...newAsset, status: option.value })}
                                        className={`flex flex-col items-center justify-center p-2 rounded-xl border transition-all ${newAsset.status === option.value
                                            ? `${option.bg} ${option.border} ${option.color} ring-1 ring-offset-0 ring-offset-slate-900`
                                            : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'
                                            }`}
                                    >
                                        <option.icon size={20} className="mb-1" />
                                        <span className="text-[10px] font-bold">{option.label}</span>
                                    </button>
                                ))}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm text-slate-400 font-medium">Varlık Etiketi</label>
                                    <input
                                        required
                                        type="text"
                                        placeholder="Örn: LAP-2024-001"
                                        className="w-full bg-slate-800 border border-slate-700 text-white px-4 py-2.5 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                                        value={newAsset.assetTag}
                                        onChange={(e) => setNewAsset({ ...newAsset, assetTag: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm text-slate-400 font-medium">Varlık Adı</label>
                                    <input
                                        required
                                        type="text"
                                        placeholder="Örn: Macbook Pro 16"
                                        className="w-full bg-slate-800 border border-slate-700 text-white px-4 py-2.5 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                                        value={newAsset.name}
                                        onChange={(e) => setNewAsset({ ...newAsset, name: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm text-slate-400 font-medium">Tür</label>
                                    <select
                                        className="w-full bg-slate-800 border border-slate-700 text-white px-4 py-2.5 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                                        value={newAsset.type}
                                        onChange={(e) => setNewAsset({ ...newAsset, type: e.target.value })}
                                    >
                                        {assetTypes.map(t => (
                                            <option key={t} value={t}>{t}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm text-slate-400 font-medium">Model</label>
                                    <input
                                        type="text"
                                        placeholder="Örn: M3 Pro 18GB"
                                        className="w-full bg-slate-800 border border-slate-700 text-white px-4 py-2.5 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                                        value={newAsset.model}
                                        onChange={(e) => setNewAsset({ ...newAsset, model: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm text-slate-400 font-medium">Seri No</label>
                                    <input
                                        required
                                        type="text"
                                        placeholder="S/N..."
                                        className="w-full bg-slate-800 border border-slate-700 text-white px-4 py-2.5 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                                        value={newAsset.serialNumber}
                                        onChange={(e) => setNewAsset({ ...newAsset, serialNumber: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm text-slate-400 font-medium">Satın Alım Tarihi</label>
                                    <input
                                        type="date"
                                        className="w-full bg-slate-800 border border-slate-700 text-white px-4 py-2.5 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                                        value={newAsset.purchaseDate}
                                        onChange={(e) => setNewAsset({ ...newAsset, purchaseDate: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2 col-span-2">
                                    <label className="text-sm text-slate-400 font-medium">Konum / Lokasyon</label>
                                    <div className="relative">
                                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
                                        <input
                                            type="text"
                                            placeholder="Örn: Ankara Ofis, Depo Raf 3, Muhasebe..."
                                            className="w-full bg-slate-800 border border-slate-700 text-white pl-10 pr-4 py-2.5 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                                            value={newAsset.location}
                                            onChange={(e) => setNewAsset({ ...newAsset, location: e.target.value })}
                                        />
                                    </div>
                                </div>

                                {newAsset.status === 1 && (
                                    <div className="space-y-2 col-span-2 animate-in fade-in slide-in-from-top-2 duration-300">
                                        <label className="text-sm text-emerald-400 font-medium">Zimmetlenecek Kişi (Ad Soyad)</label>
                                        <div className="relative">
                                            <User className="absolute left-3 top-1/2 -translate-y-1/2 text-emerald-500 w-4 h-4" />
                                            <input
                                                type="text"
                                                required={newAsset.status === 1}
                                                placeholder="Personel Adı Soyadı..."
                                                className="w-full bg-slate-800 border border-emerald-500/30 text-emerald-100 pl-10 pr-4 py-2.5 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                                                value={newAsset.assignedToName}
                                                onChange={(e) => setNewAsset({ ...newAsset, assignedToName: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                )}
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
                                    {creating ? 'Kaydediliyor...' : 'Varlığı Kaydet'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Assets;
