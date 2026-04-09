import { format } from 'date-fns';

/**
 * HeroSection — Left panel with seasonal background image,
 * month/year display, editable quote, and month/year pickers.
 */
export default function HeroSection({
  currentMonth,
  setCurrentMonth,
  currentBgImage,
  customQuotes,
  setCustomQuotes,
  isEditingQuote,
  setIsEditingQuote,
  isMonthPickerOpen,
  setIsMonthPickerOpen,
  isYearPickerOpen,
  setIsYearPickerOpen,
  fileInputRef,
  handleFileChange,
}) {
  return (
    <div className="hero-section">
      <img src={currentBgImage} alt="Seasonal landscape" className="hero-bg" />
      <div className="hero-overlay"></div>
      <div className="hero-content">
        <h1>
          <span
            className="interactive-text"
            onClick={(e) => {
              e.stopPropagation();
              setIsMonthPickerOpen(true);
              setIsYearPickerOpen(false);
            }}
          >
            {format(currentMonth, 'MMMM').toUpperCase()}
          </span>
          <br />
          <span
            className="interactive-text year-text"
            onClick={(e) => {
              e.stopPropagation();
              setIsYearPickerOpen(true);
              setIsMonthPickerOpen(false);
            }}
          >
            {format(currentMonth, 'yyyy')}
          </span>
        </h1>

        {/* Editable Quote */}
        {isEditingQuote ? (
          <textarea
            className="quote-input"
            autoFocus
            rows={3}
            maxLength={120}
            value={
              customQuotes[currentMonth.getMonth()] ??
              "Capturing the transition of light\nand the preparation for winter's\nquietude."
            }
            onBlur={() => setIsEditingQuote(false)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                setIsEditingQuote(false);
              }
            }}
            onChange={(e) => {
              setCustomQuotes((prev) => ({
                ...prev,
                [currentMonth.getMonth()]: e.target.value,
              }));
            }}
          />
        ) : (
          <p
            className="editable-quote"
            onClick={(e) => {
              e.stopPropagation();
              setIsEditingQuote(true);
            }}
          >
            {customQuotes[currentMonth.getMonth()] ||
              "Capturing the transition of light\nand the preparation for winter's\nquietude."}
          </p>
        )}
      </div>

      {/* Month Picker Overlay */}
      {isMonthPickerOpen && (
        <div className="picker-overlay" onClick={() => setIsMonthPickerOpen(false)}>
          <div className="picker-content month-picker-grid" onClick={(e) => e.stopPropagation()}>
            {['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'].map(
              (m, idx) => (
                <button
                  key={m}
                  className={`picker-item ${currentMonth.getMonth() === idx ? 'active' : ''}`}
                  onClick={() => {
                    const newDate = new Date(currentMonth);
                    newDate.setMonth(idx);
                    setCurrentMonth(newDate);
                    setIsMonthPickerOpen(false);
                  }}
                >
                  {m}
                </button>
              )
            )}
          </div>
        </div>
      )}

      {/* Year Picker Overlay */}
      {isYearPickerOpen && (
        <div className="picker-overlay" onClick={() => setIsYearPickerOpen(false)}>
          <div className="picker-content year-picker-list" onClick={(e) => e.stopPropagation()}>
            {Array.from({ length: 51 }, (_, i) => 2000 + i).map((year) => (
              <button
                key={year}
                className={`picker-item ${currentMonth.getFullYear() === year ? 'active' : ''}`}
                onClick={() => {
                  const newDate = new Date(currentMonth);
                  newDate.setFullYear(year);
                  setCurrentMonth(newDate);
                  setIsYearPickerOpen(false);
                }}
              >
                {year}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Hidden File Input for Custom Backgrounds */}
      <input
        type="file"
        ref={fileInputRef}
        style={{ display: 'none' }}
        accept="image/*"
        onChange={handleFileChange}
      />
    </div>
  );
}
