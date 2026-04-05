import React from "react";
import { View, Text, FlatList, Pressable } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useShallow } from "zustand/react/shallow";
import { normalizePillarId, useTaskStore } from "@/core/store/taskStore";
import type { RootStackParamList } from "../navigation/AppNavigator";
import type { Task } from "../types/types";

type Props = NativeStackScreenProps<RootStackParamList, "GoalDetail">;

export default function GoalDetailScreen({ route, navigation }: Props) {
  const { id } = route.params;

  /** List is always driven by the store; new tasks show up as soon as addTask runs. */
  const allTasks = useTaskStore((state) => state.tasks);

  React.useEffect(() => {
    console.log("CURRENT GOAL ID:", id);
    console.log("ALL TASKS IN SCREEN:", allTasks);
  }, [id, allTasks]);

  React.useEffect(() => {
    console.log("RENDER TRIGGERED");
  }, [allTasks]);

  const { fetchTasks, toggleComplete } = useTaskStore(
    useShallow((state) => ({
      fetchTasks: state.fetchTasks,
      toggleComplete: state.toggleComplete
    }))
  );

  /** On focus: sync with server. List rendering does not depend on this completing first. */
  useFocusEffect(
    React.useCallback(() => {
      if (!id) return;
      void fetchTasks(id);
    }, [id, fetchTasks])
  );

  if (!id) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#000" }}>
        <Text style={{ color: "gray" }}>Loading...</Text>
      </View>
    );
  }

  const tasks = allTasks.filter(
    (t) => normalizePillarId(t.pillar_id) === normalizePillarId(id)
  );

  console.log("FILTER RESULT:", tasks);

  const renderItem = ({ item }: { item: Task }) => {
    return (
      <Pressable
        onPress={() =>
          navigation.navigate("TaskDetail", { id: item.id, pillarId: id })
        }
        onLongPress={() => void toggleComplete(item.id)}
        style={{
          padding: 16,
          margin: 8,
          borderRadius: 10,
          backgroundColor: item.completed ? "#1f7a1f" : "#333"
        }}
      >
        <Text style={{ color: "white", fontSize: 16 }}>{item.title}</Text>

        {item.dueDate ? (
          <Text style={{ color: "gray" }}>
            Due: {new Date(item.dueDate).toLocaleString()}
          </Text>
        ) : null}
      </Pressable>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#000", paddingTop: 40 }}>
      <Pressable
        onPress={() => navigation.navigate("CreateTask", { pillarId: id })}
        style={{
          margin: 16,
          padding: 12,
          backgroundColor: "#444",
          borderRadius: 8
        }}
      >
        <Text style={{ color: "white" }}>+ Add Task</Text>
      </Pressable>

      <Text style={{ color: "white", fontSize: 22, marginLeft: 16 }}>Tasks</Text>

      <FlatList
        data={tasks}
        extraData={tasks}
        keyExtractor={(item) => item.id + item.title}
        renderItem={renderItem}
        removeClippedSubviews={false}
      />
    </View>
  );
}
