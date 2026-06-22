'use client';
import { ttsManager } from '@/lib/tts';
import { useTts } from '@/lib/useTts';

/**
 * TTS tugmasi — bir necha o'lcham/ko'rinishda ishlatish mumkin.
 * props:
 *  - id: shu element uchun unique id (masalan dori id)
 *  - getText: async () => string — bosilganda matnni qaytaradigan funksiya
 *  - size: 'sm' | 'md' | 'lg'
 *  - withStop: to'xtatish tugmasini alohida ko'rsatish (true bo'lsa)
 */
export default function TtsButton({ id, getText, size = 'md', withStop = false }) {
  const { id: activeId, state } = useTts();
  const isMine = activeId === id;
  const isLoading = isMine && state === 'loading';
  const isPlaying = isMine && state === 'playing';
  const isPaused  = isMine && state === 'paused';

  const sizes = {
    sm: 'w-8 h-8 text-sm',
    md: 'w-9 h-9 text-base',
    lg: 'w-11 h-11 text-lg',
  };

  const handleClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    // Shu element ovozda — pauza/davom
    if (isMine) {
      ttsManager.togglePause();
      return;
    }

    // Boshqa narsa ovozda bo'lsa to'xtatib, yangisini boshlaymiz
    ttsManager.setLoading(id);
    try {
      const text = await getText();
      ttsManager.speak(id, text);
    } catch {
      ttsManager.stop();
    }
  };

  const handleStop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    ttsManager.stop();
  };

  const icon = isLoading ? '⏳' : isPlaying ? '⏸️' : isPaused ? '▶️' : '🔊';

  const colorClass = isPlaying
    ? 'bg-green-100 text-green-700'
    : isPaused
    ? 'bg-yellow-100 text-yellow-700'
    : 'bg-blue-50 hover:bg-blue-100 text-blue-600';

  return (
    <div className="flex items-center gap-1.5" onClick={e => e.stopPropagation()}>
      <button onClick={handleClick} disabled={isLoading}
        className={`${sizes[size]} rounded-xl flex items-center justify-center transition-colors flex-shrink-0 disabled:opacity-60 ${colorClass}`}>
        {icon}
      </button>
      {withStop && isMine && (isPlaying || isPaused) && (
        <button onClick={handleStop}
          className={`${sizes[size]} rounded-xl flex items-center justify-center bg-red-100 hover:bg-red-200 text-red-600 transition-colors flex-shrink-0`}>
          ⏹️
        </button>
      )}
    </div>
  );
}
