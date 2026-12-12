import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { motion, AnimatePresence, useMotionValue } from 'framer-motion';
import { useModalBackHandler } from '@/hooks/useModalBackHandler';
import { getOurPhotoUrls } from '@/lib/ourPhotoLoader';
import { weddingData } from '@/data/content';

type PhotoOrientation = 'portrait' | 'landscape';

interface PhotoMeta {
    width: number;
    height: number;
    orientation: PhotoOrientation;
}

interface GalleryProps {
    onModalStateChange: (isOpen: boolean) => void;
}

const CHUNK_SIZE = 10;
const PREFETCH_CARDS_AHEAD = 2.5;
const LANDSCAPE_RATIO_THRESHOLD = 1.05;

function getPhotoMeta(width: number, height: number): PhotoMeta {
    if (!width || !height) {
        return { width: 3, height: 4, orientation: 'portrait' };
    }
    const orientation: PhotoOrientation =
        width / height >= LANDSCAPE_RATIO_THRESHOLD ? 'landscape' : 'portrait';
    return { width, height, orientation };
}

const Gallery: React.FC<GalleryProps> = ({ onModalStateChange }) => {
    const allPhotoUrls = useMemo(() => getOurPhotoUrls(), []);
    const initialLoadCount = useMemo(
        () => Math.min(CHUNK_SIZE, allPhotoUrls.length),
        [allPhotoUrls.length]
    );

    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [isAlbumOpen, setIsAlbumOpen] = useState<boolean>(false);
    const [loadedCount, setLoadedCount] = useState<number>(initialLoadCount);
    const [photoMetaMap, setPhotoMetaMap] = useState<Record<string, PhotoMeta>>({});
    const [direction, setDirection] = useState<number>(0);

    const shouldReturnToAlbumRef = useRef<boolean>(false);
    const carouselRef = useRef<HTMLDivElement>(null);
    const trackRef = useRef<HTMLDivElement>(null);
    const [dragConstraints, setDragConstraints] = useState<number>(0);
    const dragX = useMotionValue(0);

    const updateConstraints = useCallback(() => {
        if (!carouselRef.current || !trackRef.current) return;
        const carouselWidth = carouselRef.current.offsetWidth;
        const contentWidth = trackRef.current.scrollWidth;
        setDragConstraints(Math.max(0, contentWidth - carouselWidth));
    }, []);

    const handleImageLoad = useCallback(
        (imageUrl: string, e: React.SyntheticEvent<HTMLImageElement>) => {
            const { naturalWidth, naturalHeight } = e.currentTarget;
            const nextMeta = getPhotoMeta(naturalWidth, naturalHeight);

            setPhotoMetaMap((prev) => {
                const curr = prev[imageUrl];
                if (
                    curr &&
                    curr.width === nextMeta.width &&
                    curr.height === nextMeta.height &&
                    curr.orientation === nextMeta.orientation
                ) {
                    return prev;
                }
                return { ...prev, [imageUrl]: nextMeta };
            });

            requestAnimationFrame(updateConstraints);
        },
        [updateConstraints]
    );

    // 캐러셀에서 직접 큰 사진 열기
    const openLargeFromCarousel = useCallback((photoUrl: string) => {
        shouldReturnToAlbumRef.current = false;
        setDirection(0);
        setSelectedImage(photoUrl);
        setIsAlbumOpen(false);
    }, []);

    // 앨범 바둑판에서 사진 선택 -> 큰 사진 열기
    const openLargeFromAlbum = useCallback((photoUrl: string) => {
        shouldReturnToAlbumRef.current = true;
        setDirection(0);
        setSelectedImage(photoUrl);
        setIsAlbumOpen(false);
    }, []);

    // 큰 사진 닫기 (앨범에서 왔으면 앨범으로 복귀)
    const handleCloseLargeViewer = useCallback(() => {
        const returnToAlbum = shouldReturnToAlbumRef.current;
        shouldReturnToAlbumRef.current = false;
        setSelectedImage(null);
        if (returnToAlbum) {
            setIsAlbumOpen(true);
        }
    }, []);

    // 큰 사진 좌측 상단 "앨범으로" 버튼
    const handleGoToAlbumFromLarge = useCallback(() => {
        shouldReturnToAlbumRef.current = false;
        setSelectedImage(null);
        setIsAlbumOpen(true);
    }, []);

    // 앨범 버튼 열기
    const handleOpenAlbum = useCallback(() => {
        shouldReturnToAlbumRef.current = false;
        setSelectedImage(null);
        setIsAlbumOpen(true);
    }, []);

    // 앨범 닫기
    const handleCloseAlbum = useCallback(() => {
        shouldReturnToAlbumRef.current = false;
        setIsAlbumOpen(false);
    }, []);

    const handleBackAction = useCallback(() => {
        if (selectedImage) {
            handleCloseLargeViewer();
        } else if (isAlbumOpen) {
            handleCloseAlbum();
        }
    }, [selectedImage, isAlbumOpen, handleCloseLargeViewer, handleCloseAlbum]);

    useModalBackHandler(Boolean(selectedImage || isAlbumOpen), handleBackAction);

    useEffect(() => {
        setLoadedCount(Math.min(CHUNK_SIZE, allPhotoUrls.length));
    }, [allPhotoUrls.length]);

    const images = useMemo(
        () => allPhotoUrls.slice(0, loadedCount),
        [allPhotoUrls, loadedCount]
    );

    const loadNextChunk = useCallback(() => {
        setLoadedCount((prev) => {
            if (prev >= allPhotoUrls.length) return prev;
            return Math.min(prev + CHUNK_SIZE, allPhotoUrls.length);
        });
    }, [allPhotoUrls.length]);

    const checkAndLoadMore = useCallback(
        (currentX: number) => {
            if (loadedCount >= allPhotoUrls.length) return;
            if (!carouselRef.current || !trackRef.current) return;

            const carouselWidth = carouselRef.current.offsetWidth;
            const contentWidth = trackRef.current.scrollWidth;
            const maxScrollLeft = Math.max(0, contentWidth - carouselWidth);
            if (maxScrollLeft <= 0) return;

            const estimatedCardStep = Math.min(window.innerWidth * 0.8, 400) + 16;
            const prefetchThreshold = Math.max(
                0,
                maxScrollLeft - estimatedCardStep * PREFETCH_CARDS_AHEAD
            );
            const scrolledDistance = Math.abs(Math.min(0, currentX));

            if (scrolledDistance >= prefetchThreshold) {
                loadNextChunk();
            }
        },
        [loadedCount, allPhotoUrls.length, loadNextChunk]
    );

    useEffect(() => {
        const unsubscribe = dragX.on('change', (latest) => {
            checkAndLoadMore(latest);
        });
        return () => unsubscribe();
    }, [dragX, checkAndLoadMore]);

    useEffect(() => {
        updateConstraints();
        const timer = setTimeout(updateConstraints, 300);
        window.addEventListener('resize', updateConstraints);
        return () => {
            window.removeEventListener('resize', updateConstraints);
            clearTimeout(timer);
        };
    }, [images.length, photoMetaMap, updateConstraints]);

    const variants = {
        enter: (dir: number) => ({
            x: dir > 0 ? 1000 : -1000,
        }),
        center: {
            zIndex: 1,
            x: 0,
        },
        exit: (dir: number) => ({
            zIndex: 0,
            x: dir < 0 ? 1000 : -1000,
        }),
    };

    const viewerImages = allPhotoUrls.length > 0 ? allPhotoUrls : images;

    const showNextImage = () => {
        if (!selectedImage || viewerImages.length === 0) return;
        setDirection(1);
        const idx = viewerImages.indexOf(selectedImage);
        const nextIdx = ((idx >= 0 ? idx : 0) + 1) % viewerImages.length;
        setSelectedImage(viewerImages[nextIdx]);
    };

    const showPrevImage = () => {
        if (!selectedImage || viewerImages.length === 0) return;
        setDirection(-1);
        const idx = viewerImages.indexOf(selectedImage);
        const prevIdx = ((idx >= 0 ? idx : 0) - 1 + viewerImages.length) % viewerImages.length;
        setSelectedImage(viewerImages[prevIdx]);
    };

    const swipeConfidenceThreshold = 10000;
    const swipePower = (offset: number, velocity: number) => Math.abs(offset) * velocity;

    const isAnyModalOpen = Boolean(selectedImage || isAlbumOpen);

    useEffect(() => {
        if (isAnyModalOpen) {
            document.body.style.overflow = 'hidden';
            onModalStateChange(true);
        } else {
            document.body.style.overflow = '';
            onModalStateChange(false);
        }

        return () => {
            document.body.style.overflow = '';
            onModalStateChange(false);
        };
    }, [isAnyModalOpen, onModalStateChange]);

    const handlePopupWheel = (e: React.WheelEvent) => {
        e.stopPropagation();
    };

    const handlePopupTouchMove = (e: React.TouchEvent) => {
        e.stopPropagation();
        if (e.touches.length > 1) {
            e.preventDefault();
        }
    };

    if (allPhotoUrls.length === 0) {
        return null;
    }

    return (
        <div
            className="h-full w-full flex flex-col items-center bg-white px-6 pb-6 md:px-12 md:pb-12 overflow-hidden"
            style={{ touchAction: 'pan-y' }}
        >
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                viewport={{ once: true }}
                className="text-center pt-8 pb-8"
            >
                <p className="text-[10px] font-joseon text-gray-400 tracking-[0.4em] uppercase mb-1">
                    {weddingData.gallery.label}
                </p>
                <h2 className="text-2xl font-myeongjo text-gray-800 mb-6 leading-tight">
                    {weddingData.gallery.title}
                </h2>
                <div className="w-8 h-[1px] bg-gray-200 mx-auto mb-6"></div>
                <p className="text-sm font-gowoon text-gray-500">{weddingData.gallery.subtitle}</p>
            </motion.div>

            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="relative w-full max-w-4xl flex flex-col items-center min-h-[50vh] md:min-h-[600px]"
                style={{ touchAction: 'pan-x pan-y' }}
            >
                <motion.div
                    ref={carouselRef}
                    className="w-full overflow-hidden cursor-grab h-full py-4"
                    style={{ touchAction: 'pan-x pan-y' }}
                    whileTap={{ cursor: 'grabbing' }}
                >
                    <motion.div
                        ref={trackRef}
                        className="flex gap-4 h-full items-center"
                        drag="x"
                        dragDirectionLock
                        dragConstraints={{ right: 0, left: -dragConstraints }}
                        dragTransition={{ bounceStiffness: 200, bounceDamping: 20 }}
                        style={{
                            x: dragX,
                            touchAction: 'pan-x pan-y',
                            willChange: 'transform',
                            backfaceVisibility: 'hidden',
                            WebkitBackfaceVisibility: 'hidden',
                            transform: 'translateZ(0)',
                            WebkitTransform: 'translateZ(0)',
                        }}
                    >
                        {images.map((image, index) => {
                            const meta = photoMetaMap[image];
                            const orientation = meta?.orientation ?? 'portrait';
                            const isLandscape = orientation === 'landscape';

                            // 세로형 카드 규격 vs 가로형 카드 규격 분리
                            const cardStyle: React.CSSProperties = isLandscape
                                ? {
                                      height: 'min(48vh, 460px)',
                                      width: 'min(88vw, 680px)',
                                      touchAction: 'pan-x pan-y',
                                  }
                                : {
                                      height: 'min(52vh, 520px)',
                                      width: 'min(80vw, 400px)',
                                      touchAction: 'pan-x pan-y',
                                  };

                            return (
                                <div
                                    key={`${image}-${index}`}
                                    data-orientation={orientation}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        openLargeFromCarousel(image);
                                    }}
                                    onTouchMove={(e) => {
                                        if (e.touches.length > 1) {
                                            e.preventDefault();
                                        }
                                    }}
                                    onTouchEnd={(e) => {
                                        e.stopPropagation();
                                    }}
                                    className="flex-shrink-0 rounded-lg shadow-lg overflow-hidden bg-neutral-50 interactive relative flex items-center justify-center"
                                    style={cardStyle}
                                >
                                    <img
                                        src={image}
                                        alt={`gallery-${index + 1}`}
                                        loading={index < CHUNK_SIZE ? 'eager' : 'lazy'}
                                        decoding="async"
                                        onLoad={(e) => handleImageLoad(image, e)}
                                        className={
                                            isLandscape
                                                ? 'w-full h-full object-contain pointer-events-none'
                                                : 'w-full h-full object-cover pointer-events-none'
                                        }
                                        style={{
                                            touchAction: 'pan-x pan-y',
                                            backfaceVisibility: 'hidden',
                                            WebkitBackfaceVisibility: 'hidden',
                                            transform: 'translateZ(0)',
                                            WebkitTransform: 'translateZ(0)',
                                            WebkitTouchCallout: 'none',
                                            WebkitUserSelect: 'none',
                                            userSelect: 'none',
                                        }}
                                    />
                                </div>
                            );
                        })}
                    </motion.div>
                </motion.div>

                {/* 앨범보기 버튼 */}
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        handleOpenAlbum();
                    }}
                    className="mt-5 px-6 py-2.5 rounded-full border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 active:scale-[0.98] transition-all text-xs font-gowoon tracking-wider shadow-xs interactive"
                >
                    앨범보기 ({allPhotoUrls.length})
                </button>
            </motion.div>

            {/* 전체 사진 바둑판 팝업 */}
            <AnimatePresence>
                {isAlbumOpen && (
                    <motion.div
                        key="album-popup"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.15 }}
                        onClick={(e) => {
                            e.stopPropagation();
                            handleCloseAlbum();
                        }}
                        onWheel={handlePopupWheel}
                        className="fixed inset-0 z-[95] flex flex-col bg-black/85 backdrop-blur-xs"
                        style={{ touchAction: 'none' }}
                    >
                        <div
                            className="w-full max-w-4xl mx-auto h-full flex flex-col bg-white md:my-6 md:rounded-2xl overflow-hidden shadow-2xl"
                            onClick={(e) => e.stopPropagation()}
                            style={{ touchAction: 'pan-y' }}
                        >
                            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 shrink-0">
                                <div>
                                    <p className="text-[10px] font-joseon text-gray-400 tracking-[0.3em] uppercase">
                                        {weddingData.gallery.label}
                                    </p>
                                    <h3 className="text-base font-myeongjo text-gray-800">
                                        {weddingData.gallery.title} · {allPhotoUrls.length}장
                                    </h3>
                                </div>
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleCloseAlbum();
                                    }}
                                    aria-label="앨범 닫기"
                                    className="w-9 h-9 flex items-center justify-center rounded-full text-gray-500 hover:text-gray-800 hover:bg-gray-100 transition-colors"
                                >
                                    <i className="fa-solid fa-xmark text-xl"></i>
                                </button>
                            </div>

                            <div
                                className="flex-1 overflow-y-auto p-3 md:p-6"
                                style={{
                                    WebkitOverflowScrolling: 'touch',
                                    overscrollBehavior: 'contain',
                                    touchAction: 'pan-y',
                                }}
                            >
                                <div className="grid grid-cols-3 md:grid-cols-4 gap-2 md:gap-3">
                                    {allPhotoUrls.map((photoUrl, idx) => (
                                        <button
                                            key={`${photoUrl}-album-${idx}`}
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                openLargeFromAlbum(photoUrl);
                                            }}
                                            className="group relative aspect-square rounded-md overflow-hidden bg-gray-100 focus:outline-none"
                                        >
                                            <img
                                                src={photoUrl}
                                                alt={`album-${idx + 1}`}
                                                loading={idx < 12 ? 'eager' : 'lazy'}
                                                decoding="async"
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                            />
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* 큰 화면 뷰어 */}
            <AnimatePresence custom={direction}>
                {selectedImage && (
                    <motion.div
                        key="large-photo-popup"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.15 }}
                        onClick={(e) => {
                            e.stopPropagation();
                            handleCloseLargeViewer();
                        }}
                        onWheel={handlePopupWheel}
                        onTouchMove={handlePopupTouchMove}
                        className="fixed inset-0 z-[110] flex items-center justify-center bg-black/90 backdrop-blur-sm"
                        style={{ touchAction: 'none' }}
                    >
                        {/* 좌측 상단 앨범으로 버튼 */}
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                handleGoToAlbumFromLarge();
                            }}
                            className="absolute top-6 left-5 z-20 px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-gowoon tracking-wide backdrop-blur-xs transition-colors flex items-center gap-1.5"
                        >
                            <i className="fa-solid fa-table-cells-large text-[11px]"></i>
                            <span>앨범으로</span>
                        </button>

                        <button
                            type="button"
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-white/50 hover:text-white z-20 p-4 transition-colors hidden md:block"
                            onClick={(e) => {
                                e.stopPropagation();
                                showPrevImage();
                            }}
                        >
                            <i className="fa-solid fa-chevron-left text-3xl"></i>
                        </button>
                        <button
                            type="button"
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-white/50 hover:text-white z-20 p-4 transition-colors hidden md:block"
                            onClick={(e) => {
                                e.stopPropagation();
                                showNextImage();
                            }}
                        >
                            <i className="fa-solid fa-chevron-right text-3xl"></i>
                        </button>

                        <div
                            className="relative w-full h-full flex items-center justify-center p-4 overflow-hidden"
                            style={{ touchAction: 'none' }}
                            onClick={(e) => e.stopPropagation()}
                            onTouchMove={handlePopupTouchMove}
                        >
                            <motion.img
                                key={selectedImage}
                                src={selectedImage}
                                custom={direction}
                                variants={variants}
                                initial="enter"
                                animate="center"
                                exit="exit"
                                transition={{
                                    x: { type: 'spring', stiffness: 300, damping: 30 },
                                }}
                                drag="x"
                                dragConstraints={{ left: 0, right: 0 }}
                                dragElastic={1}
                                onDragEnd={(_, { offset, velocity }) => {
                                    const swipe = swipePower(offset.x, velocity.x);

                                    if (swipe < -swipeConfidenceThreshold) {
                                        showNextImage();
                                    } else if (swipe > swipeConfidenceThreshold) {
                                        showPrevImage();
                                    }
                                }}
                                onContextMenu={(e) => e.preventDefault()}
                                onTouchStart={(e) => {
                                    e.currentTarget.style.webkitTouchCallout = 'none';
                                }}
                                onTouchMove={handlePopupTouchMove}
                                className="max-w-[95vw] max-h-[85vh] md:max-w-[80vw] lg:max-w-4xl object-contain shadow-2xl no-context-menu"
                                alt="selected"
                                style={{
                                    touchAction: 'pan-x',
                                    willChange: 'transform',
                                    backfaceVisibility: 'hidden',
                                    WebkitBackfaceVisibility: 'hidden',
                                    transform: 'translateZ(0)',
                                    WebkitTransform: 'translateZ(0)',
                                    WebkitTouchCallout: 'none',
                                    WebkitUserSelect: 'none',
                                    userSelect: 'none',
                                }}
                                draggable={false}
                            />
                        </div>

                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                handleCloseLargeViewer();
                            }}
                            aria-label="큰 화면 닫기"
                            className="absolute top-6 right-6 text-white/60 hover:text-white transition-colors z-20"
                        >
                            <i className="fa-solid fa-xmark text-3xl"></i>
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Gallery;