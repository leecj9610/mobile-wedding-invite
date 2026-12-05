import { useState } from 'react';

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

const MY_WEDDING_INFO: PrivateInfo = {
    groom: {
        name: '이창준',
        firstName: '창준',
        phone: '010-6384-7433',
        parents: {
            father: { name: '이부영', phone: '010-2374-4988' },
            mother: { name: '권현주', phone: '010-2432-7433' },
            relation: '장남'
        }
    },
    bride: {
        name: '오로지',
        firstName: '로지',
        phone: '010-5096-0585',
        parents: {
            father: { name: '오정훈', phone: '010-3697-0585' },
            mother: { name: '홍애자', phone: '010-4048-0585' },
            relation: '장녀'
        }
    },
    accounts: {
        groom: [
            { bank: '국민은행', name: '신랑 아버님 이부영', num: '603102-01-020154' },
            { bank: '국민은행', name: '신랑 어머님 권현주', num: '603102-01-020167' },
            { bank: '국민은행', name: '신랑 이창준', num: '603102-01-171647' }
        ].filter(acc => acc.num !== ''),
        bride: [
			{ bank: '국민은행', name: '신부 아버님 오정훈', num: '927001-00-005611' },
            { bank: '농협은행', name: '신부 어머님 홍애자', num: '302-1419-9252-21' },
            { bank: '하나은행', name: '신부 오로지', num: '372-910342-01107' }
        ].filter(acc => acc.num !== '')
    },
    images: {
        hero: '',
        gallery: [],
        closing: ''
    }
};

export function usePrivateInfo() {
    const [data] = useState<PrivateInfo | null>(MY_WEDDING_INFO);
    return { data, loading: false, error: null };
}

export type { PrivateInfo, PersonInfo, AccountInfo };