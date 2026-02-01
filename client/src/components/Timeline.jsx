import React from 'react';
import { motion } from 'framer-motion';
import { Clock, Plus, Edit, Trash, ArrowRight } from 'lucide-react';

const TimelineItem = ({ log, isLast }) => {
    const getIcon = () => {
        switch (log.action) {
            case 'Create': return <Plus size={16} className="text-emerald-500" />;
            case 'Update': return <Edit size={16} className="text-blue-500" />;
            case 'Delete': return <Trash size={16} className="text-rose-500" />;
            default: return <Clock size={16} className="text-slate-400" />;
        }
    };

    const formatChanges = () => {
        if (!log.newValues) return log.action;
        let newVals = {};
        let oldVals = {};

        try {
            newVals = JSON.parse(log.newValues);
            oldVals = log.oldValues ? JSON.parse(log.oldValues) : {};
        } catch (e) {
            return <span className="text-xs text-red-400">Log verisi hatalı</span>;
        }

        const ignoredKeys = [
            'Id', 'TicketId', 'TicketNumber', 'CreatedAt', 'CreatedBy', 'CreatorId',
            'UpdatedAt', 'UpdatedBy', 'IsDeleted', 'Sentiment',
            'FirstResponseTime', 'ResolutionTime', 'SLA_TargetDate', 'SLA_Status'
        ];

        const statusMap = { 1: 'Açık', 2: 'İşlemde', 3: 'Beklemede', 4: 'Kapalı' };
        const priorityMap = { 1: 'Düşük', 2: 'Orta', 3: 'Yüksek', 4: 'Kritik' };

        return Object.keys(newVals).map(key => {
            if (ignoredKeys.includes(key)) return null;
            if (oldVals[key] === newVals[key]) return null;

            let displayKey = key;
            let displayOld = oldVals[key];
            let displayNew = newVals[key];

            if (key === 'Status') {
                displayKey = 'Durum';
                displayOld = statusMap[displayOld] || displayOld;
                displayNew = statusMap[displayNew] || displayNew;
            } else if (key === 'Priority') {
                displayKey = 'Öncelik';
                displayOld = priorityMap[displayOld] || displayOld;
                displayNew = priorityMap[displayNew] || displayNew;
            } else if (key === 'AssignedToId') {
                displayKey = 'Sorumlu';
                displayOld = displayOld ? 'Eski Sorumlu' : 'Yok';
                displayNew = displayNew ? 'Yeni Sorumlu' : 'Yok';
            } else if (key === 'Title') displayKey = 'Başlık';
            else if (key === 'Description') displayKey = 'Açıklama';

            return (
                <div key={key} className="text-[11px] mt-1 text-text-muted flex items-center gap-1">
                    <span className="font-bold text-slate-300">{displayKey}:</span>
                    {oldVals[key] !== undefined && (
                        <>
                            <span className="line-through opacity-50 px-1 bg-white/5 rounded">{String(displayOld)}</span>
                            <ArrowRight size={10} className="inline mx-1 text-slate-500" />
                        </>
                    )}
                    <span className="text-blue-400 font-medium px-1 bg-blue-500/10 rounded">{String(displayNew)}</span>
                </div>
            );
        }).filter(Boolean); // Filter out nulls
    };

    const changes = formatChanges();
    if (log.action === 'Update' && (!changes || changes.length === 0)) return null; // Don't show empty updates (e.g. only SLA update)

    return (
        <div className="relative pl-8 pb-6">
            {!isLast && (
                <div className="absolute left-[11px] top-6 bottom-0 w-px bg-border-color" />
            )}
            <div className="absolute left-0 top-1 w-6 h-6 rounded-full bg-bg-surface border border-border-color flex items-center justify-center shadow-sm z-10">
                {getIcon()}
            </div>
            <div className="bg-bg-surface/30 rounded-2xl p-4 border border-border-color/50 hover:bg-bg-surface/50 transition-colors">
                <div className="flex justify-between items-start mb-2">
                    <p className="text-xs font-bold text-text-base">{log.action === 'Update' ? 'Güncelleme' : log.action === 'Create' ? 'Oluşturma' : log.action}</p>
                    <span className="text-[10px] text-text-muted font-mono">
                        {new Date(log.createdAt).toLocaleString('tr-TR')}
                    </span>
                </div>
                <div className="mt-1 pl-1 border-l-2 border-border-color">
                    {changes}
                </div>
                <div className="mt-2 text-[10px] text-slate-500 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-600"></span>
                    {log.performedBy || 'Sistem'}
                </div>
            </div>
        </div>
    );
};

const Timeline = ({ logs }) => {
    if (!logs || logs.length === 0) {
        return (
            <div className="text-center p-8 bg-bg-surface/30 rounded-3xl border border-dashed border-border-color">
                <p className="text-sm text-text-muted">Henüz aktivite kaydı bulunmuyor.</p>
            </div>
        );
    }

    return (
        <div className="py-4">
            {logs.map((log, index) => (
                <TimelineItem key={log.id} log={log} isLast={index === logs.length - 1} />
            ))}
        </div>
    );
};

export default Timeline;
