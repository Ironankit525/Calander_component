import { Monitor, Smartphone, Moon, Sun, CalendarDays } from 'lucide-react';

/**
 * Toolbar — Bottom bar with view mode toggle, range mode, and dark mode buttons.
 */
export default function Toolbar({
  viewMode,
  setViewMode,
  rangeMode,
  setRangeMode,
  setRangeSelection,
  setActiveActionDate,
  isDark,
  setIsDark,
}) {
  return (
    <div className="toolbar">
      <button
        className={`tool-btn ${viewMode === 'desktop' ? 'active-tool' : ''}`}
        onClick={() => setViewMode('desktop')}
        title="Desktop View"
      >
        <Monitor size={18} fill={viewMode === 'desktop' ? 'currentColor' : 'none'} />
      </button>
      <button
        className={`tool-btn ${viewMode === 'mobile' ? 'active-tool' : ''}`}
        onClick={() => setViewMode('mobile')}
        title="Mobile View"
      >
        <Smartphone size={18} fill={viewMode === 'mobile' ? 'currentColor' : 'none'} />
      </button>
      <button
        className={`tool-btn ${rangeMode ? 'active-tool' : ''}`}
        onClick={() => {
          setRangeMode(!rangeMode);
          setRangeSelection({ start: null, end: null });
          setActiveActionDate(null);
        }}
        title="Range Mode"
      >
        <CalendarDays size={18} />
      </button>
      <button
        className="tool-btn"
        onClick={() => setIsDark(!isDark)}
        aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      >
        {isDark ? <Sun size={18} /> : <Moon size={18} />}
      </button>
    </div>
  );
}
