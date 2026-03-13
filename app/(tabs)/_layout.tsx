import { Tabs } from "expo-router";
import { LayoutDashboard, ScanLine, List, FileDown } from "lucide-react-native";
import { useT } from "@/ThemeContext";

export default function TabLayout() {
  const T = useT();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: T.brand,
        tabBarInactiveTintColor: T.inkMuted,
        tabBarStyle: {
          backgroundColor: T.surface,
          borderTopColor: T.border,
          borderTopWidth: 1,
          height: 72,
          paddingBottom: 11,
          paddingTop: 7,
          paddingHorizontal: 6,
        },
        tabBarLabelStyle: {
          fontSize: 9.5,
          fontWeight: "500",
          letterSpacing: 0.2,
        },
        tabBarItemStyle: {
          borderRadius: 11,
          paddingVertical: 4,
        },
        tabBarActiveBackgroundColor: T.brandDim,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color, focused }) => (
            <LayoutDashboard size={18} strokeWidth={focused ? 2 : 1.5} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="scan"
        options={{
          title: "Scan",
          tabBarIcon: ({ color, focused }) => (
            <ScanLine size={18} strokeWidth={focused ? 2 : 1.5} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="receipts"
        options={{
          title: "Receipts",
          tabBarIcon: ({ color, focused }) => (
            <List size={18} strokeWidth={focused ? 2 : 1.5} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="export"
        options={{
          title: "Export",
          tabBarIcon: ({ color, focused }) => (
            <FileDown size={18} strokeWidth={focused ? 2 : 1.5} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
