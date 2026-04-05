import { useRef, useState } from "react";

type CalendarPickerProps = {
  value: Date | null;
  onChange: (date: Date) => void;
};

const CalendarPicker = ({ value, onChange }: CalendarPickerProps) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const startXRef = useRef(0);
  const startTimeRef = useRef(0);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const days: Array<Date | null> = [];

  for (let i = 0; i < firstDay; i += 1) {
    days.push(null);
  }

  for (let d = 1; d <= daysInMonth; d += 1) {
    days.push(new Date(year, month, d));
  }

  const changeMonth = (dir: number) => {
    const newDate = new Date(year, month + dir, 1);
    setCurrentDate(newDate);
  };

  return (
    <div
      className="text-white touch-pan-y"
      onTouchStart={(event) => {
        startXRef.current = event.touches[0].clientX;
        startTimeRef.current = Date.now();
      }}
      onTouchEnd={(event) => {
        const endX = event.changedTouches[0].clientX;
        const diffX = startXRef.current - endX;
        const time = Date.now() - startTimeRef.current;
        const velocity = Math.abs(diffX) / Math.max(time, 1);

        if (Math.abs(diffX) > 30 || velocity > 0.5) {
          if (diffX > 0) {
            changeMonth(1);
          } else {
            changeMonth(-1);
          }
        }
      }}
    >
      <div className="mb-3 flex items-center justify-between px-2">
        <button
          type="button"
          onClick={() => changeMonth(-1)}
          className="text-xl text-white/70"
        >
          ←
        </button>
        <h3 className="text-base font-semibold tracking-wide">
          {currentDate.toLocaleString("default", { month: "long" })} {year}
        </h3>
        <button
          type="button"
          onClick={() => changeMonth(1)}
          className="text-xl text-white/70"
        >
          →
        </button>
      </div>

      <div className="mb-3 grid grid-cols-7 text-xs" style={{ color: "var(--text-tertiary)" }}>
        {["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"].map((day) => (
          <div key={day} className="text-center">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-2.5">
        {days.map((day, index) => (
          <div
            key={`${index}-${day?.toDateString() ?? "empty"}`}
            className="flex justify-center"
          >
            {day && (
              <button
                type="button"
                onClick={() => onChange(day)}
                className={`flex h-[34px] w-[34px] items-center justify-center rounded-full text-[14px] transition-all duration-150 ${
                  value && day.toDateString() === value.toDateString()
                    ? "selected-date"
                    : ""
                }`}
                style={{
                  color:
                    value && day.toDateString() === value.toDateString()
                      ? "var(--text-primary)"
                      : "var(--text-secondary)"
                }}
              >
                {day.getDate()}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default CalendarPicker;
