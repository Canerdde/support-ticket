import React, { useState } from 'react';
import {
    DndContext,
    useSensor,
    useSensors,
    PointerSensor,
    KeyboardSensor,
    closestCorners,
    DragOverlay,
    defaultDropAnimationSideEffects,
} from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { AlertCircle, Clock, User, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const KanbanItem = ({ ticket, id }) => {
    const navigate = useNavigate();
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging
    } = useSortable({ id });

    const style = {
        transform: CSS.Translate.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    };

    const priorityColors = {
        1: 'bg-slate-500/10 text-slate-400',
        2: 'bg-blue-500/10 text-blue-400',
        3: 'bg-amber-500/10 text-amber-500',
        4: 'bg-red-500/10 text-red-500',
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...listeners}
            onClick={() => navigate(`/tickets/${ticket.id}`)}
            className="bg-bg-base border border-border-color p-4 rounded-2xl shadow-sm hover:border-primary-500/50 transition-all cursor-grab active:cursor-grabbing group"
        >
            <div className="flex justify-between items-start mb-2">
                <span className="text-[10px] font-mono text-primary-500">{ticket.ticketNumber}</span>
                <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${priorityColors[ticket.priority]}`}>
                    {ticket.priority === 4 ? 'Kritik' : ticket.priority === 3 ? 'Yüksek' : 'Normal'}
                </span>
            </div>
            <h4 className="text-sm font-semibold text-text-base line-clamp-2 group-hover:text-primary-500 transition-colors mb-3">
                {ticket.title}
            </h4>
            <div className="flex items-center justify-between mt-auto pt-3 border-t border-border-color/50">
                <div className="flex items-center gap-1.5 text-text-muted">
                    <div className="w-5 h-5 rounded-full bg-primary-500/10 flex items-center justify-center text-[8px] font-bold text-primary-500">
                        {ticket.createdByFullName?.split(' ').map(n => n[0]).join('')}
                    </div>
                    <span className="text-[10px] truncate max-w-[80px]">{ticket.createdByFullName}</span>
                </div>
                <div className="flex items-center gap-1 text-[10px] text-text-muted">
                    <Clock size={10} />
                    {new Date(ticket.createdAt).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })}
                </div>
            </div>
        </div>
    );
};

const KanbanColumn = ({ id, title, tickets, colorClass }) => {
    const { setNodeRef } = useSortable({ id });

    return (
        <div className="flex flex-col w-full min-h-[500px] bg-bg-surface/30 rounded-3xl border border-border-color/50 overflow-hidden">
            <div className={`p-4 border-b border-border-color/50 flex justify-between items-center ${colorClass}`}>
                <h3 className="font-bold text-sm uppercase tracking-wider flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${colorClass.split(' ')[1]}`} />
                    {title}
                </h3>
                <span className="bg-bg-base px-2 py-0.5 rounded-full text-[10px] font-bold border border-border-color">
                    {tickets.length}
                </span>
            </div>
            <div
                ref={setNodeRef}
                className="flex-1 p-3 space-y-3 overflow-y-auto max-h-[calc(100vh-350px)]"
            >
                <SortableContext id={id} items={tickets.map(t => t.id)} strategy={verticalListSortingStrategy}>
                    {tickets.map((ticket) => (
                        <KanbanItem key={ticket.id} id={ticket.id} ticket={ticket} />
                    ))}
                </SortableContext>
                {tickets.length === 0 && (
                    <div className="h-32 border-2 border-dashed border-border-color/30 rounded-2xl flex items-center justify-center">
                        <p className="text-[11px] text-text-muted italic">Boş</p>
                    </div>
                )}
            </div>
        </div>
    );
};

const KanbanView = ({ tickets, onStatusChange }) => {
    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
    );

    const columns = {
        1: { title: 'Açık', color: 'text-blue-500 bg-blue-500/5', tickets: tickets.filter(t => t.status === 1) },
        2: { title: 'İşlemde', color: 'text-amber-500 bg-amber-500/5', tickets: tickets.filter(t => t.status === 2) },
        3: { title: 'Beklemede', color: 'text-purple-500 bg-purple-500/5', tickets: tickets.filter(t => t.status === 3) },
        4: { title: 'Kapalı', color: 'text-emerald-500 bg-emerald-500/5', tickets: tickets.filter(t => t.status === 4) },
    };

    const handleDragEnd = (event) => {
        const { active, over } = event;
        if (!over) return;

        const activeId = active.id;
        const overId = over.id;

        // Find which column the ticket was dropped into
        // OverId might be a ticket ID or a column ID
        let newStatus = null;
        if ([1, 2, 3, 4].includes(Number(overId))) {
            newStatus = Number(overId);
        } else {
            const overTicket = tickets.find(t => t.id === overId);
            if (overTicket) newStatus = overTicket.status;
        }

        const activeTicket = tickets.find(t => t.id === activeId);
        if (activeTicket && newStatus && activeTicket.status !== newStatus) {
            onStatusChange(activeId, newStatus);
        }
    };

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragEnd={handleDragEnd}
        >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {Object.entries(columns).map(([id, col]) => (
                    <KanbanColumn
                        key={id}
                        id={Number(id)}
                        title={col.title}
                        tickets={col.tickets}
                        colorClass={col.color}
                    />
                ))}
            </div>
        </DndContext>
    );
};

export default KanbanView;
