import React from 'react';
import { useT } from '../uiLang';

const Sidebar = () => {
    const t = useT();
    return (
        <div className="w-64 bg-gray-800 text-white h-full p-4">
            <div className="text-xl font-semibold mb-6">Logo</div>
            <ul>
                <li className="mb-4">
                    <a href="#" className="flex items-center space-x-2 hover:bg-gray-700 p-2 rounded">
                        <span>🏠</span>
                        <span>Home</span>
                    </a>
                </li>
                <li className="mb-4">
                    <a href="#" className="flex items-center space-x-2 hover:bg-gray-700 p-2 rounded">
                        <span>🍽️</span>
                        <span>Menu</span>
                    </a>
                </li>
                <li className="mb-4">
                    <a href="#" className="flex items-center space-x-2 hover:bg-gray-700 p-2 rounded">
                        <span>🪑</span>
                        <span>{t('Tavoli', 'Tables')}</span>
                    </a>
                </li>
                <li className="mb-4">
                    <a href="#" className="flex items-center space-x-2 hover:bg-gray-700 p-2 rounded">
                        <span>📊</span>
                        <span>{t('Statistiche', 'Statistics')}</span>
                    </a>
                </li>
            </ul>
        </div>
    );
};

export default Sidebar;
