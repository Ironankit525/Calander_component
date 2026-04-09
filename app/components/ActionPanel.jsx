import { format, eachDayOfInterval } from 'date-fns';
import { Bell, ListChecks } from 'lucide-react';

/**
 * ActionPanel — The reminder/todo action menu shown when a date is clicked.
 * Used in both desktop (popup) and mobile (bottom panel) modes.
 */
export default function ActionPanel({
  targetDate,
  isMobile,
  schedule,
  setSchedule,
  actionView,
  setActionView,
  actionType,
  setActionType,
  actionText,
  setActionText,
  rangeMode,
  rangeSelection,
  setRangeSelection,
  setActiveActionDate,
}) {
  const day = targetDate;
  const dateStr = format(day, 'yyyy-MM-dd');
  const dayData = schedule[dateStr];

  return (
    <div
      className={isMobile ? 'mobile-action-panel' : 'action-menu'}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Mobile Task List Preview */}
      {isMobile && actionView === 'menu' && dayData && (dayData.reminder?.text || dayData.todo?.text) && (
        <div className="mobile-task-list">
          <div className="mobile-task-header">{format(day, 'EEEE, MMM d')} Notes</div>
          {dayData.reminder?.text && (
            <div className="mobile-task-item reminder">
              <Bell size={15} strokeWidth={2.5} style={{ marginTop: 2 }} />
              <span className="task-text">{dayData.reminder.text}</span>
            </div>
          )}
          {dayData.todo?.text &&
            dayData.todo.text.split(/(?=\.)/).map((chunk, idx) => {
              const trimmed = chunk.trim();
              if (!trimmed) return null;
              const isTask = trimmed.startsWith('.');
              const isDone = dayData.todo.completedMap?.[trimmed];

              return (
                <div key={idx} className="mobile-task-item">
                  {isTask && (
                    <button
                      className={`hover-radio ${isDone ? 'completed' : ''}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSchedule((prev) => {
                          const existing = prev[dateStr] || {};
                          const todoData = existing.todo || {};
                          return {
                            ...prev,
                            [dateStr]: {
                              ...existing,
                              todo: {
                                ...todoData,
                                completedMap: {
                                  ...(todoData.completedMap || {}),
                                  [trimmed]: !isDone,
                                },
                              },
                            },
                          };
                        });
                      }}
                    />
                  )}
                  <span
                    className={`task-text ${isDone ? 'task-done' : ''}`}
                    style={{ marginLeft: isTask ? 0 : 26 }}
                  >
                    {isTask ? trimmed.substring(1).trim() : trimmed}
                  </span>
                </div>
              );
            })}
          <div className="mobile-task-divider" />
        </div>
      )}

      {/* Menu or Input View */}
      {actionView === 'menu' ? (
        <>
          <button
            onClick={() => {
              setActionType('reminder');
              setActionView('input');
              setActionText(schedule[format(day, 'yyyy-MM-dd')]?.reminder?.text || '');
            }}
          >
            Set Reminder
          </button>
          <button
            onClick={() => {
              setActionType('todo');
              setActionView('input');
              setActionText(schedule[format(day, 'yyyy-MM-dd')]?.todo?.text || '');
            }}
          >
            Add Todo
          </button>
        </>
      ) : (
        <div className="action-input-view">
          {actionType === 'reminder' ? (
            <div className="input-with-icon">
              <Bell size={16} className="input-icon reminder-icon" />
              <input
                type="text"
                autoFocus
                className="reminder-input"
                placeholder="Remind me to..."
                value={actionText}
                onChange={(e) => setActionText(e.target.value)}
              />
            </div>
          ) : (
            <div className="input-with-icon">
              <ListChecks size={16} className="input-icon todo-icon" />
              <textarea
                autoFocus
                className="todo-input"
                placeholder="To do..."
                value={actionText}
                onChange={(e) => setActionText(e.target.value)}
              />
            </div>
          )}
          <div className="action-actions">
            <button
              className="save-btn"
              onClick={() => {
                setSchedule((prev) => {
                  let dateStrs = [format(day, 'yyyy-MM-dd')];
                  if (rangeMode && rangeSelection.start && rangeSelection.end) {
                    dateStrs = eachDayOfInterval({
                      start: rangeSelection.start,
                      end: rangeSelection.end,
                    }).map((d) => format(d, 'yyyy-MM-dd'));
                  }

                  let newState = { ...prev };
                  dateStrs.forEach((ds) => {
                    const existing = newState[ds] || {};
                    newState[ds] = {
                      ...existing,
                      [actionType]: {
                        text: actionText,
                        ...(actionType === 'todo'
                          ? { completedMap: existing.todo?.completedMap || {} }
                          : {}),
                      },
                    };
                  });
                  return newState;
                });
                setActiveActionDate(null);
                if (rangeMode) setRangeSelection({ start: null, end: null });
              }}
            >
              Save
            </button>
            <button
              className="cancel-btn"
              onClick={() => {
                setActiveActionDate(null);
                if (rangeMode) setRangeSelection({ start: null, end: null });
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
