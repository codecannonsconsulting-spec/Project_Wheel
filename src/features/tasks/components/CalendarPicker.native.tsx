import { useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";

type CalendarPickerProps = {
  selectedDate: Date | null;
  onSelect: (date: Date) => void;
};

const CalendarPicker = ({ selectedDate, onSelect }: CalendarPickerProps) => {
  const [currentDate, setCurrentDate] = useState(() => new Date());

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
    setCurrentDate(new Date(year, month + dir, 1));
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Pressable onPress={() => changeMonth(-1)} hitSlop={8}>
          <Text style={styles.nav}>←</Text>
        </Pressable>
        <Text style={styles.monthTitle}>
          {currentDate.toLocaleString("default", { month: "long" })} {year}
        </Text>
        <Pressable onPress={() => changeMonth(1)} hitSlop={8}>
          <Text style={styles.nav}>→</Text>
        </Pressable>
      </View>

      <View style={styles.weekRow}>
        {["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"].map((day) => (
          <Text key={day} style={styles.weekLabel}>
            {day}
          </Text>
        ))}
      </View>

      <View style={styles.grid}>
        {days.map((day, index) => (
          <View key={`${index}-${day?.toDateString() ?? "empty"}`} style={styles.cell}>
            {day ? (
              <Pressable
                onPress={() => onSelect(day)}
                style={[
                  styles.dayBtn,
                  selectedDate && day.toDateString() === selectedDate.toDateString() && styles.daySelected
                ]}
              >
                <Text
                  style={[
                    styles.dayText,
                    selectedDate && day.toDateString() === selectedDate.toDateString() && styles.dayTextSelected
                  ]}
                >
                  {day.getDate()}
                </Text>
              </Pressable>
            ) : null}
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { marginTop: 12 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
    paddingHorizontal: 8
  },
  nav: { color: "rgba(255,255,255,0.7)", fontSize: 22 },
  monthTitle: { color: "#fff", fontSize: 16, fontWeight: "600" },
  weekRow: { flexDirection: "row", marginBottom: 8 },
  weekLabel: {
    flex: 1,
    textAlign: "center",
    color: "rgba(255,255,255,0.45)",
    fontSize: 11
  },
  grid: { flexDirection: "row", flexWrap: "wrap" },
  cell: { width: "14.28%", alignItems: "center", marginBottom: 10 },
  dayBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center"
  },
  daySelected: { backgroundColor: "rgba(249,115,22,0.35)" },
  dayText: { color: "rgba(255,255,255,0.65)", fontSize: 14 },
  dayTextSelected: { color: "#fff", fontWeight: "600" }
});

export default CalendarPicker;
