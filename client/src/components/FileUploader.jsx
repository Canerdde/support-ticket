import React, { useState, useRef } from 'react';
import { Upload, X, FileText, CheckCircle, Loader2, AlertCircle } from 'lucide-react';
import api from '../services/api';

const FileUploader = ({ ticketId, onUploadComplete }) => {
    const [dragActive, setDragActive] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState(null);
    const inputRef = useRef(null);

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleUpload(e.dataTransfer.files[0]);
        }
    };

    const handleChange = (e) => {
        e.preventDefault();
        if (e.target.files && e.target.files[0]) {
            handleUpload(e.target.files[0]);
        }
    };

    const handleUpload = async (file) => {
        if (!file) return;

        // Simple validation
        if (file.size > 10 * 1024 * 1024) { // 10MB limit
            setError("Dosya boyutu 10MB'dan küçük olmalıdır.");
            return;
        }

        setUploading(true);
        setError(null);

        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await api.post(`/Attachment/ticket/${ticketId}`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            if (onUploadComplete) onUploadComplete(response.data);
        } catch (err) {
            console.error(err);
            setError("Yükleme başarısız oldu. Lütfen tekrar deneyin.");
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="w-full">
            <div
                className={`relative border-2 border-dashed rounded-xl p-6 transition-all text-center ${dragActive ? 'border-blue-500 bg-blue-500/10' : 'border-slate-700 hover:border-slate-600 bg-slate-800/30'
                    }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
            >
                <input
                    ref={inputRef}
                    type="file"
                    className="hidden"
                    onChange={handleChange}
                // accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.txt" // Optional constraints
                />

                {uploading ? (
                    <div className="flex flex-col items-center justify-center py-2">
                        <Loader2 className="w-8 h-8 text-blue-500 animate-spin mb-2" />
                        <p className="text-sm text-slate-400">Yükleniyor...</p>
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-2 cursor-pointer" onClick={() => inputRef.current?.click()}>
                        <Upload className={`w-8 h-8 mb-3 ${dragActive ? 'text-blue-500' : 'text-slate-500'}`} />
                        <p className="text-sm font-medium text-slate-300">
                            Dosyayı buraya sürükleyin veya <span className="text-blue-400 hover:underline">seçmek için tıklayın</span>
                        </p>
                        <p className="text-xs text-slate-500 mt-1">Maksimum 10MB (Resim, PDF, Log)</p>
                    </div>
                )}

                {dragActive && (
                    <div className="absolute inset-0 z-10 bg-blue-500/10 rounded-xl pointer-events-none" />
                )}
            </div>

            {error && (
                <div className="mt-3 flex items-center gap-2 text-rose-400 text-sm bg-rose-500/10 p-3 rounded-lg border border-rose-500/20">
                    <AlertCircle size={16} />
                    {error}
                </div>
            )}
        </div>
    );
};

export default FileUploader;
