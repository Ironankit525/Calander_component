/**
 * HoverPopup — Floating popup that previews tasks/reminders on hover.
 * Positioned absolutely within the calendar grid.
 */
export default function HoverPopup({ hoverInfo, schedule, setSchedule }) {
  const dateData = schedule[hoverInfo.dateStr];
  const hasActualContent =
    dateData && (dateData.reminder?.text?.trim() || dateData.todo?.text?.trim());

  const visibilityClass =
    hoverInfo.visible && hoverInfo.dateStr && hasActualContent ? 'visible' : '';

  return (
    <div
      className={`shared-hover-popup ${visibilityClass}`}
      style={{
        transform: `translate(calc(${hoverInfo.x}px - 50%), calc(${hoverInfo.y}px - 100%))`,
      }}
    >
      {hoverInfo.dateStr && schedule[hoverInfo.dateStr] ? (
        <div className="hover-content">
          {/* Render Reminder if exists */}
          {schedule[hoverInfo.dateStr].reminder?.text && (
            <div className="hover-text-block reminder-hover">
              <span className="hover-text">{schedule[hoverInfo.dateStr].reminder.text}</span>
            </div>
          )}

          {/* Render Todos if exist */}
          {schedule[hoverInfo.dateStr].todo?.text &&
            (schedule[hoverInfo.dateStr].todo.text || '')
              .split(/(?=\.)/)
              .map((chunk, idx) => {
                const trimmed = chunk.trim();
                if (!trimmed) return null;
                const isTask = trimmed.startsWith('.');
                const isDone = schedule[hoverInfo.dateStr].todo.completedMap?.[trimmed];

                return (
                  <div key={idx} className={isTask ? 'hover-item' : 'hover-text-block'}>
                    {isTask && (
                      <button
                        className={`hover-radio ${isDone ? 'completed' : ''}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSchedule((prev) => {
                            const dd = prev[hoverInfo.dateStr] || {};
                            const todoData = dd.todo || {};
                            return {
                              ...prev,
                              [hoverInfo.dateStr]: {
                                ...dd,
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
                      ></button>
                    )}
                    <span className="hover-text">
                      {isTask ? trimmed.substring(1).trim() : trimmed}
                    </span>
                  </div>
                );
              })}
        </div>
      ) : null}
    </div>
  );
}
