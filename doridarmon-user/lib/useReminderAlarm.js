'use client';
import { useEffect, useRef } from 'react';

// Signal ovozi — Web Audio API orqali, fayl kerak emas
function playAlarmSound() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const playBeep = (startTime, freq = 880) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = freq;
      osc.type = 'sine';
      gain.gain.setValueAtTime(0.3, startTime);
      gain.gain.exponentialRampToValueAtTime(0.01, startTime + 0.4);
      osc.start(startTime);
      osc.stop(startTime + 0.4);
    };
    const now = ctx.currentTime;
    // 3 marta bip-bip
    playBeep(now, 880);
    playBeep(now + 0.5, 880);
    playBeep(now + 1.0, 1100);
  } catch (e) {
    console.warn('Ovoz signal xatoligi:', e);
  }
}

function speakReminder(medicineName, note) {
  if (!window.speechSynthesis) return;
  const text = `Eslatma! ${medicineName} dorisini ichish vaqti keldi.${note ? ' ' + note : ''}`;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'ru-RU';
  u.rate = 0.9;
  window.speechSynthesis.speak(u);
}

function showNotification(medicineName, note) {
  if (!('Notification' in window)) return;
  if (Notification.permission === 'granted') {
    new Notification('💊 Dori ichish vaqti!', {
      body: `${medicineName}${note ? ' — ' + note : ''}`,
      icon: '/icon.png',
      requireInteraction: true,
    });
  }
}

const today = () => new Date().getDay() === 0 ? 7 : new Date().getDay(); // 1=Du...7=Ya

/**
 * Eslatmalarni har daqiqada tekshiradi, vaqt kelganda
 * signal + ovoz + brauzer bildirishnoma chiqaradi.
 * Bir kun ichida bir marta ishga tushadi (qayta-qayta chalmasligi uchun).
 */
export function useReminderAlarm(reminders) {
  const firedToday = useRef(new Set());

  useEffect(() => {
    // Bildirishnoma uchun ruxsat so'raymiz
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  useEffect(() => {
    if (!reminders || reminders.length === 0) return;

    const checkReminders = () => {
      const now = new Date();
      const currentTime = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
      const currentDay = today();
      const dateKey = now.toDateString();

      reminders.forEach(r => {
        if (!r.isActive) return;
        const days = (r.days || '').split(',').map(Number);
        if (!days.includes(currentDay)) return;
        if (r.reminderTime !== currentTime) return;

        const fireKey = `${r.id}-${dateKey}-${currentTime}`;
        if (firedToday.current.has(fireKey)) return;
        firedToday.current.add(fireKey);

        // Signal!
        playAlarmSound();
        showNotification(r.medicineName, r.note);
        setTimeout(() => speakReminder(r.medicineName, r.note), 800);
      });
    };

    checkReminders(); // darhol bir marta tekshirish
    const interval = setInterval(checkReminders, 30000); // har 30 soniyada
    return () => clearInterval(interval);
  }, [reminders]);
}
