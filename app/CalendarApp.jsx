'use client';

import { useState, useEffect, useRef } from 'react';
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  isSameMonth,
  eachDayOfInterval,
  startOfDay,
  addDays,
} from 'date-fns';

import HeroSection from './components/HeroSection';
import CalendarGrid from './components/CalendarGrid';
import Toolbar from './components/Toolbar';

// ─── Static month background paths ─────────────────────────────────
const monthImages = [
  '/assets/jan_bg.png', '/assets/feb_bg.png', '/assets/mar_bg.png',
  '/assets/apr_bg.png', '/assets/may_bg.png', '/assets/jun_bg.png',
  '/assets/jul_bg.png', '/assets/aug_bg.png', '/assets/sep_bg.png',
  '/assets/oct_bg.png', '/assets/nov_bg.png', '/assets/dec_bg.png',
];

// ─── Main Calendar App (state owner) ───────────────────────────────
function CalendarApp() {
  // ── Core state ──────────────────────────────────────────────────
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isDark, setIsDark] = useState(false);
  const [viewMode, setViewMode] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth <= 900 ? 'mobile' : 'desktop'
  );

  // ── Range selection ─────────────────────────────────────────────
  const [rangeMode, setRangeMode] = useState(false);
  const [rangeSelection, setRangeSelection] = useState({ current: null, completed: [] });

  // ── Hover ───────────────────────────────────────────────────────
  const [hoverInfo, setHoverInfo] = useState({ visible: false, x: 0, y: 0, dateStr: '', day: null });

  // ── Pickers ─────────────────────────────────────────────────────
  const [isMonthPickerOpen, setIsMonthPickerOpen] = useState(false);
  const [isYearPickerOpen, setIsYearPickerOpen] = useState(false);

  // ── Custom backgrounds (IndexedDB) ──────────────────────────────
  const [customBgs, setCustomBgs] = useState({});

  // ── Custom quotes (localStorage) ────────────────────────────────
  const [customQuotes, setCustomQuotes] = useState(() => {
    if (typeof window === 'undefined') return {};
    try {
      const saved = localStorage.getItem('cal_custom_quotes');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [isEditingQuote, setIsEditingQuote] = useState(false);

  // ── Schedule (localStorage) ─────────────────────────────────────
  const [schedule, setSchedule] = useState(() => {
    if (typeof window === 'undefined') return {};
    try {
      const saved = localStorage.getItem('cal_schedule');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // ── Action panel state ──────────────────────────────────────────
  const [activeActionDate, setActiveActionDate] = useState(null);
  const [actionView, setActionView] = useState('menu');
  const [actionType, setActionType] = useState('reminder');
  const [actionText, setActionText] = useState('');

  // ── Refs ────────────────────────────────────────────────────────
  const fileInputRef = useRef(null);

  // ═══════════════════════════════════════════════════════════════
  // EFFECTS
  // ═══════════════════════════════════════════════════════════════

  // IndexedDB Setup — load custom backgrounds
  useEffect(() => {
    const request = indexedDB.open('CalendarDB', 1);
    request.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains('backgrounds')) {
        db.createObjectStore('backgrounds');
      }
    };
    request.onsuccess = (e) => {
      const db = e.target.result;
      const transaction = db.transaction('backgrounds', 'readonly');
      const store = transaction.objectStore('backgrounds');
      const getAllRequest = store.openCursor();
      const loadedBgs = {};

      getAllRequest.onsuccess = (event) => {
        const cursor = event.target.result;
        if (cursor) {
          loadedBgs[cursor.key] = URL.createObjectURL(cursor.value);
          cursor.continue();
        } else {
          setCustomBgs(loadedBgs);
        }
      };
    };
  }, []);

  // Keyboard shortcut — press 'E' to upload background
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key.toLowerCase() === 'e') {
        const active = document.activeElement;
        const isInput = active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.isContentEditable;
        if (!isInput && !isMonthPickerOpen && !isYearPickerOpen) {
          fileInputRef.current?.click();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMonthPickerOpen, isYearPickerOpen]);

  // Persist schedule to localStorage
  useEffect(() => {
    localStorage.setItem('cal_schedule', JSON.stringify(schedule));
  }, [schedule]);

  // Persist custom quotes to localStorage
  useEffect(() => {
    localStorage.setItem('cal_custom_quotes', JSON.stringify(customQuotes));
  }, [customQuotes]);

  // Today's reminder alert
  useEffect(() => {
    const todayStr = format(todayStart, 'yyyy-MM-dd');
    const dayData = schedule[todayStr];

    if (dayData && dayData.reminder && dayData.reminder.text) {
      const lastAlert = localStorage.getItem('cal_last_alert');
      if (lastAlert !== todayStr) {
        setTimeout(() => alert(`Reminder for today: ${dayData.reminder.text}`), 500);
        localStorage.setItem('cal_last_alert', todayStr);
      }
    }
  }, [schedule]);

  // Dark mode body class
  useEffect(() => {
    if (isDark) {
      document.body.classList.add('dark');
    } else {
      document.body.classList.remove('dark');
    }
  }, [isDark]);

  // ═══════════════════════════════════════════════════════════════
  // DERIVED VALUES
  // ═══════════════════════════════════════════════════════════════

  const daysLabels = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

  const monthStart = startOfMonth(currentMonth);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
  const endDate = addDays(startDate, 41); // Always 42 days (6 weeks)
  const daysInMonth = eachDayOfInterval({ start: startDate, end: endDate });

  const todayStart = startOfDay(new Date());
  const activeDayLabel = format(todayStart, 'EEE').toUpperCase();
  const isCurrentMonth = isSameMonth(currentMonth, todayStart);

  const currentBgImage = customBgs[currentMonth.getMonth()] || monthImages[currentMonth.getMonth()];

  // ═══════════════════════════════════════════════════════════════
  // HANDLERS
  // ═══════════════════════════════════════════════════════════════

  const handlePrevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const handleNextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const handleToday = () => {
    const today = new Date();
    setCurrentMonth(today);
    setSelectedDate(today);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const monthIdx = currentMonth.getMonth();
      const request = indexedDB.open('CalendarDB', 1);
      request.onsuccess = (ev) => {
        const db = ev.target.result;
        const transaction = db.transaction('backgrounds', 'readwrite');
        const store = transaction.objectStore('backgrounds');
        store.put(file, monthIdx);

        transaction.oncomplete = () => {
          setCustomBgs((prev) => {
            if (prev[monthIdx]) URL.revokeObjectURL(prev[monthIdx]);
            return { ...prev, [monthIdx]: URL.createObjectURL(file) };
          });
        };
      };
    }
  };

  // ═══════════════════════════════════════════════════════════════
  // RENDER
  // ═══════════════════════════════════════════════════════════════

  return (
    <div
      className="layout"
      onClick={() => {
        setActiveActionDate(null);
        setIsMonthPickerOpen(false);
        setIsYearPickerOpen(false);
      }}
    >
      <div className={`widget-container ${viewMode === 'mobile' ? 'mobile-view' : 'desktop-view'}`}>
        {/* Left Side: Hero Image Panel */}
        <HeroSection
          currentMonth={currentMonth}
          setCurrentMonth={setCurrentMonth}
          currentBgImage={currentBgImage}
          customQuotes={customQuotes}
          setCustomQuotes={setCustomQuotes}
          isEditingQuote={isEditingQuote}
          setIsEditingQuote={setIsEditingQuote}
          isMonthPickerOpen={isMonthPickerOpen}
          setIsMonthPickerOpen={setIsMonthPickerOpen}
          isYearPickerOpen={isYearPickerOpen}
          setIsYearPickerOpen={setIsYearPickerOpen}
          fileInputRef={fileInputRef}
          handleFileChange={handleFileChange}
        />

        {/* Right Side: Calendar Grid */}
        <CalendarGrid
          handlePrevMonth={handlePrevMonth}
          handleNextMonth={handleNextMonth}
          handleToday={handleToday}
          isCurrentMonth={isCurrentMonth}
          daysLabels={daysLabels}
          daysInMonth={daysInMonth}
          monthStart={monthStart}
          todayStart={todayStart}
          activeDayLabel={activeDayLabel}
          dateFormat="d"
          rangeMode={rangeMode}
          setRangeMode={setRangeMode}
          rangeSelection={rangeSelection}
          setRangeSelection={setRangeSelection}
          hoverInfo={hoverInfo}
          setHoverInfo={setHoverInfo}
          schedule={schedule}
          setSchedule={setSchedule}
          activeActionDate={activeActionDate}
          setActiveActionDate={setActiveActionDate}
          actionView={actionView}
          setActionView={setActionView}
          actionType={actionType}
          setActionType={setActionType}
          actionText={actionText}
          setActionText={setActionText}
          viewMode={viewMode}
          setSelectedDate={setSelectedDate}
        />
      </div>

      {/* Bottom Toolbar */}
      <Toolbar
        viewMode={viewMode}
        setViewMode={setViewMode}
        rangeMode={rangeMode}
        setRangeMode={setRangeMode}
        setRangeSelection={setRangeSelection}
        setActiveActionDate={setActiveActionDate}
        isDark={isDark}
        setIsDark={setIsDark}
      />
    </div>
  );
}

export default CalendarApp;
