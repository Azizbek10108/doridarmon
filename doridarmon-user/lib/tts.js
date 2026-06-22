'use client';

// Global TTS boshqaruvchisi — bitta vaqtda faqat bitta ovoz
class TTSManager {
  constructor() {
    this.currentId = null;
    this.listeners = new Set();
    this.state = 'idle'; // idle | loading | playing | paused
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify() {
    this.listeners.forEach(fn => fn({ id: this.currentId, state: this.state }));
  }

  setLoading(id) {
    this.currentId = id;
    this.state = 'loading';
    this.notify();
  }

  speak(id, text) {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();

    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ru-RU';
    u.rate = 0.85;

    u.onstart = () => {
      this.currentId = id;
      this.state = 'playing';
      this.notify();
    };
    u.onend = () => {
      this.currentId = null;
      this.state = 'idle';
      this.notify();
    };
    u.onerror = () => {
      this.currentId = null;
      this.state = 'idle';
      this.notify();
    };

    window.speechSynthesis.speak(u);
  }

  pause() {
    if (window.speechSynthesis?.speaking && !window.speechSynthesis.paused) {
      window.speechSynthesis.pause();
      this.state = 'paused';
      this.notify();
    }
  }

  resume() {
    if (window.speechSynthesis?.paused) {
      window.speechSynthesis.resume();
      this.state = 'playing';
      this.notify();
    }
  }

  togglePause() {
    if (this.state === 'playing') this.pause();
    else if (this.state === 'paused') this.resume();
  }

  stop() {
    window.speechSynthesis?.cancel();
    this.currentId = null;
    this.state = 'idle';
    this.notify();
  }

  isActive(id) {
    return this.currentId === id;
  }
}

export const ttsManager = new TTSManager();
