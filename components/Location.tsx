import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { loadImage } from '@/lib/image-loader.ts';
import { weddingData } from '@/data/content';
import { uiText } from '@/config/ui-text';
import { siteConfig } from '@/config/site';

declare global {
  interface Window {
    naver: any;
  }
}

const Location: React.FC = () => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copySuccess, setCopySuccess] = useState(false);

  // 네이버 지도 SDK 동적 로딩
  useEffect(() => {
    if (window.naver && window.naver.maps) return;

    const script = document.createElement('script');
    script.src = `https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=pi8dc9k2gr`;
    script.async = true;
    document.head.appendChild(script);
  }, []);

  // 내부 스크롤 경계 처리
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleWheel = (e: WheelEvent) => {
      const { scrollTop, scrollHeight, clientHeight } = container;
      const isScrollDown = e.deltaY > 0;
      const isScrollUp = e.deltaY < 0;

      const isAtBottom = Math.abs(scrollHeight - clientHeight - scrollTop) < 1;
      const isAtTop = scrollTop <= 0;

      if ((isScrollDown && !isAtBottom) || (isScrollUp && !isAtTop)) {
        e.stopPropagation();
      }
    };

    container.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      container.removeEventListener('wheel', handleWheel);
    };
  }, []);

  // 티맵 앱 스킴 및 스토어 연결 (API 키 불필요)
  const handleTmapRoute = () => {
    const name = encodeURIComponent(weddingData.common.location.name);
    const lat = siteConfig.location.coordinates.lat;
    const lng = siteConfig.location.coordinates.lng;
    const tmapAppUrl = `tmap://route?goalname=${name}&goaly=${lat}&goalx=${lng}`;

    if (/Android/i.test(navigator.userAgent)) {
      window.location.href = tmapAppUrl;
      setTimeout(() => {
        window.location.href = 'https://play.google.com/store/apps/details?id=com.skt.tmap.ku';
      }, 1500);
    } else if (/iPhone|iPad|iPod/i.test(navigator.userAgent)) {
      window.location.href = tmapAppUrl;
      setTimeout(() => {
        window.location.href = 'https://apps.apple.com/kr/app/id431589174';
      }, 1500);
    } else {
      alert('티맵 길찾기는 모바일 기기에서 이용 가능합니다.');
    }
  };

  // 네이버 지도 초기화
  useEffect(() => {
    let mounted = true;
    const initNaverMap = () => {
      try {
        if (!mapRef.current) return;
        if (!window.naver || !window.naver.maps) return;

        const location = new window.naver.maps.LatLng(
          siteConfig.location.coordinates.lat,
          siteConfig.location.coordinates.lng
        );
        const mapOptions = {
          center: location,
          zoom: 17,
          zoomControl: false,
          zoomControlOptions: { position: window.naver.maps.Position.TOP_RIGHT },
          scrollWheel: false,
          draggable: false,
          pinchZoom: true
        };
        const map = new window.naver.maps.Map(mapRef.current, mapOptions);

        const contentString = [
          '<div style="padding:10px;min-width:200px;line-height:150%;">',
          `<h4 style="margin-top:5px;">${weddingData.common.location.name}</h4>`,
          `<p>${weddingData.common.location.addressShort}<br />`,
          `  <span style="color:#555;font-size:13px;">${weddingData.common.location.tel}</span>`,
          '</p>',
          '</div>'
        ].join('');

        const marker = new window.naver.maps.Marker({
          position: location,
          map: map,
          title: weddingData.common.location.name
        });

        const infowindow = new window.naver.maps.InfoWindow({
          content: contentString,
          maxWidth: 300,
          backgroundColor: "#fff",
          borderColor: "#ccc",
          borderWidth: 1,
          anchorSize: new window.naver.maps.Size(10, 10),
          anchorSkew: true,
          anchorColor: "#fff",
          pixelOffset: new window.naver.maps.Point(20, -20)
        });

        window.naver.maps.Event.addListener(marker, "click", function () {
          if (infowindow.getMap()) {
            infowindow.close();
          } else {
            infowindow.open(map, marker);
          }
        });

        if (mounted) {
          setMapLoaded(true);
          setError(null);
        }
      } catch (err) {}
    };

    let attempts = 0;
    const checkNaver = () => {
      attempts++;
      if (window.naver && window.naver.maps) initNaverMap();
      else if (attempts < 50) setTimeout(checkNaver, 100);
      else if (mounted) setError(uiText.location.map.timeout);
    };
    const timer = setTimeout(checkNaver, 500);
    return () => {
      mounted = false;
      clearTimeout(timer);
    };
  }, []);

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(weddingData.common.location.address);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      console.error('Failed to copy info: ', err);
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.2, delayChildren: 0.2 } }
  };

  const { transport } = weddingData.location;
  const routes = transport.bus.routes as any;

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full flex flex-col items-center bg-[#f8f8f8] overflow-y-auto overflow-x-hidden no-scrollbar pb-12"
      onTouchStart={(e) => {
        const container = containerRef.current;
        if (!container) return;
        const { scrollTop, scrollHeight, clientHeight } = container;
        const isAtTop = scrollTop <= 0;
        const isAtBottom = Math.abs(scrollHeight - clientHeight - scrollTop) < 2;

        if (!isAtTop && !isAtBottom) {
          e.stopPropagation();
        }
      }}
      onTouchMove={(e) => {
        e.stopPropagation();
      }}
      onTouchEnd={(e) => {
        const container = containerRef.current;
        if (!container) return;
        const { scrollTop, scrollHeight, clientHeight } = container;
        const isAtTop = scrollTop <= 0;
        const isAtBottom = Math.abs(scrollHeight - clientHeight - scrollTop) < 2;

        if (!isAtTop && !isAtBottom) {
          e.stopPropagation();
        }
      }}
    >
      {/* 상단 헤더 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        viewport={{ once: true }}
        className="text-center pt-8 pb-10 px-6 shrink-0"
      >
        <p className="text-[10px] font-joseon text-gray-400 tracking-[0.4em] uppercase mb-1">
          {weddingData.location.label}
        </p>
        <h2 className="text-2xl font-myeongjo text-gray-800 mb-6 leading-tight">
          {weddingData.location.title}
        </h2>
        <div className="w-8 h-[1px] bg-gray-200 mx-auto mb-8"></div>

        <div className="space-y-2">
          <div className="flex items-center justify-center gap-2">
            <h3 className="text-lg font-gowoon text-gray-700">{weddingData.common.location.name}</h3>
            <a
              href={`tel:${weddingData.common.location.tel}`}
              className="text-gray-400 hover:text-gray-600 transition-colors p-1"
            >
              <i className="fa-solid fa-phone text-xs"></i>
            </a>
          </div>

          <div className="flex items-center justify-center gap-2">
            <p className="text-[13px] font-nanumsquare text-gray-500">
              {weddingData.common.location.address}
            </p>
            <button
              onClick={handleCopyAddress}
              className="text-gray-400 hover:text-gray-600 transition-colors p-1"
            >
              {copySuccess ? (
                <i className="fa-solid fa-check text-green-500 text-xs"></i>
              ) : (
                <i className="fa-regular fa-copy text-xs"></i>
              )}
            </button>
          </div>
        </div>
      </motion.div>

      {/* 네이버 지도 */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        ref={mapContainerRef}
        className="relative w-full overflow-hidden shrink-0"
        style={{ height: '270px' }}
      >
        <div ref={mapRef} className="w-full h-full bg-gray-200" />
        {!mapLoaded && !error && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
            <div className="text-center">
              <i className="fa-solid fa-spinner fa-spin text-2xl text-gray-400 mb-2"></i>
              <p className="text-xs text-gray-500">{uiText.location.map.loading}</p>
            </div>
          </div>
        )}
        {error && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
            <div className="text-center p-4">
              <i className="fa-solid fa-exclamation-triangle text-2xl text-yellow-500 mb-2"></i>
              <p className="text-xs text-gray-600">{error}</p>
            </div>
          </div>
        )}
      </motion.div>

      {/* 네비게이션 버튼 섹션 */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.4 }}
        className="w-full px-1 py-3 shrink-0"
      >
        <div className="grid grid-cols-3 gap-2">
          <a
            href={`https://map.naver.com/p/search/${encodeURIComponent('서울 강서구 공항대로36길 57 더뉴컨벤션웨딩')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-row items-center justify-center gap-2 py-3 px-4 rounded-xl bg-white hover:bg-gray-50 transition-all shadow-sm border border-gray-200"
          >
            <div className="w-8 h-8 flex items-center justify-center rounded-lg overflow-hidden">
              <img src={loadImage('navermap')} alt="네이버지도" className="w-full h-full object-cover" />
            </div>
            <span className="text-[11px] text-gray-700 font-medium">
              {weddingData.location.navigation.naver}
            </span>
          </a>

          <button
            onClick={handleTmapRoute}
            className="flex flex-row items-center justify-center gap-2 py-3 px-4 rounded-xl bg-white hover:bg-gray-50 transition-all shadow-sm border border-gray-200 cursor-pointer"
          >
            <div className="w-8 h-8 flex items-center justify-center rounded-lg overflow-hidden">
              <img src={loadImage('tmap')} alt="티맵" className="w-full h-full object-cover" />
            </div>
            <span className="text-[11px] text-gray-700 font-medium">
              {weddingData.location.navigation.tmap}
            </span>
          </button>

          <a
            href={`https://map.kakao.com/link/map/${encodeURIComponent(weddingData.common.location.name)},${siteConfig.location.coordinates.lat},${siteConfig.location.coordinates.lng}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-row items-center justify-center gap-2 py-3 px-4 rounded-xl bg-white hover:bg-gray-50 transition-all shadow-sm border border-gray-200"
          >
            <div className="w-8 h-8 flex items-center justify-center rounded-lg overflow-hidden">
              <img src={loadImage('kakaonav')} alt="카카오내비" className="w-full h-full object-cover" />
            </div>
            <span className="text-[11px] text-gray-700 font-medium">
              {weddingData.location.navigation.kakao}
            </span>
          </a>
        </div>
      </motion.div>

      {/* 교통편 섹션 */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="w-full max-w-md space-y-8 px-8 py-8 shrink-0"
      >
        {/* 자가용 */}
        <motion.section variants={itemVariants} className="w-full">
          <div className="flex items-center gap-2 mb-4">
            <i className="fa-solid fa-car text-gray-800 text-lg"></i>
            <h3 className="text-base font-joseon text-gray-900 uppercase tracking-wider font-bold">
              {transport.car.title}
            </h3>
          </div>
          <div className="space-y-6 font-nanumsquare">
            {transport.car.items.map((item, idx) => (
              <div key={idx}>
                <p className="text-sm text-gray-800 font-bold mb-1">{item.label}</p>
                <p className="text-sm text-gray-500">{item.value}</p>
                {item.subValue && <p className="text-sm text-gray-500">{item.subValue}</p>}
              </div>
            ))}
          </div>
          <div className="border-b border-gray-100 mt-8"></div>
        </motion.section>

        {/* 버스 */}
        <motion.section variants={itemVariants} className="w-full">
          <div className="flex items-center gap-2 mb-4">
            <i className="fa-solid fa-bus text-gray-800 text-lg"></i>
            <h3 className="text-base font-joseon text-gray-900 uppercase tracking-wider font-bold">
              {transport.bus.title}
            </h3>
          </div>
          <div className="space-y-6 font-nanumsquare">
            {transport.bus.items.map((item, idx) => (
              <div key={idx}>
                <p className="text-sm text-gray-800 font-bold mb-1">{item.label}</p>
                <p className="text-sm text-gray-500 mb-1">{item.value}</p>
              </div>
            ))}
            {routes && (
              <div className="text-xs text-gray-500 space-y-1 bg-white border border-gray-100 p-3 rounded-lg">
                {routes.red && (
                  <p>
                    <span className="text-red-600 font-medium font-bold">{routes.red.label}</span>{' '}
                    {routes.red.value}
                  </p>
                )}
                {routes.green && (
                  <p>
                    <span className="text-green-600 font-medium font-bold">{routes.green.label}</span>{' '}
                    {routes.green.value}
                  </p>
                )}
                {routes.blue && (
                  <p>
                    <span className="text-blue-600 font-medium font-bold">{routes.blue.label}</span>{' '}
                    {routes.blue.value}
                  </p>
                )}
              </div>
            )}
          </div>
          <div className="border-b border-gray-100 mt-8"></div>
        </motion.section>

        {/* 기차 (KTX/SRT) */}
        <motion.section variants={itemVariants} className="w-full">
          <div className="flex items-center gap-2 mb-4">
            <i className="fa-solid fa-train text-gray-800 text-lg"></i>
            <h3 className="text-base font-joseon text-gray-900 uppercase tracking-wider font-bold">
              {transport.train.title}
            </h3>
          </div>
          <div className="space-y-6 font-nanumsquare">
            {transport.train.items.map((item, idx) => (
              <div key={idx}>
                <p className="text-sm text-gray-800 font-bold mb-1">{item.label}</p>
                <p className="text-sm text-gray-500">{item.value}</p>
                {item.subValue && <p className="text-sm text-gray-500 mt-1">{item.subValue}</p>}
              </div>
            ))}
          </div>
        </motion.section>
      </motion.div>
    </div>
  );
};

export default Location;