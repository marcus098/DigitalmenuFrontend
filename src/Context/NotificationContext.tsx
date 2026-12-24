import React, { createContext, useCallback, useContext, useState } from 'react';

interface Notification {
    message: string;
    type: 'success' | 'error' | 'info' | 'warning';
}

interface NotificationContextType {
    notifications: Notification[];
    addNotification: (notification: Notification) => void;
    removeNotification: (notification: Notification) => void;
}

// Usa React.PropsWithChildren per includere children nel tipo
const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<React.PropsWithChildren<{}>> = ({ children }) => {
    const [notifications, setNotifications] = useState<Notification[]>([]);

    // Funzioni stabili: alcune pagine ricaricano i dati quando cambiano, e un nuovo ordine non deve azzerare un modulo aperto
    const addNotification = useCallback((notification: Notification) => {
        // Evita toast duplicati identici (es. errore 403 mostrato sia dalla pagina sia dal banner di supporto):
        // quello nuovo prende il posto del vecchio e il suo tempo riparte
        setNotifications((prev) => [
            ...prev.filter((n) => n.message !== notification.message || n.type !== notification.type),
            notification,
        ]);
        console.log(notification)
    }, []);

    const removeNotification = useCallback((notification: Notification) => {
        setNotifications((prev) => prev.filter((n) => n !== notification));
    }, []);

    return (
        <NotificationContext.Provider value={{ notifications, addNotification, removeNotification }}>
            {children}
        </NotificationContext.Provider>
    );
};

export const useNotification = (): NotificationContextType => {
    const context = useContext(NotificationContext);
    if (!context) {
        throw new Error('useNotification must be used within a NotificationProvider');
    }
    return context;
};
