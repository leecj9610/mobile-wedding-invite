import React from 'react';
import { motion } from 'framer-motion';
import { loadImage } from '@/lib/image-loader.ts';
import { weddingData } from '@/data/content';

const Closing: React.FC = () => {
    return (
        <section className="relative w-full h-[300px] overflow-hidden flex items-end justify-center bg-white pb-10">
            {/* 배경 이미지 */}
            <div
                className="absolute inset-0"
                style={{
                    maskImage: 'linear-gradient(to bottom, transparent 0%, black 25%, black 85%, transparent 100%)',
                    WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 25%, black 85%, transparent 100%)'
                }}
            >
                <img
                    src={loadImage(weddingData.closing.image)}
                    alt="Closing"
                    className="w-full h-full object-cover object-[50%_70%] opacity-85 brightness-110 contrast-95"
                />
                {/* 하단 텍스트 영역만 살짝 밝게 눌러주는 그라데이션 오버레이 */}
                <div className="absolute inset-0 bg-gradient-to-b from-white/30 via-white/40 to-white/75" />
            </div>

            {/* 텍스트 오버레이 */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
                className="relative z-10 text-center px-6"
            >
                <p className="text-[#24211e] font-myeongjo font-medium text-sm md:text-lg leading-loose tracking-wide whitespace-pre-line drop-shadow-[0_1px_3px_rgba(255,255,255,0.95)]">
                    {weddingData.closing.text}
                </p>
            </motion.div>
        </section>
    );
};

export default Closing;