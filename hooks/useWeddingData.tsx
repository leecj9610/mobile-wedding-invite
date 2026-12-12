import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { usePrivateInfo, PrivateInfo } from './usePrivateInfo';
import { createWeddingData } from '../data/content';

type WeddingData = ReturnType<typeof createWeddingData>;

interface WeddingDataContextType {
    weddingData: WeddingData;
    privateInfo: PrivateInfo | null;
    isJeju: boolean;
    loading: boolean;
    error: Error | null;
}

const WeddingDataContext = createContext<WeddingDataContextType | null>(null);

interface WeddingDataProviderProps {
    children: ReactNode;
}

export const WeddingDataProvider: React.FC<WeddingDataProviderProps> = ({ children }) => {
    const { data: privateInfo, loading, error } = usePrivateInfo();
    const isJeju = typeof window !== 'undefined' && window.location.pathname.startsWith('/jeju');
    const [weddingData, setWeddingData] = useState<WeddingData>(() => createWeddingData(undefined, isJeju));

    useEffect(() => {
        if (privateInfo) {
            setWeddingData(createWeddingData({
                groom: privateInfo.groom,
                bride: privateInfo.bride,
                accounts: privateInfo.accounts
            }, isJeju));
        }
    }, [privateInfo, isJeju]);

    return (
        <WeddingDataContext.Provider value={{ weddingData, privateInfo, isJeju, loading, error }}>
            {children}
        </WeddingDataContext.Provider>
    );
};

export const useWeddingData = (): WeddingDataContextType => {
    const context = useContext(WeddingDataContext);
    if (!context) {
        throw new Error('useWeddingData must be used within a WeddingDataProvider');
    }
    return context;
};