import React, { useState, useCallback, useRef } from "react";
import { View, Text, TextInput, ScrollView, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useFocusEffect } from "expo-router";
import { Search, X, Receipt as ReceiptIcon } from "lucide-react-native";
import { useT } from "@/ThemeContext";
import { useReceipts } from "@/receipts/hooks/useReceipts";
import { toUIReceipt, type UIReceipt } from "@/receipts/types/receipt";
import { ReceiptRow } from "@/components/ReceiptRow";

export default function ReceiptsScreen() {
  const T = useT();
  const { receipts: rawReceipts, refresh } = useReceipts();
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<TextInput>(null);

  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));

  const receipts: UIReceipt[] = rawReceipts.map(toUIReceipt);
  const q = query.trim().toLowerCase();
  const filtered = q
    ? receipts.filter((r) => r.store.toLowerCase().includes(q) || r.category.toLowerCase().includes(q))
    : receipts;

  // Group by YYYY-MM
  const groups = filtered.reduce<Record<string, UIReceipt[]>>((acc, r) => {
    const key = r.isoDate.slice(0, 7);
    if (!acc[key]) acc[key] = [];
    acc[key].push(r);
    return acc;
  }, {});
  const sortedKeys = Object.keys(groups).sort().reverse();

  const monthFull = (key: string) => {
    const [y, m] = key.split("-");
    return new Date(+y, +m - 1).toLocaleString("en", { month: "long", year: "numeric" });
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: T.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Header */}
        <View style={{ padding: 22, paddingTop: 26, paddingBottom: 0 }}>
          <Text style={{ fontSize: 23, fontWeight: "700", color: T.ink, letterSpacing: -0.7, marginBottom: 18 }}>Receipts</Text>

          {/* Search bar */}
          <View style={{ position: "relative", marginBottom: 22 }}>
            <View style={{ position: "absolute", left: 13, top: 13, zIndex: 1 }}>
              <Search size={14} strokeWidth={1.8} color={focused ? T.brand : T.inkMuted} />
            </View>
            <TextInput
              ref={inputRef}
              value={query}
              onChangeText={setQuery}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              placeholder="Search receipts…"
              placeholderTextColor={T.inkMuted}
              style={{
                height: 40, borderRadius: 12,
                borderWidth: 1.5, borderColor: focused ? T.brandBorder : T.borderFaint,
                backgroundColor: focused ? T.surface : (T.isDark ? "rgba(255,255,255,0.04)" : T.borderFaint),
                paddingLeft: 38, paddingRight: query ? 36 : 14,
                fontSize: 13.5, color: T.ink,
              }}
            />
            {!!query && (
              <Pressable
                onPress={() => { setQuery(""); inputRef.current?.focus(); }}
                style={{ position: "absolute", right: 10, top: 10, width: 20, height: 20, borderRadius: 99, backgroundColor: T.borderFaint, alignItems: "center", justifyContent: "center" }}
              >
                <X size={10} strokeWidth={2.5} color={T.inkMuted} />
              </Pressable>
            )}
          </View>
        </View>

        {/* Results count when searching */}
        {!!q && (
          <View style={{ paddingHorizontal: 22, paddingBottom: 12 }}>
            <Text style={{ fontSize: 12, color: T.inkMuted }}>
              {filtered.length} {filtered.length === 1 ? "result" : "results"} for{" "}
              <Text style={{ color: T.brand, fontWeight: "500" }}>"{query}"</Text>
            </Text>
          </View>
        )}

        {/* Empty state */}
        {filtered.length === 0 && (
          <View style={{ alignItems: "center", justifyContent: "center", paddingVertical: 60, paddingHorizontal: 32, gap: 12 }}>
            <View style={{ width: 56, height: 56, borderRadius: 18, backgroundColor: T.borderFaint, alignItems: "center", justifyContent: "center", marginBottom: 4 }}>
              <ReceiptIcon size={24} strokeWidth={1.4} color={T.inkFaint} />
            </View>
            <Text style={{ fontSize: 15, fontWeight: "600", color: T.inkTer, textAlign: "center" }}>No receipts found</Text>
            <Text style={{ fontSize: 13, color: T.inkMuted, textAlign: "center", lineHeight: 19.5 }}>
              {q ? `No receipts match "${query}"` : "Scan your first receipt to get started"}
            </Text>
          </View>
        )}

        {/* Grouped list */}
        <View style={{ paddingHorizontal: 22 }}>
          {sortedKeys.map((key) => (
            <View key={key} style={{ marginBottom: 28 }}>
              <View style={{ flexDirection: "row", alignItems: "baseline", gap: 7, marginBottom: 10 }}>
                <Text style={{ fontSize: 11.5, fontWeight: "600", color: T.inkTer, letterSpacing: -0.1 }}>
                  {monthFull(key)}
                </Text>
                <Text style={{ fontSize: 11, color: T.inkFaint }}>
                  — {groups[key].length} {groups[key].length === 1 ? "receipt" : "receipts"}
                </Text>
              </View>
              <View style={{ backgroundColor: T.surface, borderRadius: 16, borderWidth: 1, borderColor: T.border, overflow: "hidden" }}>
                {groups[key].map((r, i) => (
                  <ReceiptRow
                    key={r.id}
                    receipt={r}
                    variant="list"
                    onPress={() => router.push({ pathname: "/receipt/[id]", params: { id: r.id } })}
                    isLast={i === groups[key].length - 1}
                  />
                ))}
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
