import React, { useEffect } from 'react';
import { useNotification } from "../Context/NotificationContext";
import { useT } from "../uiLang";

const NotificationDisplay: React.FC = () => {
    const { notifications, removeNotification } = useNotification();
    const t = useT();

    useEffect(() => {
        // 6 secondi per ogni messaggio. Il timer toglie il suo messaggio, non una posizione: altrimenti
        // quello di un messaggio già sparito porta via il successivo appena comparso
        notifications.forEach((notification) => {
            setTimeout(() => removeNotification(notification), 6000);
        });
    }, [notifications, removeNotification]);

    // Contenitore vuoto: niente nodo, altrimenti il riquadro fisso (p-6) blocca i tocchi in alto a destra.
    if (notifications.length === 0) return null;

    return (
        <div className="fixed top-10 right-0 p-6 space-y-4 z-50 pointer-events-none">
            {notifications.map((notification, index) => (
                <div
                    key={index}
                    className={`pointer-events-auto transition-transform transform p-4 rounded-md shadow-lg text-white max-w-xs w-full ${
                        notification.type === 'success'
                            ? 'bg-green-500'
                            : notification.type === 'error'
                                ? 'bg-red-500'
                                : notification.type === 'info'
                                    ? 'bg-blue-500'
                                    : 'bg-yellow-500'
                    }`}
                    style={{
                        animation: 'fadeIn 0.5s ease-out',
                        transition: 'transform 0.3s ease, opacity 0.3s ease',
                    }}
                >
                    <div className="flex justify-between">
                        <span>{notification.message}</span>
                        {/* Optionally you can add a close button */}
                        <button
                            onClick={() => removeNotification(notification)}
                            aria-label={t('Chiudi', 'Close')}
                            className="ml-4 text-white hover:text-gray-200"
                        >
                            &#10005;
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default NotificationDisplay;
