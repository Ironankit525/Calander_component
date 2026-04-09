import { format, isSameMonth, isSameDay, isBefore } from 'date-fns';
import { ChevronLeft, ChevronRight, CalendarDays } from 'lucide-react';
import HoverPopup from './HoverPopup';
import ActionPanel from './ActionPanel';

/**
 * CalendarGrid — Right panel containing the navigation bar, day headers,
 * date cells, hover popup, and action panels.
 */
export default function CalendarGrid({
  // Navigation
  handlePrevMonth,
  handleNextMonth,
  handleToday,
  isCurrentMonth,
  // Grid data
  daysLabels,
  daysInMonth,
  monthStart,
  todayStart,
  activeDayLabel,
  dateFormat,
  // Range selection
  rangeMode,
  setRangeMode,
  rangeSelection,
  setRangeSelection,
  hoverInfo,
  setHoverInfo,
  // Schedule & actions
  schedule,
  setSchedule,
  activeActionDate,
  setActiveActionDate,
  actionView,
  setActionView,
  actionType,
  setActionType,
  actionText,
  setActionText,
  // View
  viewMode,
  setSelectedDate,
}) {
  return (
    <div className="calendar-section">
      {/* Navigation Bar */}
      <div 
        className="calendar-nav"
        style={{ justifyContent: 'space-between', width: '100%' }}
      >
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <button
            className={`tool-btn ${rangeMode ? 'active-tool' : ''}`}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setRangeMode(!rangeMode);
              setRangeSelection({ current: null, completed: [] });
              setActiveActionDate(null);
            }}
            title="Range Mode"
            style={
              rangeMode 
                ? { background: '#000', color: '#fff' } 
                : { background: 'transparent', color: 'inherit' }
            }
          >
            <CalendarDays size={18} />
          </button>
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <button className="nav-btn" onClick={handlePrevMonth} aria-label="Previous Month">
            <ChevronLeft size={14} strokeWidth={3} />
          </button>
          <button
            className={`today-badge ${isCurrentMonth ? 'disabled-badge' : ''}`}
            onClick={isCurrentMonth ? undefined : handleToday}
            disabled={isCurrentMonth}
          >
            {isCurrentMonth ? 'Today' : format(new Date(), 'd/M/yy')}
          </button>
          <button className="nav-btn" onClick={handleNextMonth} aria-label="Next Month">
            <ChevronRight size={14} strokeWidth={3} />
          </button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="calendar-grid" onMouseLeave={() => setHoverInfo((prev) => ({ ...prev, visible: false }))}>
        {/* Hover Popup */}
        <HoverPopup hoverInfo={hoverInfo} schedule={schedule} setSchedule={setSchedule} />

        {/* Day Headers */}
        {daysLabels.map((day, idx) => (
          <div
            key={`header-${idx}`}
            className={`day-header ${day === activeDayLabel && isCurrentMonth ? 'active-header' : ''} ${day === 'SUN' ? 'sunday-header' : ''}`}
          >
            {day}
          </div>
        ))}

        {/* Date Cells */}
        {daysInMonth.map((day) => {
          const formattedDate = format(day, dateFormat);

          let className = 'date-cell';
          if (!isSameMonth(day, monthStart)) className += ' prev-next-month';
          if (isSameDay(day, todayStart) && isCurrentMonth) className += ' today';

          const isCrossed = isBefore(day, todayStart);
          if (isCrossed) className += ' passed-day';

          // Range selection logic
          let isRangeStart = false;
          let isRangeEnd = false;
          let isRangeBetween = false;

          if (rangeMode) {
            const allRanges = [...(rangeSelection.completed || [])];
            if (rangeSelection.current?.start) {
              allRanges.push({
                start: rangeSelection.current.start,
                end: rangeSelection.current.end || (hoverInfo.visible && hoverInfo.day ? hoverInfo.day : null)
              });
            }

            allRanges.forEach(range => {
              if (range.end) {
                let rStart = range.start;
                let rEnd = range.end;
                if (isBefore(rEnd, rStart)) {
                  rStart = range.end;
                  rEnd = range.start;
                }

                if (isSameDay(day, rStart)) isRangeStart = true;
                if (isSameDay(day, rEnd)) isRangeEnd = true;

                if (isSameDay(rStart, rEnd)) {
                  isRangeStart = true;
                  isRangeEnd = true;
                } else {
                  if (isBefore(rStart, day) && isBefore(day, rEnd)) {
                    isRangeBetween = true;
                  }
                }
              } else if (range.start && isSameDay(day, range.start)) {
                isRangeStart = true;
                isRangeEnd = true; // when only start exists, it acts as a single circle until hovered
              }
            });
          }

          if (isRangeBetween) className += ' range-between';
          if (isRangeStart && rangeMode) className += ' range-start';
          if (isRangeEnd && rangeMode) className += ' range-end';

          const isActiveAction = activeActionDate && isSameDay(day, activeActionDate);
          if (isActiveAction) className += ' action-active';

          const dayData = schedule[format(day, 'yyyy-MM-dd')];
          if (dayData && dayData.reminder) className += ' has-reminder';

          return (
            <div
              key={`date-${day.toString()}`}
              className={className}
              onClick={(e) => {
                e.stopPropagation();
                if (!isCrossed) {
                  setSelectedDate(day);
                  if (rangeMode) {
                    if (!rangeSelection.current) {
                      setRangeSelection(prev => ({ ...prev, current: { start: day, end: null } }));
                      setActiveActionDate(null);
                    } else {
                      let newStart = rangeSelection.current.start;
                      let newEnd = day;
                      if (isBefore(newEnd, newStart)) {
                        newStart = day;
                        newEnd = rangeSelection.current.start;
                      }
                      setRangeSelection(prev => ({
                        completed: [...(prev.completed || []), { start: newStart, end: newEnd }],
                        current: null
                      }));
                      setActiveActionDate(newEnd);
                      setActionView('menu');
                      setActionText('');
                    }
                  } else {
                    if (!isActiveAction) {
                      setActiveActionDate(day);
                      setActionView('menu');
                      setActionText('');
                    } else {
                      setActiveActionDate(null);
                    }
                  }
                }
              }}
              onMouseEnter={(e) => {
                const el = e.currentTarget;
                setHoverInfo({
                  visible: true,
                  x: el.offsetLeft + el.offsetWidth / 2,
                  y: el.offsetTop - 8,
                  dateStr: format(day, 'yyyy-MM-dd'),
                  day: day,
                });
              }}
              style={{ cursor: isCrossed ? 'default' : 'pointer' }}
            >
              <span className="date-number">{formattedDate}</span>

              {/* Event Indicator Dot */}
              {(() => {
                const dd = schedule[format(day, 'yyyy-MM-dd')];
                if (!dd) return null;
                const hasTodo = !!dd.todo?.text?.trim();
                const hasReminder = !!dd.reminder?.text?.trim();
                if (!hasTodo && !hasReminder) return null;

                const items = (dd.todo?.text || '').split(/(?=\.)/).map((t) => t.trim()).filter((t) => t.startsWith('.'));
                const allDone = hasTodo && items.length > 0 && items.every((t) => dd.todo?.completedMap?.[t]);
                return (
                  <div className={`event-indicator ${allDone ? 'completed-indicator' : ''} ${hasReminder ? 'blinking-dot' : ''}`} />
                );
              })()}

              {/* Desktop Action Panel */}
              {isActiveAction && viewMode !== 'mobile' && (
                <ActionPanel
                  targetDate={day}
                  isMobile={false}
                  schedule={schedule}
                  setSchedule={setSchedule}
                  actionView={actionView}
                  setActionView={setActionView}
                  actionType={actionType}
                  setActionType={setActionType}
                  actionText={actionText}
                  setActionText={setActionText}
                  rangeMode={rangeMode}
                  rangeSelection={rangeSelection}
                  setRangeSelection={setRangeSelection}
                  setActiveActionDate={setActiveActionDate}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Mobile Action Panel */}
      {activeActionDate && viewMode === 'mobile' && (
        <ActionPanel
          targetDate={activeActionDate}
          isMobile={true}
          schedule={schedule}
          setSchedule={setSchedule}
          actionView={actionView}
          setActionView={setActionView}
          actionType={actionType}
          setActionType={setActionType}
          actionText={actionText}
          setActionText={setActionText}
          rangeMode={rangeMode}
          rangeSelection={rangeSelection}
          setRangeSelection={setRangeSelection}
          setActiveActionDate={setActiveActionDate}
        />
      )}
    </div>
  );
}
