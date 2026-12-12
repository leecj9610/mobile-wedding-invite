import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface ParkingGuideModalProps {
    isOpen: boolean;
    onClose: () => void;
    imageSrc?: string;
}

const STEPS = [
    {
        step: "01",
        title: "C관 주차안내 유도선을 따라 주차",
        desc: "C관 병동 안내유도선을 따라 C관 엘리베이터 근처인 J·K·L 구역에 주차해주세요."
    },
    {
        step: "02",
        title: "C관 엘리베이터 이용",
        desc: "C관 엘리베이터를 타고 1층으로 내려주세요."
    },
    {
        step: "03",
        title: "1층에서 오른쪽 방향으로 이동",
        desc: "1층에 내려서 오른쪽을 보시면 '나가는 곳(남문)' 표시가 보여요."
    },
    {
        step: "04",
        title: "한 번 더 오른쪽을 보면 출구가 보여요",
        desc: "표시를 따라 오른쪽으로 가면 출구가 보입니다."
    },
    {
        step: "05",
        title: "출구로 나가기",
        desc: "남문 방향 출구 밖으로 나와주세요."
    },
    {
        step: "06",
        title: "길 건너기",
        desc: "출구를 나가면 바로 앞에 횡단보도가 있어요. 길을 건너주세요."
    },
    {
        step: "07",
        title: "나가서 왼쪽을 보면!",
        desc: "길을 건넌 후 왼쪽을 보시면 더뉴컨벤션이 보입니다!"
    },
    {
        step: "08",
        title: "더뉴컨벤션 웨딩홀 도착",
        desc: "약 50m쯤 거리에 더뉴컨벤션 웨딩홀이 있습니다!"
    }
];

const ParkingGuideModal: React.FC<ParkingGuideModalProps> = ({
    isOpen,
    onClose,
    imageSrc
}) => {
    const [isImageZoomed, setIsImageZoomed] = useState(false);
    const resolvedImage = imageSrc || `${import.meta.env.BASE_URL}images/parking-map.jpg`;

    const handleCloseAll = () => {
        setIsImageZoomed(false);
        onClose();
    };

    return (
        <>
            <AnimatePresence>
                {isOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        {/* 배경 딤 처리 */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={handleCloseAll}
                            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
                        />

                        {/* 메인 안내 모달 */}
                        <motion.div
                            initial={{ opacity: 0, y: 24, scale: 0.96 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 24, scale: 0.96 }}
                            transition={{ duration: 0.25 }}
                            className="relative w-full max-w-md max-h-[85vh] bg-[#f8f8f8] text-[#3c1e1e] rounded-2xl shadow-2xl overflow-hidden flex flex-col z-10 border border-[#3c1e1e]/10"
                        >
                            {/* 헤더 */}
                            <div className="px-6 py-4 bg-white border-b border-[#3c1e1e]/10 flex items-center justify-between shrink-0">
                                <div className="flex items-center gap-2">
                                    <i className="fa-solid fa-car text-sm text-[#3c1e1e]" />
                                    <h3 className="font-joseon text-base font-bold tracking-tight">
                                        이대서울병원 주차 및 도보 안내
                                    </h3>
                                </div>
                                <button
                                    onClick={handleCloseAll}
                                    className="p-1.5 rounded-full hover:bg-gray-100 text-[#3c1e1e]/60 hover:text-[#3c1e1e] transition-colors"
                                    aria-label="닫기"
                                >
                                    <i className="fa-solid fa-xmark text-base" />
                                </button>
                            </div>

                            {/* 스크롤 본문 */}
                            <div className="p-6 overflow-y-auto space-y-6 text-sm leading-relaxed break-keep">
                                {/* 상단 경로 요약 배너 */}
                                <div className="bg-white p-4 rounded-xl border border-[#3c1e1e]/10 shadow-2xs space-y-2">
                                    <p className="text-xs font-bold text-[#3c1e1e] flex items-center gap-1.5">
                                        <i className="fa-solid fa-location-dot text-xs text-rose-700 shrink-0" />
                                        <span>C관 주차안내 유도선을 따라 이동해주세요!</span>
                                    </p>
                                    <div className="text-xs bg-[#f8f8f8] p-3 rounded-lg text-[#3c1e1e]/90 font-medium leading-relaxed">
                                        <span className="font-bold text-[#3c1e1e]">경로 요약:</span> C관 J·K·L구역 주차 → C관 엘리베이터 → 1층 출구(남문) → 길 건너 왼쪽 → 더뉴컨벤션 웨딩홀
                                    </div>
                                </div>

                                {/* 단계별 오시는 길 */}
                                <div className="space-y-3">
                                    <h4 className="text-xs font-bold tracking-wider uppercase text-[#3c1e1e]/60">
                                        찾아오시는 길 (단계별 안내)
                                    </h4>
                                    <div className="space-y-2.5">
                                        {STEPS.map((item) => (
                                            <div
                                                key={item.step}
                                                className="bg-white p-3.5 rounded-xl border border-[#3c1e1e]/10 flex gap-3 items-start"
                                            >
                                                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#3c1e1e] text-white shrink-0 mt-0.5">
                                                    {item.step}
                                                </span>
                                                <div className="space-y-0.5">
                                                    <p className="font-bold text-[#3c1e1e] text-[13px]">
                                                        {item.title}
                                                    </p>
                                                    <p className="text-xs text-[#3c1e1e]/75">
                                                        {item.desc}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* 만차 시 주의사항 */}
                                <div className="bg-amber-50/80 border border-amber-200/80 rounded-xl p-4 space-y-3">
                                    <div className="flex items-center gap-1.5 text-amber-900 font-bold text-[13px]">
                                        <i className="fa-solid fa-triangle-exclamation text-sm text-amber-600 shrink-0" />
                                        <span>만차 시 '이대서울병원' 주차장 이용 안내</span>
                                    </div>
                                    <p className="text-xs text-amber-950/80">
                                        본 건물 주차장이 만차일 경우, 근처 이대서울병원 주차장을 이용해 주세요! 아래 주의사항을 꼭 확인 부탁드립니다.
                                    </p>

                                    <div className="space-y-2.5 text-xs text-[#3c1e1e]/90 bg-white/90 p-3.5 rounded-lg border border-amber-200/60">
                                        <div>
                                            <p className="font-bold text-[#3c1e1e]">① 이대서울병원 주차</p>
                                            <p className="text-[#3c1e1e]/80 mt-0.5">
                                                건물 주차장 만차 시, 주차 안내원의 안내에 따라 이대서울병원 주차장을 이용해 주세요.
                                            </p>
                                            <p className="mt-1 inline-block bg-gray-100 px-2 py-1 rounded text-[11px] font-medium text-[#3c1e1e]">
                                                주차 요금: 2시간 무료 / 30분(기본) 3,000원 / 이후 10분당 1,000원
                                            </p>
                                        </div>

                                        <div className="pt-2 border-t border-gray-100">
                                            <p className="font-bold text-[#3c1e1e]">② 식장 오시는 길</p>
                                            <p className="text-[#3c1e1e]/80 mt-0.5">
                                                이대서울병원 C관 병동 안내 유도선을 따라 주차 후 C관 엘리베이터 이용 → 1층 남문 방향 출구로 나오셔서 식장으로 이동
                                            </p>
                                        </div>

                                        <div className="pt-2 border-t border-gray-100">
                                            <p className="font-bold text-[#3c1e1e]">③ 셀프 주차 등록 안내</p>
                                            <p className="text-[#3c1e1e]/80 mt-0.5">
                                                이대서울병원 주차 시, <span className="font-bold underline decoration-amber-400">1층·2층·5층에 비치된 태블릿</span>으로 셀프 주차 등록 후 출차해 주세요.
                                            </p>
                                        </div>
                                    </div>

                                    <p className="text-center text-xs font-bold text-[#3c1e1e]">
                                        혼잡할 수 있으니 여유 있게 도착해 주세요
                                    </p>
                                </div>

                                {/* 약도 이미지 (클릭 시 확대) */}
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-bold text-[#3c1e1e]/70">이동 경로 약도</span>
                                        <span className="text-[11px] text-[#3c1e1e]/50 flex items-center gap-1">
                                            <i className="fa-solid fa-magnifying-glass-plus text-xs" />
                                            <span>터치하여 크게 보기</span>
                                        </span>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setIsImageZoomed(true)}
                                        className="group relative w-full overflow-hidden rounded-xl border border-[#3c1e1e]/15 bg-white shadow-2xs focus:outline-hidden"
                                    >
                                        <img
                                            src={resolvedImage}
                                            alt="이대서울병원 주차 후 더뉴컨벤션 웨딩홀 이동 경로 약도"
                                            className="w-full h-auto object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                                        />
                                        <div className="absolute bottom-2.5 right-2.5 bg-black/65 text-white text-[11px] px-2.5 py-1 rounded-full flex items-center gap-1">
                                            <i className="fa-solid fa-magnifying-glass-plus text-xs" />
                                            <span>확대</span>
                                        </div>
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* 이미지 전체 화면 확대(라이트박스) 오버레이 */}
            <AnimatePresence>
                {isOpen && isImageZoomed && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[9999] bg-black/90 flex flex-col items-center justify-center p-4"
                        onClick={() => setIsImageZoomed(false)}
                    >
                        <div className="w-full max-w-2xl flex items-center justify-between text-white/80 text-xs mb-3 px-1">
                            <span>핀치 줌(두 손가락 확대)으로 세부 경로를 확인하실 수 있습니다</span>
                            <button
                                type="button"
                                onClick={() => setIsImageZoomed(false)}
                                className="flex items-center gap-1 bg-white/15 hover:bg-white/25 text-white px-3 py-1.5 rounded-full transition-colors"
                            >
                                <i className="fa-solid fa-magnifying-glass-minus text-xs" />
                                <span>축소</span>
                            </button>
                        </div>
                        <div
                            data-allow-pinch="true"
                            className="w-full max-w-2xl max-h-[82vh] overflow-auto rounded-xl bg-white p-1"
                            style={{ touchAction: 'pinch-zoom pan-x pan-y' }}
                            onClick={(e) => e.stopPropagation()}
                            onTouchStart={(e) => e.stopPropagation()}
                            onTouchMove={(e) => e.stopPropagation()}
                        >
                            <img
                                data-allow-pinch="true"
                                src={resolvedImage}
                                alt="이대서울병원 주차 이동 경로 확대"
                                className="w-full h-auto object-contain select-all"
                                style={{ touchAction: 'pinch-zoom pan-x pan-y' }}
                            />
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};

export default ParkingGuideModal;