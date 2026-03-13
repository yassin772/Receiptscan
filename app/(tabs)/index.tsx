import React, { useState, useCallback } from "react";
import { View, Text, ScrollView, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useFocusEffect } from "expo-router";
import { Camera, TrendingUp, FileSpreadsheet, ChevronRight, BarChart3 } from "lucide-react-native";
import { useT } from "@/ThemeContext";
import { useReceipts } from "@/receipts/hooks/useReceipts";
import { toUIReceipt, type UIReceipt } from "@/receipts/types/receipt";
import { CATEGORIES } from "@/categories";
import { HeroCard } from "@/components/HeroCard";
import { Surface } from "@/components/Surface";
import { PrimaryButton, SecondaryButton } from "@/components/PrimaryButton";
import { CategoryBreakdown } from "@/components/CategoryBreakdown";
import { ReceiptRow } from "@/components/ReceiptRow";

export default function DashboardScreen() {
  const T = useT();
  const { receipts: rawReceipts, refresh } = useReceipts();
  const [showAll, setShowAll] = useState(false);

  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));

  const receipts: UIReceipt[] = rawReceipts.map(toUIReceipt);
  const marchReceipts = receipts.filter((r) => r.isoDate.startsWith("2026-03"));
  const total = marchReceipts.reduce((s, r) => s + parseFloat(r.amount), 0).toFixed(2);
  const vatTotal = marchReceipts.reduce((s, r) => s + parseFloat(r.vatDisplay), 0).toFixed(2);
  const shown = showAll ? receipts : receipts.slice(0, 5);
  const catCount = CATEGORIES.filter((c) => marchReceipts.some((r) => r.category === c.label)).length;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: T.bg }}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 22, paddingBottom: 40 }}>
        {/* Header */}
        <View style={{ paddingTop: 26, paddingBottom: 22, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <View>
            <Text style={{ fontSize: 11, fontWeight: "500", color: T.inkMuted, letterSpacing: 0.8, textTransform: "uppercase", marginBottom: 3 }}>March 2026</Text>
            <Text style={{ fontSize: 21, fontWeight: "700", color: T.ink, letterSpacing: -0.6, lineHeight: 25 }}>Alex Johnson</Text>
          </View>
          <Pressable
            onPress={() => router.push("/profile")}
            style={({ pressed }) => ({
              width: 36, height: 36, borderRadius: 10,
              backgroundColor: T.brand,
              alignItems: "center", justifyContent: "center",
              shadowColor: T.brand, shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.3, shadowRadius: 6, elevation: 4,
              transform: [{ scale: pressed ? 0.91 : 1 }],
              opacity: pressed ? 0.82 : 1,
            })}
          >
            <Text style={{ fontSize: 12, fontWeight: "700", color: "#fff" }}>AJ</Text>
          </Pressable>
        </View>

        {/* Hero card */}
        <HeroCard style={{ marginBottom: 18 }}>
          <Text style={{ fontSize: 44, fontWeight: "600", color: "#fff", letterSpacing: -2.2, lineHeight: 44, marginBottom: 8, fontVariant: ["tabular-nums"] }}>
            ${total}
          </Text>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 0 }}>
            <Text style={{ fontSize: 12.5, color: "rgba(255,255,255,0.48)" }}>Spent this month</Text>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 3, backgroundColor: "rgba(74,222,128,0.15)", borderRadius: 99, paddingHorizontal: 7, paddingVertical: 2 }}>
              <TrendingUp size={9} strokeWidth={2.3} color="#4ade80" />
              <Text style={{ fontSize: 10, fontWeight: "600", color: "#4ade80" }}>+12%</Text>
            </View>
          </View>
          <View style={{ height: 1, backgroundColor: "rgba(255,255,255,0.08)", marginVertical: 18, marginBottom: 16 }} />
          <View style={{ flexDirection: "row" }}>
            {[
              { val: `$${vatTotal}`, lbl: "VAT Total", mono: true },
              { val: `${marchReceipts.length}`, lbl: "Receipts", mono: false },
              { val: `${catCount}`, lbl: "Categories", mono: false },
            ].map((item, i) => (
              <View key={i} style={{ flex: 1, paddingLeft: i > 0 ? 16 : 0, borderLeftWidth: i > 0 ? 1 : 0, borderLeftColor: "rgba(255,255,255,0.08)" }}>
                <Text style={{ fontSize: 17, fontWeight: "600", color: "rgba(255,255,255,0.92)", letterSpacing: item.mono ? -0.5 : -0.1, marginBottom: 3, fontVariant: item.mono ? ["tabular-nums"] : undefined }}>
                  {item.val}
                </Text>
                <Text style={{ fontSize: 10.5, color: "rgba(255,255,255,0.38)" }}>{item.lbl}</Text>
              </View>
            ))}
          </View>
        </HeroCard>

        {/* CTAs */}
        <View style={{ gap: 10, marginBottom: 24 }}>
          <PrimaryButton onPress={() => router.push("/(tabs)/scan")} icon={Camera} label="Add Receipt" />
          <SecondaryButton onPress={() => router.push("/(tabs)/export")} icon={FileSpreadsheet} label="Export Expenses" />
        </View>

        {/* Breakdown */}
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 13 }}>
          <Text style={{ fontSize: 10.5, fontWeight: "600", color: T.inkMuted, letterSpacing: 0.9, textTransform: "uppercase" }}>Breakdown</Text>
          <BarChart3 size={13} strokeWidth={1.6} color={T.inkMuted} />
        </View>
        <CategoryBreakdown receipts={marchReceipts} />

        {/* Recent */}
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 13 }}>
          <Text style={{ fontSize: 10.5, fontWeight: "600", color: T.inkMuted, letterSpacing: 0.9, textTransform: "uppercase" }}>Recent</Text>
          <Pressable onPress={() => setShowAll((s) => !s)} style={{ flexDirection: "row", alignItems: "center", gap: 2 }}>
            <Text style={{ fontSize: 12, fontWeight: "500", color: T.brand }}>{showAll ? "Less" : "View all"}</Text>
            <ChevronRight size={12} strokeWidth={2} color={T.brand} style={{ transform: [{ rotate: showAll ? "90deg" : "0deg" }] }} />
          </Pressable>
        </View>
        <Surface>
          <View style={{ paddingHorizontal: 16 }}>
            {shown.map((r, i) => (
              <ReceiptRow
                key={r.id}
                receipt={r}
                onPress={() => router.push({ pathname: "/receipt/[id]", params: { id: r.id } })}
                isLast={i === shown.length - 1}
              />
            ))}
          </View>
        </Surface>
      </ScrollView>
    </SafeAreaView>
  );
}
