import React, { useState, useEffect, useCallback } from "react";
import { View, Text, ScrollView, Pressable, TextInput, ActivityIndicator, Share } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, router, useFocusEffect } from "expo-router";
import { ChevronLeft, Pencil, Check, Share2, Download, ArrowUpRight } from "lucide-react-native";
import { useT } from "@/ThemeContext";
import { asyncStorageRepository } from "@/receipts/repository/asyncStorageRepository";
import { toUIReceipt, type UIReceipt } from "@/receipts/types/receipt";
import { catColor } from "@/categories";
import { Surface } from "@/components/Surface";
import { CategoryIcon } from "@/components/CategoryIcon";
import { CategorySelect } from "@/components/CategorySelect";
import { buildCSV } from "@/helpers";

export default function ReceiptDetailScreen() {
  const T = useT();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [receipt, setReceipt] = useState<UIReceipt | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [editing, setEditing] = useState(false);

  const [amount, setAmount] = useState("");
  const [vat, setVat] = useState("");
  const [vatRate, setVatRate] = useState("");
  const [notes, setNotes] = useState("");
  const [category, setCategory] = useState("Other");

  const load = useCallback(async () => {
    if (!id) { setIsLoading(false); return; }
    setIsLoading(true);
    try {
      const found = await asyncStorageRepository.getReceiptById(id);
      if (found) {
        const ui = toUIReceipt(found);
        setReceipt(ui);
        setAmount(ui.amount);
        setVat(ui.vatDisplay);
        setVatRate(ui.vatRateDisplay);
        setNotes(ui.notes || "");
        setCategory(ui.category);
      }
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  // Auto-save category changes
  useEffect(() => {
    if (!receipt || category === receipt.category) return;
    asyncStorageRepository.updateReceipt(receipt.id, { category });
  }, [category]);

  const handleSave = async () => {
    if (!receipt) return;
    const patch = {
      total: parseFloat(amount) || 0,
      vat: parseFloat(vat) || 0,
      vatRate: vatRate ? parseFloat(vatRate) : undefined,
      notes,
      category,
    };
    await asyncStorageRepository.updateReceipt(receipt.id, patch);
    setEditing(false);
    await load();
  };

  const handleExport = async () => {
    if (!receipt) return;
    const csv = buildCSV([receipt]);
    try {
      await Share.share({ message: csv, title: `${receipt.store} receipt` });
    } catch {}
  };

  if (isLoading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: T.bg }}>
        <ActivityIndicator style={{ flex: 1 }} color={T.brand} />
      </SafeAreaView>
    );
  }

  if (!receipt) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: T.bg }}>
        <Pressable onPress={() => router.back()} style={{ padding: 24 }}>
          <Text style={{ fontSize: 15, color: T.brand, fontWeight: "500" }}>← Back</Text>
        </Pressable>
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 12 }}>
          <Text style={{ fontSize: 17, color: T.inkTer, fontWeight: "600" }}>Receipt not found</Text>
          <Text style={{ fontSize: 13, color: T.inkMuted }}>It may have been deleted.</Text>
          <Pressable onPress={() => router.back()} style={{ marginTop: 8, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12, backgroundColor: T.brand }}>
            <Text style={{ color: "#fff", fontWeight: "600", fontSize: 14 }}>Go back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const color = catColor(category);
  const ROWS = [
    { label: "Merchant", value: receipt.store, mono: false },
    { label: "Date",     value: receipt.fullDate, mono: false },
    { label: "Amount",   value: `$${amount}`, mono: true, editable: true, val: amount, set: setAmount },
    { label: "VAT",      value: `$${vat}`, mono: true, editable: true, val: vat, set: setVat },
    { label: "VAT Rate", value: vatRate ? `${vatRate}%` : "—", mono: true, editable: true, val: vatRate, set: setVatRate },
    { label: "Notes",    value: notes || "—", mono: false, editable: true, val: notes, set: setNotes },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: T.bg }}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 22, paddingBottom: 44 }}>
        {/* Nav */}
        <View style={{ paddingTop: 24, paddingBottom: 18 }}>
          <Pressable onPress={() => router.back()} style={{ flexDirection: "row", alignItems: "center", gap: 3, marginBottom: 20 }}>
            <ChevronLeft size={14} strokeWidth={2} color={T.brand} />
            <Text style={{ fontSize: 13.5, fontWeight: "500", color: T.brand }}>Expenses</Text>
          </Pressable>
          <View style={{ flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between" }}>
            <View style={{ flex: 1, minWidth: 0 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 9, marginBottom: 5 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
                  <View style={{ width: 4.5, height: 4.5, borderRadius: 99, backgroundColor: color, opacity: 0.75 }} />
                  <Text style={{ fontSize: 10.5, fontWeight: "500", color: T.inkTer }}>{category}</Text>
                </View>
                <Text style={{ fontSize: 11, color: T.inkMuted }}>{receipt.fullDate}</Text>
              </View>
              <Text numberOfLines={1} style={{ fontSize: 20, fontWeight: "700", color: T.ink, letterSpacing: -0.5, lineHeight: 25 }}>{receipt.store}</Text>
            </View>
            <CategoryIcon category={category} size={15} color={color} bgSize={40} />
          </View>
        </View>

        {/* Hero amount card */}
        <View style={{
          borderRadius: 22, overflow: "hidden", marginBottom: 16,
          shadowColor: "#1E1B4B", shadowOffset: { width: 0, height: 18 }, shadowOpacity: 0.28, shadowRadius: 26, elevation: 12,
        }}>
          <LinearGradient
            colors={[T.heroFrom, T.heroMid, T.heroTo]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0.8, y: 1 }}
            style={{ padding: 24, paddingHorizontal: 22, paddingBottom: 20 }}
          >
            {/* Decorative circle */}
            <View style={{ position: "absolute", top: -40, right: -40, width: 130, height: 130, borderRadius: 65, backgroundColor: "rgba(99,102,241,0.16)" }} />
            {/* Top light line */}
            <View style={{ position: "absolute", top: 0, left: "20%", right: "20%", height: 1, backgroundColor: "rgba(255,255,255,0.13)" }} />

            <Text style={{ fontSize: 11, color: "rgba(255,255,255,0.42)", marginBottom: 7 }}>Total amount</Text>
            <Text style={{ fontSize: 44, fontWeight: "600", color: "#fff", letterSpacing: -2.2, lineHeight: 44, marginBottom: 18, fontVariant: ["tabular-nums"] }}>
              ${amount}
            </Text>
            <View style={{ flexDirection: "row", borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.08)", paddingTop: 14 }}>
              {[
                { label: "VAT", value: `$${vat}`, mono: true },
                { label: "VAT Rate", value: vatRate ? `${vatRate}%` : "—", mono: true },
                { label: "Status", isStatus: true },
              ].map((item, i) => (
                <View key={i} style={{ flex: 1, paddingLeft: i > 0 ? 12 : 0, borderLeftWidth: i > 0 ? 1 : 0, borderLeftColor: "rgba(255,255,255,0.08)" }}>
                  <Text style={{ fontSize: 10.5, color: "rgba(255,255,255,0.38)", marginBottom: 4 }}>{item.label}</Text>
                  {"isStatus" in item ? (
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
                      <View style={{ width: 5.5, height: 5.5, borderRadius: 99, backgroundColor: "#4ADE80" }} />
                      <Text style={{ fontSize: 13, color: "rgba(255,255,255,0.88)", fontWeight: "500" }}>Verified</Text>
                    </View>
                  ) : (
                    <Text style={{ fontSize: 14, color: "rgba(255,255,255,0.88)", fontWeight: "500", fontVariant: item.mono ? ["tabular-nums"] : undefined, letterSpacing: item.mono ? -0.5 : -0.1 }}>{item.value}</Text>
                  )}
                </View>
              ))}
            </View>
          </LinearGradient>
        </View>

        {/* Category */}
        <Surface style={{ marginBottom: 13, overflow: "visible" }}>
          <View style={{ padding: 14, paddingHorizontal: 16, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <View>
              <Text style={{ fontSize: 10.5, fontWeight: "500", color: T.inkMuted, letterSpacing: 0.1, marginBottom: 4 }}>Category</Text>
              <Text style={{ fontSize: 13.5, fontWeight: "500", color: T.ink }}>{category}</Text>
            </View>
            <CategorySelect value={category} onChange={setCategory} />
          </View>
        </Surface>

        {/* Receipt image placeholder */}
        <Surface style={{ marginBottom: 13 }}>
          <View style={{ padding: 14, paddingHorizontal: 16, paddingBottom: 12, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <Text style={{ fontSize: 13, fontWeight: "600", color: T.ink, letterSpacing: -0.1 }}>Receipt image</Text>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <Text style={{ fontSize: 12.5, fontWeight: "500", color: T.brand }}>View original</Text>
              <ArrowUpRight size={11} strokeWidth={2} color={T.brand} style={{ marginLeft: 1 }} />
            </View>
          </View>
          <View style={{ height: 1, backgroundColor: T.borderFaint }} />
          <View style={{ backgroundColor: T.isDark ? T.bg : T.borderFaint, height: 90, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 11 }}>
            {[0, 1, 2].map((i) => (
              <View key={i} style={{
                width: 50, height: 70, backgroundColor: T.surface, borderRadius: 4,
                padding: 6, paddingHorizontal: 5, gap: 2.5,
                opacity: i === 1 ? 1 : 0.38, transform: [{ scale: i === 1 ? 1.09 : 1 }],
                shadowColor: "#000", shadowOffset: { width: 0, height: i === 1 ? 6 : 2 }, shadowOpacity: i === 1 ? 0.11 : 0.06, shadowRadius: i === 1 ? 10 : 3, elevation: i === 1 ? 6 : 2,
              }}>
                {Array.from({ length: 9 }).map((_, j) => (
                  <View key={j} style={{
                    backgroundColor: j === 0 ? T.brandBorder : j === 8 ? T.brand + "60" : T.borderFaint,
                    height: j === 0 ? 3.5 : 2, borderRadius: 1.5, width: `${50 + (j % 3) * 16}%` as any,
                  }} />
                ))}
              </View>
            ))}
          </View>
        </Surface>

        {/* Details */}
        <Surface style={{ marginBottom: 15 }}>
          <View style={{ padding: 14, paddingHorizontal: 16, paddingBottom: 12, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <Text style={{ fontSize: 13, fontWeight: "600", color: T.ink, letterSpacing: -0.1 }}>Details</Text>
            <Pressable
              onPress={() => editing ? handleSave() : setEditing(true)}
              style={({ pressed }) => ({
                flexDirection: "row", alignItems: "center", gap: 4.5,
                paddingHorizontal: 11, paddingVertical: 3.5,
                borderRadius: 99,
                backgroundColor: editing ? T.okDim : T.brandDim,
                borderWidth: 1, borderColor: editing ? T.okBorder : T.brandBorder,
                transform: [{ scale: pressed ? 0.95 : 1 }],
              })}
            >
              {editing ? <Check size={10.5} strokeWidth={2.3} color={T.ok} /> : <Pencil size={10.5} strokeWidth={1.7} color={T.brand} />}
              <Text style={{ fontSize: 11.5, fontWeight: "500", color: editing ? T.ok : T.brand }}>
                {editing ? "Save" : "Edit"}
              </Text>
            </Pressable>
          </View>
          <View style={{ height: 1, backgroundColor: T.borderFaint }} />
          <View style={{ paddingHorizontal: 16 }}>
            {ROWS.map((row, i) => (
              <View key={row.label}>
                <View style={{ flexDirection: "row", alignItems: "center", paddingVertical: 13, gap: 10 }}>
                  <Text style={{ width: 86, fontSize: 12.5, color: T.inkMuted, flexShrink: 0 }}>{row.label}</Text>
                  {editing && row.editable ? (
                    <TextInput
                      value={row.val}
                      onChangeText={row.set}
                      style={{
                        flex: 1, fontSize: 13.5, fontWeight: "500", color: T.ink,
                        borderBottomWidth: 1.5, borderBottomColor: T.brand,
                        paddingVertical: 1, fontVariant: row.mono ? ["tabular-nums"] : undefined,
                      }}
                    />
                  ) : (
                    <Text style={{ flex: 1, fontSize: 13.5, fontWeight: "500", color: T.ink, fontVariant: row.mono ? ["tabular-nums"] : undefined, letterSpacing: row.mono ? -0.5 : -0.1 }}>
                      {row.value}
                    </Text>
                  )}
                </View>
                {i < ROWS.length - 1 && <View style={{ height: 1, backgroundColor: T.borderFaint }} />}
              </View>
            ))}
          </View>
        </Surface>

        {/* Actions */}
        <View style={{ flexDirection: "row", gap: 10 }}>
          <Pressable
            style={({ pressed }) => ({
              flex: 1, height: 50, borderRadius: 13, backgroundColor: T.surface,
              borderWidth: 1, borderColor: pressed ? T.brandBorder : T.border,
              alignItems: "center", justifyContent: "center",
              flexDirection: "row", gap: 7, transform: [{ scale: pressed ? 0.974 : 1 }],
            })}
          >
            <Share2 size={14} strokeWidth={1.8} color={T.inkTer} />
            <Text style={{ fontWeight: "600", fontSize: 13.5, color: T.inkSec }}>Share</Text>
          </Pressable>
          <Pressable
            onPress={handleExport}
            style={({ pressed }) => ({
              flex: 1, height: 50, borderRadius: 13, overflow: "hidden",
              transform: [{ scale: pressed ? 0.974 : 1 }],
            })}
          >
            {({ pressed }) => (
              <LinearGradient
                colors={pressed ? [T.brandDeep, T.brandDark] : [T.brandDark, T.brand, "#7C7CF8"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{
                  flex: 1, alignItems: "center", justifyContent: "center",
                  flexDirection: "row", gap: 7,
                }}
              >
                <Download size={14} strokeWidth={2} color="#fff" />
                <Text style={{ fontWeight: "600", fontSize: 13.5, color: "#fff" }}>Export CSV</Text>
              </LinearGradient>
            )}
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
