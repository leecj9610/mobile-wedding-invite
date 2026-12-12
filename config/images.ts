/**
 * [NEW] 이미지 URL 설정 파일
 * 
 * Cloudinary 등 외부 호스팅된 이미지 URL을 관리합니다.
 * 템플릿 사용자는 이 파일의 URL을 자신의 이미지로 교체하면 됩니다.
 * 
 * @author gayul.kim
 * @since 2026-01-31
 */

export const imageUrls: Record<string, string> = {
    // [NEW] 데모 포트폴리오를 위한 생성형 AI 웨딩 일러스트
    // 갤러리 이미지 (wedding-01 ~ wedding-15)
    'wedding-01': '/images/hero.jpg',
    'wedding-02': '/images/gallery1.jpg',
    'wedding-03': '/images/gallery2.jpg',
    'wedding-04': '/images/groom.jpg',
    'wedding-05': '/images/bride.jpg',
    'wedding-06': '/images/hero.jpg',
    'wedding-07': '/images/gallery1.jpg',
    'wedding-08': '/images/gallery2.jpg',
    'wedding-09': '/images/groom.jpg',
    'wedding-10': '/images/bride.jpg',
    'wedding-11': '/images/hero.jpg',
    'wedding-12': '/images/gallery1.jpg',
    'wedding-13': '/images/gallery2.jpg',
    'wedding-14': '/images/groom.jpg',
    'wedding-15': '/images/bride.jpg',

	// 특별 용도 이미지
	'wedding-81':  '/images/closing_band_row.jpg',     // 엔딩(Closing) 섹션 사진
	'wedding-98':  '/images/bride.jpg',    // 두 사람의 이야기 - 오른쪽 사진 (신부)
	'wedding-99':  '/images/groom.jpg',    // 두 사람의 이야기 - 왼쪽 사진 (신랑)
	'wedding-100': '/images/hero.jpg',     // 메인 첫 화면(Hero) 배경 사진
	'wedding-101': '/images/gallery1.jpg',

    // 카카오톡 공유 카드 썸네일
    // 절대 URL을 넣으면 그대로 쓰고, 상대 경로면 배포 도메인을 앞에 붙입니다.
    'share': '/images/hero.jpg',

    // 지도/네비게이션 아이콘 (유지)
    'navermap': 'https://res.cloudinary.com/my-wedding/image/upload/v1769862798/fb1eryzvitquqzhyt6gd.webp',
    'kakaonav': 'https://res.cloudinary.com/my-wedding/image/upload/v1769862798/dlpysmc0dxdem3wzstyo.png',
    'tmap': 'https://res.cloudinary.com/my-wedding/image/upload/v1769862799/unkmaoxvzuylibid2bdw.svg',

    // 은행 아이콘 (유지)
    'webank': 'https://res.cloudinary.com/my-wedding/image/upload/v1769862799/pwcwtfp3ezzid5meynn7.png',
    'ibkbank': 'https://res.cloudinary.com/my-wedding/image/upload/v1769862798/zqyqaqwwgrsoccqjmtcj.svg',
    'kakaobank': 'https://res.cloudinary.com/my-wedding/image/upload/v1769862798/qcdvn6jbkw4laudneevy.jpg',
};
