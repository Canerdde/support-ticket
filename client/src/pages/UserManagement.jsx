import { useState, useEffect } from 'react';
import api from '../services/api';
import { User, Shield, Edit2, Check, X, Search } from 'lucide-react';

const UserManagement = () => {
    const [users, setUsers] = useState([]);
    const [roles, setRoles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingId, setEditingId] = useState(null);
    const [editForm, setEditForm] = useState({ firstName: '', lastName: '', roleId: '' });
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [usersRes, rolesRes] = await Promise.all([
                api.get('/users'),
                api.get('/users/roles')
            ]);
            setUsers(usersRes.data);
            setRoles(rolesRes.data);
        } catch (error) {
            console.error('Veri çekme hatası:', error);
        } finally {
            setLoading(false);
        }
    };

    const startEdit = (user) => {
        setEditingId(user.id);
        setEditForm({
            firstName: user.firstName,
            lastName: user.lastName,
            roleId: user.roleId
        });
    };

    const handleUpdate = async (id) => {
        try {
            await api.put(`/users/${id}`, editForm);
            setEditingId(null);
            fetchData();
        } catch (error) {
            alert('Güncelleme hatası!');
        }
    };

    const filteredUsers = users.filter(u =>
        `${u.firstName} ${u.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return <div className="p-8 text-white">Yükleniyor...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                    <Shield className="text-blue-500" /> Kullanıcı Yönetimi
                </h1>
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                    <input
                        type="text"
                        placeholder="Kullanıcı ara..."
                        className="bg-slate-800/50 border border-slate-700 text-white pl-10 pr-4 py-2 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none w-64"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className="bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden backdrop-blur-sm">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-800/50 text-slate-400 text-sm font-medium uppercase tracking-wider">
                            <th className="px-6 py-4">Kullanıcı</th>
                            <th className="px-6 py-4">Email</th>
                            <th className="px-6 py-4">Rol</th>
                            <th className="px-6 py-4">Kayıt Tarihi</th>
                            <th className="px-6 py-4 text-right">İşlemler</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                        {filteredUsers.map((user) => (
                            <tr key={user.id} className="hover:bg-blue-500/5 transition-colors group">
                                <td className="px-6 py-4">
                                    {editingId === user.id ? (
                                        <div className="flex gap-2">
                                            <input
                                                className="bg-slate-800 border border-slate-700 text-white px-2 py-1 rounded w-24"
                                                value={editForm.firstName}
                                                onChange={(e) => setEditForm({ ...editForm, firstName: e.target.value })}
                                            />
                                            <input
                                                className="bg-slate-800 border border-slate-700 text-white px-2 py-1 rounded w-24"
                                                value={editForm.lastName}
                                                onChange={(e) => setEditForm({ ...editForm, lastName: e.target.value })}
                                            />
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-blue-400">
                                                <User size={16} />
                                            </div>
                                            <span className="text-white font-medium">{user.firstName} {user.lastName}</span>
                                        </div>
                                    )}
                                </td>
                                <td className="px-6 py-4 text-slate-300">{user.email}</td>
                                <td className="px-6 py-4">
                                    {editingId === user.id ? (
                                        <select
                                            className="bg-slate-800 border border-slate-700 text-white px-2 py-1 rounded outline-none focus:ring-2 focus:ring-blue-500"
                                            value={editForm.roleId}
                                            onChange={(e) => setEditForm({ ...editForm, roleId: e.target.value })}
                                        >
                                            {roles.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                                        </select>
                                    ) : (
                                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${user.role === 'Admin' ? 'bg-red-500/10 text-red-500 border border-red-500/20' :
                                                user.role === 'ITPersonnel' ? 'bg-blue-500/10 text-blue-500 border border-blue-500/20' :
                                                    'bg-slate-500/10 text-slate-400 border border-slate-400/20'
                                            }`}>
                                            {user.role}
                                        </span>
                                    )}
                                </td>
                                <td className="px-6 py-4 text-slate-400 text-sm">
                                    {new Date(user.createdAt).toLocaleDateString('tr-TR')}
                                </td>
                                <td className="px-6 py-4 text-right">
                                    {editingId === user.id ? (
                                        <div className="flex justify-end gap-2">
                                            <button onClick={() => handleUpdate(user.id)} className="p-2 bg-green-500/10 text-green-500 rounded-lg hover:bg-green-500/20">
                                                <Check size={18} />
                                            </button>
                                            <button onClick={() => setEditingId(null)} className="p-2 bg-red-500/10 text-red-500 rounded-lg hover:bg-red-500/20">
                                                <X size={18} />
                                            </button>
                                        </div>
                                    ) : (
                                        <button
                                            onClick={() => startEdit(user)}
                                            className="p-2 text-slate-400 hover:text-blue-500 hover:bg-blue-500/10 rounded-lg transition-all"
                                        >
                                            <Edit2 size={18} />
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default UserManagement;
