import React, { useState, useEffect } from 'react';
import { Timer, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';

const SLAIndicator = ({ targetDate, status, resolutionTime }) => {
    const [timeLeft, setTimeLeft] = useState('');
    const [isUrgent, setIsUrgent] = useState(false);

    useEffect(() => {
        const calculateTime = () => {
            if (resolutionTime || status === 4) { // SLAStatus.Completed = 4
                setTimeLeft('Tamamlandı');
                return;
            }

            const now = new Date();
            const target = new Date(targetDate);
            const diff = target - now;

            if (diff <= 0) {
                setTimeLeft('Süre Doldu');
                setIsUrgent(true);
                return;
            }

            const hours = Math.floor(diff / (1000 * 60 * 60));
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

            if (hours === 0 && minutes < 30) setIsUrgent(true);

            setTimeLeft(`${hours}s ${minutes}dk`);
        };

        calculateTime();
        const timer = setInterval(calculateTime, 60000); // Update every minute
        return () => clearInterval(timer);
    }, [targetDate, status, resolutionTime]);

    const getStatusStyles = () => {
        switch (status) {
            case 1: // Healthy
                return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
            case 2: // Warning
                return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
            case 3: // Breached
                return 'bg-red-500/10 text-red-400 border-red-500/20';
            case 4: // Completed
                return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
            default:
                return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
        }
    };

    const getIcon = () => {
        switch (status) {
            case 4: return <CheckCircle size={14} />;
            case 3: return <XCircle size={14} />;
            case 2: return <AlertTriangle size={14} className={isUrgent ? 'animate-pulse' : ''} />;
            default: return <Timer size={14} className={isUrgent ? 'animate-pulse text-red-500' : ''} />;
        }
    };

    return (
        <div className={`inline-flex items-center space-x-2 px-2.5 py-1 rounded-full border text-xs font-medium ${getStatusStyles()}`}>
            {getIcon()}
            <span>{timeLeft}</span>
        </div>
    );
};

export default SLAIndicator;
