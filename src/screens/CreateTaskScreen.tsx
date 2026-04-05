import { useEffect, useState } from "react";
import { Text, TextInput, Pressable, ScrollView } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import CalendarPicker from "../features/tasks/components/CalendarPicker.native";
import TimePicker from "../features/tasks/components/TimePicker.native";
import { combineDateTime } from "../utils/date";
import { useTaskStore } from "@/core/store/taskStore";
import type { RootStackParamList } from "../navigation/AppNavigator";

type Props = NativeStackScreenProps<RootStackParamList, "CreateTask">;

export default function CreateTaskScreen({ route, navigation }: Props) {
  const addTask = useTaskStore((state) => state.addTask);

  useEffect(() => {
    console.log("RECEIVED pillarId:", route.params.pillarId);
  }, [route.params.pillarId]);

  const [title, setTitle] = useState("");
  const [date, setDate] = useState<Date | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [isDaily, setIsDaily] = useState(false);

  const handleCreate = async () => {
    if (!title.trim()) return;

    let deadline: string | undefined;
    if (date && time) {
      deadline = combineDateTime(date, time);
    }

    await addTask({
      pillar_id: route.params.pillarId,
      title,
      deadline,
      isDaily
    });

    console.log("Task created:", title);

    setTimeout(() => {
      navigation.goBack();
    }, 50);
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: "#000" }} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <Text style={{ color: "white", fontSize: 20 }}>Create Task</Text>

      <TextInput
        value={title}
        onChangeText={setTitle}
        placeholder="Task title"
        placeholderTextColor="#666"
        style={{
          marginTop: 20,
          padding: 12,
          backgroundColor: "#222",
          color: "white",
          borderRadius: 8
        }}
      />

      <Text style={{ color: "rgba(255,255,255,0.7)", marginTop: 16, marginBottom: 4 }}>Deadline (optional)</Text>

      <CalendarPicker selectedDate={date} onSelect={setDate} />

      <TimePicker selectedTime={time} onSelect={setTime} />

      <Pressable onPress={() => setIsDaily(!isDaily)} style={{ marginTop: 16 }}>
        <Text style={{ color: isDaily ? "green" : "gray" }}>
          {isDaily ? "Daily Task ✓" : "Make Daily"}{" "}
        </Text>
      </Pressable>

      <Pressable
        onPress={() => void handleCreate()}
        style={{
          marginTop: 20,
          padding: 14,
          backgroundColor: "#1f7a1f",
          borderRadius: 8
        }}
      >
        <Text style={{ color: "white", textAlign: "center" }}>Save Task</Text>
      </Pressable>
    </ScrollView>
  );
}
