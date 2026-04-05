import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import DashboardScreen from "../screens/DashboardScreen";
import GoalDetailScreen from "../screens/GoalDetailScreen";
import CreateTaskScreen from "../screens/CreateTaskScreen";
import TaskDetailScreen from "../screens/TaskDetailScreen";

export type RootStackParamList = {
  Dashboard: undefined;
  GoalDetail: { id: string };
  CreateTask: { pillarId: string };
  TaskDetail: { id: string; pillarId: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Dashboard" component={DashboardScreen} />
        <Stack.Screen name="GoalDetail" component={GoalDetailScreen} />
        <Stack.Screen name="CreateTask" component={CreateTaskScreen} />
        <Stack.Screen name="TaskDetail" component={TaskDetailScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
