import { demoInfo, demoOrigin } from '../config/demo-info';
import { siteConfig, uiText } from '../config';
import { siteConfigJeju } from '../config/site-jeju';

const defaultPersonInfo = {
    groom: {
        name: "신랑",
        firstName: "신랑",
        phone: "010-****-****",
        parents: {
            father: { name: "", phone: "" },
            mother: { name: "", phone: "" },
            relation: "아들"
        }
    },
    bride: {
        name: "신부",
        firstName: "신부",
        phone: "010-****-****",
        parents: {
            father: { name: "", phone: "" },
            mother: { name: "", phone: "" },
            relation: "딸"
        }
    }
};

const defaultAccounts = {
    groom: [
        { bank: '은행', name: '이름', num: '****************' }
    ],
    bride: [
        { bank: '은행', name: '이름', num: '****************' }
    ]
};

export const createWeddingData = (
    privateInfo?: {
        groom: {
            name: string;
            firstName: string;
            phone: string;
            parents: {
                father?: { name: string; phone: string };
                mother?: { name: string; phone: string };
                relation: string;
            };
        };
        bride: {
            name: string;
            firstName: string;
            phone: string;
            parents: {
                father?: { name: string; phone: string };
                mother?: { name: string; phone: string };
                relation: string;
            };
        };
        accounts: typeof defaultAccounts;
    },
    isJeju: boolean = false
) => {
    const activeSite = isJeju ? siteConfigJeju : siteConfig;
    const personInfo = privateInfo || defaultPersonInfo;
    const accounts = privateInfo?.accounts || defaultAccounts;

    return {
        common: {
            groom: personInfo.groom,
            bride: personInfo.bride,
            date: activeSite.date,
            location: activeSite.location
        },
        opening: {
            text: activeSite.greeting.opening
        },
        hero: {
            label: uiText.hero.label,
            scrollDown: uiText.hero.scrollDown,
            title: {
                groom: personInfo.groom.name,
                bride: personInfo.bride.name,
                connector: uiText.hero.connector
            }
        },
        intro: {
            label: uiText.intro.label,
            title: uiText.intro.title,
            mainText: activeSite.greeting.main,
            contactButton: uiText.intro.contactButton,
            modal: uiText.intro.modal
        },
        profiles: {
            label: uiText.profiles.label,
            title: uiText.profiles.title,
            subtitle: uiText.profiles.subtitle,
            button: uiText.profiles.button,
            interviews: activeSite.interviews
        },
        gallery: uiText.gallery,
        location: {
            label: uiText.location.label,
            title: uiText.location.title,
            venueTitle: uiText.location.venueTitle,
            copyButton: uiText.location.copyButton,
            navigation: uiText.location.navigation,
            transport: activeSite.transport
        },
        rsvp: uiText.rsvp,
        gift: {
            ...uiText.gift,
            accounts: accounts
        },
        guestbook: uiText.guestbook,
        closing: {
            text: activeSite.greeting.closing,
            image: 'wedding-81'
        },
        share: {
            kakao: {
                title: isJeju
                    ? `${personInfo.groom.name} ♥ ${personInfo.bride.name} 제주 피로연에 초대합니다`
                    : `${personInfo.groom.name} ♥ ${personInfo.bride.name} 결혼식에 초대합니다`,
                description: `${activeSite.date.full}\n${activeSite.location.name} ${activeSite.location.hall}`,
                button: uiText.share.kakao.button,
                alert: uiText.share.kakao.alert
            }
        },
        footer: activeSite.footer
    };
};

const isDemo = typeof window !== 'undefined' && window.location.origin === demoOrigin;
const isJejuPath = typeof window !== 'undefined' && window.location.pathname.startsWith('/jeju');
export const weddingData = createWeddingData(isDemo ? demoInfo : undefined, isJejuPath);