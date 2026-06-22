'use client';
import { useEffect, useState } from 'react';
import { ttsManager } from '@/lib/tts';

export function useTts() {
  const [status, setStatus] = useState({ id: null, state: 'idle' });

  useEffect(() => {
    return ttsManager.subscribe(setStatus);
  }, []);

  return status; // { id, state: idle|loading|playing|paused }
}
