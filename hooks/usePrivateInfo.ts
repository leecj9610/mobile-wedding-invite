import { demoInfo, demoOrigin } from '../config/demo-info';
import { privateInfoFromEnv } from '../lib/private-info';
import { useState, useEffect } from 'react';

interface ParentInfo {
    name: string;
    phone: string;
}

interface PersonInfo {
    name: string;
    firstName: string;
    phone: string;
    parents: {
        mother?: ParentInfo;
        father?: ParentInfo;
        relation: string;
    };
}

interface AccountInfo {
    bank: string;
    name: string;
    num: string;
}

interface PrivateInfo {
    groom: PersonInfo;
    bride: PersonInfo;
    accounts: {
        groom: AccountInfo[];
        bride: AccountInfo[];
    };
    images: {
        hero: string;
        gallery: string[];
        closing: string;
    };
}

let cachedData: PrivateInfo | null = null;
let fetchPromise: Promise<PrivateInfo> | null = null;

export function usePrivateInfo() {
    const [data, setData] = useState<PrivateInfo | null>(cachedData);
    const [loading, setLoading] = useState(!cachedData);
    const [error, setError] = useState<Error | null>(null);

    useEffect(() => {
        if (cachedData) {
            setData(cachedData);
            setLoading(false);
            return;
        }

        if (fetchPromise) {
            fetchPromise
                .then((result) => {
                    setData(result);
                    setLoading(false);
                })
                .catch((err) => {
                    setError(err);
                    setLoading(false);
                });
            return;
        }

        const fetchData = async (): Promise<PrivateInfo> => {
            if (window.location.origin === demoOrigin) return demoInfo;
            try {
                const res = await fetch('/.netlify/functions/private-info');
                if (!res.ok) throw new Error('Failed to fetch private info');
                return await res.json();
            } catch (err) {
                console.warn('서버리스 함수 호출 실패(로컬 환경 등), 기본 환경변수 폴백:', err);
                return privateInfoFromEnv(import.meta.env as Record<string, string | undefined>);
            }
        };

        fetchPromise = fetchData();

        fetchPromise
            .then((result) => {
                cachedData = result;
                setData(result);
                setLoading(false);
            })
            .catch((err) => {
                setError(err);
                setLoading(false);
            })
            .finally(() => {
                fetchPromise = null;
            });
    }, []);

    return { data, loading, error };
}

export type { PrivateInfo, PersonInfo, AccountInfo };