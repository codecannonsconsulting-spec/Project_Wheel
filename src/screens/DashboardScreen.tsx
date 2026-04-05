import React, { useCallback, useEffect, useState } from "react";
import { View, Text, FlatList, Pressable } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { getDashboard } from "../core/services/taskService";
import { initDB, LocalDB, type GoalRow } from "../core/localdb/db";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../navigation/AppNavigator";
import { statusLabel } from "../utils/date";
import { formatStatus } from "../utils/formatStatus";
import { colors } from "../theme/colors";

type DashboardRow = {
  goal_id: string;
  goal_title: string;
  goal_color: string;
  total_tasks: number;
  completed_tasks: number;
  progress: number;
  nearest_deadline: string | null;
  deadline_status: string;
};

type GoalListItem = {
  id: string;
  title: string;
  progress: number;
  nearest_deadline: string | null;
  deadline_status: string;
};

const fromGoals = (goals: GoalRow[]): GoalListItem[] =>
  goals.map((g) => ({
    id: g.id,
    title: g.title,
    progress: 0,
    nearest_deadline: null,
    deadline_status: "missing_deadline"
  }));

const fromApiRows = (rows: DashboardRow[]): GoalListItem[] =>
  rows.map((row) => ({
    id: row.goal_id,
    title: row.goal_title,
    progress: row.progress,
    nearest_deadline: row.nearest_deadline,
    deadline_status: row.deadline_status
  }));

type Props = NativeStackScreenProps<RootStackParamList, "Dashboard">;

export default function DashboardScreen({ navigation }: Props) {
  const [goals, setGoals] = useState<GoalListItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getDashboard();
      const list = Array.isArray(data) ? (data as DashboardRow[]) : [];
      for (const row of list) {
        LocalDB.upsertGoal({
          id: row.goal_id,
          title: row.goal_title,
          color: row.goal_color,
          created_at: new Date().toISOString()
        });
      }
      setGoals(fromApiRows(list));
    } catch {
      const localGoals = LocalDB.getGoals();
      setGoals(fromGoals(localGoals));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    initDB();
    const localGoals = LocalDB.getGoals();
    if (localGoals.length > 0) {
      setGoals(fromGoals(localGoals));
    }
    void loadDashboard();
  }, [loadDashboard]);

  useFocusEffect(
    React.useCallback(() => {
      void loadDashboard();
    }, [loadDashboard])
  );

  const renderItem = ({ item }: { item: GoalListItem }) => {
    const pct = Math.round((item.progress || 0) * 100);
    const subtitle = statusLabel(item.deadline_status, item.nearest_deadline);
    const statusColor =
      item.deadline_status === "deadline_missed"
        ? colors.danger
        : item.deadline_status === "deadline_soon"
          ? colors.warning
          : colors.textSecondary;

    return (
      <Pressable
        onPress={() => navigation.navigate("GoalDetail", { id: item.id })}
        style={{
          padding: 16,
          margin: 10,
          backgroundColor: colors.card,
          borderRadius: 12
        }}
      >
        <Text style={{ color: colors.textPrimary, fontSize: 18 }}>{item.title}</Text>

        <Text style={{ color: colors.textSecondary, marginTop: 4 }}>Progress: {pct}%</Text>

        <Text style={{ color: statusColor, marginTop: 6 }}>{formatStatus(item.deadline_status)}</Text>

        {subtitle ? (
          <Text style={{ color: statusColor, marginTop: 4, fontSize: 13 }}>{subtitle}</Text>
        ) : null}
      </Pressable>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: 40 }}>
      <Text style={{ color: colors.textPrimary, fontSize: 24, marginLeft: 16 }}>Your Goals</Text>

      {loading && <Text style={{ color: colors.textSecondary }}>Loading...</Text>}

      <FlatList
        data={goals}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
      />
    </View>
  );
}
