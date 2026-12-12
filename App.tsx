import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Hero from './components/Hero';
import Intro from './components/Intro';
import MainContent from './components/MainContent';
import OpeningSequence from './components/OpeningSequence';
import ForsythiaParticles from './components/ForsythiaParticles';
import { preloadGalleryImages } from './lib/image-loader';
import AdminPage from './components/Admin/AdminPage';
import ThankYou from './components/ThankYou';

const SECTIONS = ['hero', 'main'];

const App: React.FC = () => {
  const [currentIdx, setCurrentIdx] = useState(0); // 0 or 1
  const [isScrolling, setIsScrolling] = useState(false);
  const [showBrowserPrompt, setShowBrowserPrompt] = useState(false);
  const [showOpening, setShowOpening] = useState(true);
  const [isAnyModalOpen, setIsAnyModalOpen] = useState(false);

  // URL??admin=trueê°€ ?¬í•¨?˜ì–´ ?ˆìœ¼ë©?ì´ˆê¸°ê°’ë???trueë¡??¤ì • (ê¹œë¹¡??ë°©ì?)
  const [isAdminMode] = useState(() => {
    if (typeof window !== 'undefined') {
      const searchParams = new URLSearchParams(window.location.search);
      return searchParams.get('admin') === 'true';
    }
    return false;
  });

  if (isAdminMode) {
    return <AdminPage />;
  }

  // [NEW] ?°ëª¨??ë²„íŠ¼ ?íƒœ (ê²°í˜¼??????? ê?)
  const [isAfterWedding, setIsAfterWedding] = useState(false);

  const touchStartY = useRef(0);
  const mainContentRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // [NEW] ?¤í”„???œì‘ ??ê°¤ëŸ¬ë¦??´ë?ì§€ ë°±ê·¸?¼ìš´???„ë¦¬ë¡œë“œ
  useEffect(() => {
    preloadGalleryImages();
  }, []);



  // ì¹´ì¹´?¤í†¡ ?¹ë·°?ì„œ ?¸ë? ë¸Œë¼?°ì?ë¡??´ê¸°
  const openInExternalBrowser = () => {
    const currentUrl = window.location.href;
    const isAndroid = /Android/.test(navigator.userAgent);
    const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent);

    if (isAndroid) {
      window.location.href = `intent://${currentUrl.replace(/^https?:\/\//, '')}#Intent;scheme=https;package=com.android.chrome;end;`;
    } else if (isIOS) {
      window.location.href = `kakaotalk://web/openExternal?url=${encodeURIComponent(currentUrl)}`;
    }
  };

  const handleScroll = useCallback((delta: number) => {
    if (isScrolling || isAnyModalOpen || showOpening) return;

    if (currentIdx === 1) {
      // Logic for MainContent (index 1)
      if (mainContentRef.current) {
        if (mainContentRef.current.scrollTop <= 0 && delta < 0) {
          // Top of MainContent and scrolling UP -> Go to Hero
          setIsScrolling(true);
          setCurrentIdx(0);
          setTimeout(() => setIsScrolling(false), 800);
        }
        // Otherwise let native scroll happen
      }
      return;
    }

    if (delta > 0 && currentIdx < SECTIONS.length - 1) {
      setIsScrolling(true);
      setCurrentIdx(prev => prev + 1);
      setTimeout(() => setIsScrolling(false), 800);
    } else if (delta < 0 && currentIdx > 0) {
      setIsScrolling(true);
      setCurrentIdx(prev => prev - 1);
      setTimeout(() => setIsScrolling(false), 800);
    }
  }, [isScrolling, currentIdx, isAnyModalOpen, showOpening]);



  // ì£¼ì†Œì°½ê³¼ ?˜ë‹¨ ë°??ë™ ?¨ê? (ëª¨ë°”??ë¸Œë¼?°ì?)
  useEffect(() => {
    const hideAddressBar = () => {
      setTimeout(() => {
        window.scrollTo(0, 1);
      }, 100);

      setTimeout(() => {
        window.scrollTo(0, 0);
      }, 300);
    };

    hideAddressBar();
    window.addEventListener('orientationchange', hideAddressBar);

    return () => {
      window.removeEventListener('orientationchange', hideAddressBar);
    };
  }, []);

  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      // Only hijack wheel if NOT in MainContent or if at top of MainContent going up
      if (currentIdx !== 1) {
        handleScroll(e.deltaY);
      } else {
        if (mainContentRef.current && mainContentRef.current.scrollTop <= 0 && e.deltaY < 0) {
          handleScroll(e.deltaY);
        }
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      touchStartY.current = e.touches[0].clientY;
    };

    const onTouchEnd = (e: TouchEvent) => {
      const touchEndY = e.changedTouches[0].clientY;
      const delta = touchStartY.current - touchEndY;
      if (Math.abs(delta) > 50) {
        // Only hijack touch if NOT in MainContent or if at top of MainContent going up
        if (currentIdx !== 1) {
          handleScroll(delta);
        } else {
          if (mainContentRef.current && mainContentRef.current.scrollTop <= 0 && delta < 0) {
            handleScroll(delta);
          }
        }
      }
    };

    window.addEventListener('wheel', onWheel);
    window.addEventListener('touchstart', onTouchStart);
    window.addEventListener('touchend', onTouchEnd);

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [handleScroll, currentIdx]);

  // Hero ?¹ì…˜ ?ë™ ?¤í¬ë¡?(3ì´????´ë™)
  useEffect(() => {
    if (currentIdx !== 0 || showOpening || isAnyModalOpen) return;

    const timer = setTimeout(() => {
      handleScroll(100);
    }, 3500);

    return () => clearTimeout(timer);
  }, [currentIdx, showOpening, isAnyModalOpen, handleScroll]);

  // ë§ˆìš°???œë˜ê·??¤í¬ë¡?(PC??
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let isDown = false;
    let startY = 0;
    let startScrollTop = 0;
    let isDraggingAction = false; // ?¤ì œ ?œë˜ê·¸ê? ë°œìƒ?ˆëŠ”ì§€ ì²´í¬

    // ëª¨ë°”???°ì¹˜ ?”ë°”?´ìŠ¤) ê°ì? - ê°„ë‹¨??ì²´í¬
    const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);

    const handleMouseDown = (e: MouseEvent) => {
      // ëª¨ë°”?¼ì—?œëŠ” ë§ˆìš°??ë¡œì§ ë¬´ì‹œ (?°ì¹˜ ?´ë²¤?¸ì? ì¶©ëŒ ë°©ì? ë°?ë¶ˆí•„?”í•œ ?¤í–‰ ë°©ì?)
      if (isTouchDevice) return;

      if (isAnyModalOpen || showOpening) return;

      // ë²„íŠ¼?´ë‚˜ ?¸í„°?™í‹°ë¸??”ì†Œ ?´ë¦­ ???œë˜ê·?ë¡œì§ ?¤í–‰ ë°©ì?
      const target = e.target as HTMLElement;
      if (target.closest('button, a, input, textarea, [role="button"], .interactive')) {
        return;
      }

      // MainContent(1)ê°€ ?„ë‹ ??Hero) ?ëŠ” MainContent????ë¡œì§ ë¶„ê¸°
      // Hero(0) ?ëŠ” MainContent(1) ëª¨ë‘ ?œë˜ê·??œìŠ¤ì²?ì§€??

      isDown = true;
      isDraggingAction = false;
      startY = e.clientY;

      // Cursor change via DOM to avoid re-render
      container.style.cursor = 'grabbing';

      if (currentIdx === 1 && mainContentRef.current) {
        startScrollTop = mainContentRef.current.scrollTop;
      }

      document.body.style.userSelect = 'none';
      if (currentIdx === 0) {
        document.body.style.cursor = 'grabbing';
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDown) return;
      e.preventDefault();

      const y = e.clientY;
      const deltaY = startY - y; // ?‘ìˆ˜ë©??„ë˜ë¡??¤í¬ë¡??ê????„ë¡œ), ?Œìˆ˜ë©??„ë¡œ ?¤í¬ë¡??ê????„ë˜ë¡?

      // ?„ì£¼ ?‘ì? ?€ì§ì„?€ ë¬´ì‹œ (?¤í´ë¦?ë°©ì?)
      if (Math.abs(deltaY) > 5) {
        isDraggingAction = true;
      }

      if (currentIdx === 1 && mainContentRef.current) {
        // MainContent: ?¤ì œ ?¤í¬ë¡??´ë™
        const walk = deltaY * 2.5; // ê°ë„ 2.5
        mainContentRef.current.scrollTop = startScrollTop + walk;
      }
    };

    const handleMouseUp = (e: MouseEvent) => {
      if (!isDown) return;
      isDown = false;

      container.style.cursor = currentIdx === 1 ? 'grab' : 'default';
      document.body.style.userSelect = '';
      if (currentIdx === 0) {
        document.body.style.cursor = '';
      }

      // Hero(0) ?¹ì…˜?ì„œ???œë˜ê·?ì²˜ë¦¬ (?¹ì…˜ ?´ë™)
      if (currentIdx === 0 && isDraggingAction) {
        const y = e.clientY;
        const deltaY = startY - y;

        // ?„ë¡œ ?œë˜ê·?(?¤ìŒ ?¹ì…˜?¼ë¡œ) - ê°ë„ ì¡°ì ˆ (50 -> 30)
        if (deltaY > 30) {
          handleScroll(100);
        }
      }
    };

    container.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    // ì´ˆê¸° ì»¤ì„œ ?¤ì •
    if (!isTouchDevice && currentIdx === 1) {
      container.style.cursor = 'grab';
    } else {
      container.style.cursor = 'default';
    }

    return () => {
      container.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      document.body.style.userSelect = '';
      document.body.style.cursor = '';
      container.style.cursor = '';
    };
  }, [currentIdx, isAnyModalOpen, showOpening, handleScroll]);

  // [NEW] ê²°í˜¼???´í›„ë©?ê°ì‚¬ ?˜ì´ì§€ ?Œë”ë§?
  if (isAfterWedding) {
    return (
      <div className="fixed inset-0 bg-gray-100 flex justify-center items-center overflow-hidden">
        <div className="relative w-full h-full max-w-[430px] md:max-w-[550px] bg-[#f8f8f8] shadow-2xl overflow-hidden">
          <ThankYou onModalStateChange={setIsAnyModalOpen} />

          {/* ?°ëª¨ ? ê? ë²„íŠ¼ (ThankYou ?´ë?) */}
          <button
            onClick={() => setIsAfterWedding(false)}
            className="absolute bottom-6 right-6 z-[9999] bg-gray-800/90 text-white px-5 py-3 rounded-2xl shadow-xl text-xs font-bold tracking-wide hover:bg-black transition-colors flex items-center gap-2 backdrop-blur-md"
          >
            <i className="fa-regular fa-envelope"></i>
            <span>ì²?²©??ë³´ê¸°</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-gray-100 flex justify-center items-center overflow-hidden">
      <div
        ref={containerRef}
        className="relative w-full h-full max-w-[430px] md:max-w-[550px] bg-[#f8f8f8] shadow-2xl overflow-hidden select-none"

      >
        {showOpening && <OpeningSequence onComplete={() => setShowOpening(false)} />}
        <ForsythiaParticles />

        {showBrowserPrompt && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center z-[9999]">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              className="bg-white rounded-3xl p-8 max-w-sm mx-4 shadow-2xl"
            >
              <div className="text-center">
                <div className="text-4xl mb-4">?Œ</div>
                <h3 className="text-xl font-bold mb-2 text-gray-800">???˜ì? ê²½í—˜???„í•´</h3>
                <p className="text-sm text-gray-600 mb-8 leading-relaxed">
                  ì¹´ì¹´?¤í†¡ ë¸Œë¼?°ì?ë³´ë‹¤ ?¸ë? ë¸Œë¼?°ì??ì„œ<br />??ë¹ ë¥´ê³?ë¶€?œëŸ½ê²?ê°ìƒ?????ˆìŠµ?ˆë‹¤.
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowBrowserPrompt(false)}
                    className="flex-1 py-3 px-4 rounded-xl border-2 border-gray-300 text-gray-700 font-bold hover:bg-gray-50 transition-all active:scale-95"
                  >
                    ê³„ì† ë³´ê¸°
                  </button>
                  <button
                    onClick={openInExternalBrowser}
                    className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 text-white font-bold hover:shadow-lg transition-all active:scale-95"
                  >
                    ë¸Œë¼?°ì? ?´ê¸°
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={SECTIONS[currentIdx]}
            initial={{ opacity: 0, y: currentIdx === 1 ? 20 : 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -100 }}
            transition={{ duration: 0.6, ease: "easeInOut" }}
            className="h-full w-full will-change-transform transform-gpu"
          >
            {currentIdx === 0 && <Hero startAnimation={!showOpening} />}
            {currentIdx === 1 && (
              <MainContent
                ref={mainContentRef}
                onModalStateChange={setIsAnyModalOpen}
              />
            )}
          </motion.div>
        </AnimatePresence>


        {/* ?°ëª¨ ? ê? ë²„íŠ¼ (ì²?²©??ë©”ì¸) */}
        {!isAnyModalOpen && (
          <button
            onClick={() => setIsAfterWedding(true)}
            className="absolute bottom-6 right-6 z-[9999] bg-gray-800/90 text-white px-5 py-3 rounded-2xl shadow-xl text-xs font-bold tracking-wide hover:bg-black transition-colors flex items-center gap-2 backdrop-blur-md"
          >
            <i className="fa-solid fa-gift"></i>
            <span>ê°ì‚¬?¸ì‚¬ ë³´ê¸°</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default App;
