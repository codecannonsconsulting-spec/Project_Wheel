import { useEffect, useRef, useState } from "react";
import { getCenteredValue, snapToCenter } from "./CenterSelector";

type TimePickerProps = {
  value?: string;
  onChange: (time: string) => void;
};

const TimePicker = ({ value: _value, onChange }: TimePickerProps) => {
  const hours = Array.from({ length: 12 }, (_, i) => i + 1);
  const minutes = Array.from({ length: 60 }, (_, i) =>
    String(i).padStart(2, "0")
  );

  const [hour, setHour] = useState<string | null>(null);
  const [minute, setMinute] = useState<string | null>(null);
  const [ampm, setAmpm] = useState<string | null>(null);
  const hourRef = useRef<HTMLDivElement | null>(null);
  const minuteRef = useRef<HTMLDivElement | null>(null);
  const ampmRef = useRef<HTMLDivElement | null>(null);
  const scrollTimeoutRef = useRef<number | null>(null);

  const update = (h: string, m: string, a: string) => {
    onChange(`${h}:${m} ${a}`);
  };

  const scrollToChild = (container: HTMLDivElement | null, value: string) => {
    if (!container) return;
    const target = Array.from(container.children).find(
      (child) => (child as HTMLDivElement).dataset.value === value
    ) as HTMLDivElement | undefined;
    if (!target) return;
    container.scrollTo({
      top:
        target.offsetTop -
        container.clientHeight / 2 +
        target.clientHeight / 2,
      behavior: "smooth"
    });
  };

  const handleScrollEnd = () => {
    snapToCenter(hourRef.current);
    snapToCenter(minuteRef.current);
    snapToCenter(ampmRef.current);

    const hourValue = getCenteredValue(hourRef.current);
    const minuteValue = getCenteredValue(minuteRef.current);
    const ampmValue = getCenteredValue(ampmRef.current);

    setHour(hourValue ?? null);
    setMinute(minuteValue ?? null);
    setAmpm(ampmValue ?? null);

    if (hourValue && minuteValue && ampmValue) {
      update(hourValue, minuteValue, ampmValue);
    }
  };

  const handleScroll = () => {
    if (scrollTimeoutRef.current) {
      window.clearTimeout(scrollTimeoutRef.current);
    }
    scrollTimeoutRef.current = window.setTimeout(() => {
      handleScrollEnd();
    }, 120);
  };

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      handleScrollEnd();
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  return (
    <div
      className="relative mt-6 flex justify-center gap-6 rounded-2xl p-3 text-white"
      style={{ background: "var(--bg-secondary)" }}
    >
      <div className="center-highlight" />
      <div
        ref={hourRef}
        className="scrollbar-hide scroll-column snap-y snap-mandatory touch-pan-y overscroll-contain"
        style={{ WebkitOverflowScrolling: "touch" }}
        onScroll={handleScroll}
      >
        <div style={{ height: "70px" }} />
        {hours.map((h) => {
          const value = String(h).padStart(2, "0");
          const selected = hour === value;
          return (
            <div
              key={h}
              data-value={value}
              onClick={() => scrollToChild(hourRef.current, value)}
              className={`scroll-item cursor-pointer snap-center ${
                selected ? "time-selected" : ""
              }`}
              style={{
                color: selected ? "var(--accent-primary)" : "var(--text-tertiary)",
                fontWeight: selected ? "600" : "400"
              }}
            >
              {h}
            </div>
          );
        })}
        <div style={{ height: "70px" }} />
      </div>

      <div
        ref={minuteRef}
        className="scrollbar-hide scroll-column snap-y snap-mandatory touch-pan-y overscroll-contain"
        style={{ WebkitOverflowScrolling: "touch" }}
        onScroll={handleScroll}
      >
        <div style={{ height: "70px" }} />
        {minutes.map((m) => {
          const selected = minute === m;
          return (
            <div
              key={m}
              data-value={m}
              onClick={() => scrollToChild(minuteRef.current, m)}
              className={`scroll-item cursor-pointer snap-center ${
                selected ? "time-selected" : ""
              }`}
              style={{
                color: selected ? "var(--accent-primary)" : "var(--text-tertiary)",
                fontWeight: selected ? "600" : "400"
              }}
            >
              {m}
            </div>
          );
        })}
        <div style={{ height: "70px" }} />
      </div>

      <div
        ref={ampmRef}
        className="scrollbar-hide scroll-column snap-y snap-mandatory touch-pan-y overscroll-contain"
        style={{ WebkitOverflowScrolling: "touch" }}
        onScroll={handleScroll}
      >
        <div style={{ height: "70px" }} />
        {["AM", "PM"].map((a) => {
          const selected = ampm === a;
          return (
            <div
              key={a}
              data-value={a}
              onClick={() => scrollToChild(ampmRef.current, a)}
              className={`scroll-item cursor-pointer snap-center ${
                selected ? "time-selected" : ""
              }`}
              style={{
                color: selected ? "var(--accent-primary)" : "var(--text-tertiary)",
                fontWeight: selected ? "600" : "400"
              }}
            >
              {a}
            </div>
          );
        })}
        <div style={{ height: "70px" }} />
      </div>
    </div>
  );
};

export default TimePicker;
