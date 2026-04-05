import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  NativeSyntheticEvent,
  NativeScrollEvent
} from "react-native";

const ITEM_H = 44;
const PAD = ITEM_H * 2;

const hours = Array.from({ length: 12 }, (_, i) => i + 1);
const minutes = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0"));
const AMPM: Array<"AM" | "PM"> = ["AM", "PM"];

type TimePickerProps = {
  selectedTime: string | null;
  onSelect: (time: string) => void;
};

const parseTime = (s: string | null) => {
  if (!s) return null;
  const parts = s.trim().split(/\s+/);
  if (parts.length < 2) return null;
  const period = parts[parts.length - 1] as "AM" | "PM";
  const timePart = parts.slice(0, -1).join(" ");
  const [hh, mm] = timePart.split(":");
  if (!hh || !mm) return null;
  const h = Number(hh);
  if (!Number.isFinite(h) || h < 1 || h > 12) return null;
  const ap: "AM" | "PM" = period === "PM" ? "PM" : "AM";
  return { h, m: mm.padStart(2, "0"), ap };
};

const formatTime = (h: number, m: string, ap: "AM" | "PM") =>
  `${String(h).padStart(2, "0")}:${m} ${ap}`;

const TimePicker = ({ selectedTime, onSelect }: TimePickerProps) => {
  const [hour, setHour] = useState(1);
  const [minute, setMinute] = useState("00");
  const [ampm, setAmpm] = useState<"AM" | "PM">("AM");

  const hourRef = useRef<ScrollView>(null);
  const minRef = useRef<ScrollView>(null);
  const apRef = useRef<ScrollView>(null);

  const emit = useCallback(
    (nh: number, nm: string, na: "AM" | "PM") => {
      setHour(nh);
      setMinute(nm);
      setAmpm(na);
      onSelect(formatTime(nh, nm, na));
    },
    [onSelect]
  );

  useEffect(() => {
    const p = parseTime(selectedTime);
    if (p) {
      setHour(p.h);
      setMinute(p.m);
      setAmpm(p.ap);
    }
    const id = requestAnimationFrame(() => {
      const h = p?.h ?? 1;
      const m = p?.m ?? "00";
      const a = p?.ap ?? "AM";
      hourRef.current?.scrollTo({ y: (h - 1) * ITEM_H, animated: false });
      const mi = minutes.indexOf(m);
      minRef.current?.scrollTo({ y: (mi >= 0 ? mi : 0) * ITEM_H, animated: false });
      apRef.current?.scrollTo({ y: AMPM.indexOf(a) * ITEM_H, animated: false });
    });
    return () => cancelAnimationFrame(id);
  }, [selectedTime]);

  const snapIdx = (e: NativeSyntheticEvent<NativeScrollEvent>, len: number) => {
    const y = e.nativeEvent.contentOffset.y;
    let idx = Math.round(y / ITEM_H);
    return Math.max(0, Math.min(len - 1, idx));
  };

  const onHourEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const idx = snapIdx(e, hours.length);
    const nh = hours[idx];
    hourRef.current?.scrollTo({ y: idx * ITEM_H, animated: true });
    emit(nh, minute, ampm);
  };

  const onMinEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const idx = snapIdx(e, minutes.length);
    const nm = minutes[idx];
    minRef.current?.scrollTo({ y: idx * ITEM_H, animated: true });
    emit(hour, nm, ampm);
  };

  const onApEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const idx = snapIdx(e, AMPM.length);
    const na = AMPM[idx];
    apRef.current?.scrollTo({ y: idx * ITEM_H, animated: true });
    emit(hour, minute, na);
  };

  const col = (
    ref: RefObject<ScrollView | null>,
    items: (string | number)[],
    onEnd: (e: NativeSyntheticEvent<NativeScrollEvent>) => void
  ) => (
    <ScrollView
      ref={ref}
      style={styles.col}
      showsVerticalScrollIndicator={false}
      snapToInterval={ITEM_H}
      decelerationRate="fast"
      nestedScrollEnabled
      onMomentumScrollEnd={onEnd}
      contentContainerStyle={{ paddingVertical: PAD }}
    >
      {items.map((it) => (
        <View key={String(it)} style={styles.item}>
          <Text style={styles.itemText}>{it}</Text>
        </View>
      ))}
    </ScrollView>
  );

  return (
    <View style={styles.wrap}>
      <View style={styles.highlight} pointerEvents="none" />
      {col(hourRef, hours, onHourEnd)}
      {col(minRef, minutes, onMinEnd)}
      {col(apRef, AMPM, onApEnd)}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    marginTop: 16,
    flexDirection: "row",
    justifyContent: "center",
    gap: 20,
    borderRadius: 16,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: "#1a1a1c",
    height: 220,
    position: "relative"
  },
  highlight: {
    position: "absolute",
    left: 12,
    right: 12,
    top: "50%",
    marginTop: -ITEM_H / 2,
    height: ITEM_H,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "rgba(249,115,22,0.35)",
    backgroundColor: "rgba(249,115,22,0.08)",
    zIndex: 0
  },
  col: {
    flex: 1,
    maxHeight: 200,
    zIndex: 1
  },
  item: {
    height: ITEM_H,
    justifyContent: "center",
    alignItems: "center"
  },
  itemText: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 18,
    fontVariant: ["tabular-nums"]
  }
});

export default TimePicker;
