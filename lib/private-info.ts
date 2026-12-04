export function privateInfoFromEnv(env: Record<string, string | undefined>) {
    return {
        groom: {
            name: env.PRIVATE_GROOM_NAME || '신랑',
            firstName: env.PRIVATE_GROOM_FIRST_NAME || '신랑',
            phone: env.PRIVATE_GROOM_PHONE || '010-****-****',
            parents: {
                father: {
                    name: env.PRIVATE_GROOM_FATHER_NAME || '',
                    phone: env.PRIVATE_GROOM_FATHER_PHONE || ''
                },
                mother: {
                    name: env.PRIVATE_GROOM_MOTHER_NAME || '',
                    phone: env.PRIVATE_GROOM_MOTHER_PHONE || ''
                },
                relation: '아들'
            }
        },
        bride: {
            name: env.PRIVATE_BRIDE_NAME || '신부',
            firstName: env.PRIVATE_BRIDE_FIRST_NAME || '신부',
            phone: env.PRIVATE_BRIDE_PHONE || '010-****-****',
            parents: {
                father: {
                    name: env.PRIVATE_BRIDE_FATHER_NAME || '',
                    phone: env.PRIVATE_BRIDE_FATHER_PHONE || ''
                },
                mother: {
                    name: env.PRIVATE_BRIDE_MOTHER_NAME || '',
                    phone: env.PRIVATE_BRIDE_MOTHER_PHONE || ''
                },
                relation: '딸'
            }
        },
        accounts: {
            groom: [
                {
                    bank: env.PRIVATE_GROOM_FATHER_BANK || '',
                    name: env.PRIVATE_GROOM_FATHER_NAME || '',
                    num: env.PRIVATE_GROOM_FATHER_ACCOUNT || ''
                },
                {
                    bank: env.PRIVATE_GROOM_MOTHER_BANK || '',
                    name: env.PRIVATE_GROOM_MOTHER_NAME || '',
                    num: env.PRIVATE_GROOM_MOTHER_ACCOUNT || ''
                },
                {
                    bank: env.PRIVATE_GROOM_BANK || '',
                    name: env.PRIVATE_GROOM_NAME || '',
                    num: env.PRIVATE_GROOM_ACCOUNT || ''
                }
            ].filter(acc => acc.num && acc.num !== '계좌번호'),
            bride: [
                {
                    bank: env.PRIVATE_BRIDE_FATHER_BANK || '',
                    name: env.PRIVATE_BRIDE_FATHER_NAME || '',
                    num: env.PRIVATE_BRIDE_FATHER_ACCOUNT || ''
                },
                {
                    bank: env.PRIVATE_BRIDE_MOTHER_BANK || '',
                    name: env.PRIVATE_BRIDE_MOTHER_NAME || '',
                    num: env.PRIVATE_BRIDE_MOTHER_ACCOUNT || ''
                },
                {
                    bank: env.PRIVATE_BRIDE_BANK || '',
                    name: env.PRIVATE_BRIDE_NAME || '',
                    num: env.PRIVATE_BRIDE_ACCOUNT || ''
                }
            ].filter(acc => acc.num && acc.num !== '계좌번호')
        },
        images: {
            hero: env.PRIVATE_IMAGE_HERO || '',
            gallery: [
                env.PRIVATE_IMAGE_GALLERY_1 || '',
                env.PRIVATE_IMAGE_GALLERY_2 || '',
                env.PRIVATE_IMAGE_GALLERY_3 || '',
                env.PRIVATE_IMAGE_GALLERY_4 || '',
                env.PRIVATE_IMAGE_GALLERY_5 || '',
                env.PRIVATE_IMAGE_GALLERY_6 || '',
                env.PRIVATE_IMAGE_GALLERY_7 || '',
                env.PRIVATE_IMAGE_GALLERY_8 || '',
                env.PRIVATE_IMAGE_GALLERY_9 || '',
                env.PRIVATE_IMAGE_GALLERY_10 || ''
            ].filter(url => url !== ''),
            closing: env.PRIVATE_IMAGE_CLOSING || ''
        }
    };
}