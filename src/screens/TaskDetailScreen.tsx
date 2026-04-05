import React, { useEffect, useState } from "react";
import { Text, TextInput, Pressable, ScrollView } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import CalendarPicker from "../features/tasks/components/CalendarPicker.native";
import TimePicker from "../features/tasks/components/TimePicker.native";
import { combineDateTime, toTimeString } from "../utils/date";
import { useTaskStore } from "@/core/store/taskStore";
import type { RootStackParamList } from "../navigation/AppNavigator";

type Props = NativeStackScreenProps<RootStackParamList, "TaskDetail">;

export default function TaskDetailScreen({ route, navigation }: Props) {
  const { id, pillarId } = route.params;

  const tasks = useTaskStore((state) => state.tasks);
  const fetchTasks = useTaskStore((state) => state.fetchTasks);
  const updateTaskInStore = useTaskStore((state) => state.updateTaskInStore);
  const deleteTask = useTaskStore((state) => state.deleteTaskFromStore);

  const task = tasks.find((t) => t.id === id);

  const [title, setTitle] = useState("");
  const [date, setDate] = useState<Date | null>(null);
  const [time, setTime] = useState<string | null>(null);

  useFocusEffect(
    React.useCallback(() => {
      void fetchTasks(pillarId);
    }, [pillarId, fetchTasks])
  );

  useEffect(() => {
    if (!task) return;
    setTitle(task.title ?? "");
    if (task.dueDate) {
      const parsed = new Date(task.dueDate);
      if (!Number.isNaN(parsed.getTime())) {
        setDate(parsed);
        setTime(toTimeString(parsed));
      }
    } else {
      setDate(null);
      setTime(null);
    }
  }, [task]);

  const handleSave = () => {
    if (!title.trim()) return;

    let deadline: string | null | undefined;
    if (date && time) {
      deadline = combineDateTime(date, time);
    } else if (date) {
      deadline = combineDateTime(date, null);
    } else {
      deadline = null;
    }

    updateTaskInStore(id, { title: title.trim(), dueDate: deadline });

    navigation.goBack();
  };

  const handleDelete = async () => {
    await deleteTask(id);
    navigation.goBack();
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: "#000" }} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <Text style={{ color: "white", fontSize: 20 }}>Edit Task</Text>

      <TextInput
        value={title}
        onChangeText={setTitle}
        style={{
          marginTop: 20,
          padding: 12,
          backgroundColor: "#222",
          color: "white",
          borderRadius: 8
        }}
      />

      <Text style={{ color: "rgba(255,255,255,0.7)", marginTop: 16, marginBottom: 4 }}>Deadline</Text>

      <CalendarPicker selectedDate={date} onSelect={setDate} />

      <TimePicker selectedTime={time} onSelect={setTime} />

      <Pressable
        onPress={() => void handleSave()}
        style={{
          marginTop: 20,
          padding: 14,
          backgroundColor: "#1f7a1f",
          borderRadius: 8
        }}
      >
        <Text style={{ color: "white", textAlign: "center" }}>Save Changes</Text>
      </Pressable>

      <Pressable
        onPress={() => void handleDelete()}
        style={{
          marginTop: 20,
          padding: 14,
          backgroundColor: "#7a1f1f",
          borderRadius: 8
        }}
      >
        <Text style={{ color: "white", textAlign: "center" }}>Delete Task</Text>
      </Pressable>
    </ScrollView>
  );
}
