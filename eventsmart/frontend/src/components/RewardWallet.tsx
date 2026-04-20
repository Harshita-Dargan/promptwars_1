import React, { useState } from 'react';
import { useVenueStore } from '@/store/useVenueStore';

const CATALOG = [
    { id: 1, title: 'Main Stage Fast-Track', cost: 150, icon: '🎫' },
    { id: 2, title: 'Free Burger & Fries', cost: 300, icon: '🍔' },
    { id: 3, title: 'VIP Lounge Access (1hr)', cost: 500, icon: '🌟' }
];

export const RewardWallet: React.FC = () => {
    const userPoints = useVenueStore(state => state.userPoints);
    const [isOpen, setIsOpen] = useState(false);

    if (!isOpen) {
        return (
            <button 
                onClick={() => setIsOpen(true)}
                className="absolute top-4 right-4 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full py-2 px-4 shadow-lg shadow-purple-900/40 flex items-center gap-2 border border-purple-400/30 active:scale-95 transition"
            >
                <span className="text-xl">🏆</span>
                <span className="text-white font-black">{userPoints}</span>
            </button>
        );
    }

    return (
        <div className="absolute inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex flex-col p-6 animate-fade-in">
            <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
                    <span className="text-3xl">🏆</span> Flow Rewards
                </h2>
                <button onClick={() => setIsOpen(false)} className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center text-slate-400">
                    ✕
                </button>
            </div>

            <div className="bg-gradient-to-r from-indigo-900 to-purple-900 rounded-2xl p-6 text-center border border-indigo-500/30 mb-8 shadow-inner">
                <p className="text-indigo-200 text-sm font-semibold uppercase tracking-widest mb-1">Your Balance</p>
                <p className="text-6xl font-black text-white drop-shadow-lg">{userPoints}</p>
                <p className="text-xs text-indigo-300 mt-2">Earn points by following optimal routing nudges!</p>
            </div>

            <h3 className="text-slate-100 font-bold mb-4 ml-2">Redeem Rewards</h3>
            <div className="space-y-3 overflow-y-auto">
                {CATALOG.map(item => (
                    <div key={item.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="text-3xl">{item.icon}</div>
                            <div className="font-bold text-slate-200">{item.title}</div>
                        </div>
                        <button 
                            disabled={userPoints < item.cost}
                            className={`px-4 py-2 rounded-lg font-bold transition ${
                                userPoints >= item.cost 
                                ? 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-lg shadow-indigo-900/50' 
                                : 'bg-slate-800 text-slate-600 cursor-not-allowed'
                            }`}
                        >
                            {item.cost} PTS
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};
