import React, { useState, useEffect, useCallback } from "react";
import { View, Text, ScrollView, Pressable, ActivityIndicator, Share } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { router, useFocusEffect } from "expo-router";
import {
  ChevronLeft, Calendar, FileText, FileSpreadsheet, Layers, Check,
  SendHorizontal, Mail, Link, Download, Upload, X, CheckCircle,
} from "lucide-react-native";
import { useT } from "@/ThemeContext";
import { useReceipts } from "@/receipts/hooks/useReceipts";
import { toUIReceipt, type UIReceipt } from "@/receipts/types/receipt";
import { getMonths, monthLabel, monthShort, buildCSV } from "@/helpers";

const FORMAT_DEFS = [
  { id: "pdf", Icon: FileText, title: "PDF Report", desc: "Formatted report with totals and VAT", detail: "Includes expense summary, VAT breakdown, and receipt thumbnails.", ext: ".pdf", size: "~240 KB", accent: "#5B5BD6" },
  { id: "csv", Icon: FileSpreadsheet, title: "CSV Spreadsheet", desc: "Spreadsheet for Excel or accounting apps", detail: "Store, date, total, VAT, category, notes, and receipt reference.", ext: ".csv", size: "~8 KB", accent: "#0891B2" },
  { id: "zip", Icon: Layers, title: "ZIP Archive", desc: "Spreadsheet plus all receipt images", detail: "Everything in one file — data and scans.", ext: ".zip", size: "~2.4 MB", accent: "#B45309" },
];

export default function ExportScreen() {
  const T = useT();
  const { receipts: rawReceipts, refresh } = useReceipts();

  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));

  const receipts: UIReceipt[] = rawReceipts.map(toUIReceipt);
  const MONTHS = getMonths(receipts);

  const [month, setMonth] = useState("2026-03");
  const [format, setFormat] = useState("pdf");
  const [stage, setStage] = useState<"idle" | "preparing" | "ready" | "shared">("idle");

  const filtered = month === "all"
    ? receipts
    : receipts.filter((r) => r.isoDate.startsWith(month));

  useEffect(() => { setStage("idle"); }, [month, format]);

  useEffect(() => {
    if (stage === "preparing") {
      const t = setTimeout(() => setStage("ready"), 2200);
      return () => clearTimeout(t);
    }
  }, [stage]);

  const total = filtered.reduce((s, r) => s + parseFloat(r.amount), 0).toFixed(2);
  const vatTotal = filtered.reduce((s, r) => s + parseFloat(r.vatDisplay), 0).toFixed(2);

  const fmt = FORMAT_DEFS.find((f) => f.id === format) || FORMAT_DEFS[0];

  const handleShare = async () => {
    if (format === "csv") {
      const csv = buildCSV(filtered);
      try {
        await Share.share({ message: csv, title: "ReceiptScan Export" });
      } catch {}
    }
    setStage("shared");
  };

  if (stage !== "idle") {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: T.bg }}>
        <ExportOverlay
          T={T}
          stage={stage}
          fmt={fmt}
          month={month}
          count={filtered.length}
          onDone={(s: any) => setStage(s)}
          onClose={() => setStage("idle")}
          onShare={handleShare}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: T.bg }}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 22, paddingBottom: 40 }}>

        {/* Header */}
        <View style={{ paddingTop: 26, paddingBottom: 24 }}>
          <Pressable
            onPress={() => router.push("/(tabs)/")}
            style={{ flexDirection: "row", alignItems: "center", gap: 4, marginBottom: 20 }}
          >
            <ChevronLeft size={14} strokeWidth={2} color={T.brand} />
            <Text style={{ fontSize: 13.5, fontWeight: "500", color: T.brand }}>Home</Text>
          </Pressable>

          <Text style={{ fontSize: 22, fontWeight: "800", color: T.ink }}>
            Export Expenses
          </Text>
        </View>

        {/* Share button */}
        <Pressable
          onPress={() => setStage("preparing")}
          disabled={filtered.length === 0}
          style={{
            height: 60,
            borderRadius: 18,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: filtered.length === 0 ? T.borderFaint : T.brand
          }}
        >
          <Text style={{ color: "#fff", fontWeight: "700" }}>
            Share {fmt.title}
          </Text>
        </Pressable>

        {filtered.length === 0 && (
          <Text style={{ textAlign: "center", marginTop: 10, color: T.inkMuted }}>
            No receipts found for this period
          </Text>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

function ExportOverlay({ T, stage, fmt, month, count, onClose, onShare }: any) {

  const label = month === "all" ? "All Expenses" : monthLabel(month);
  const filename = `${monthShort(month)}_ReceiptScan${fmt.ext}`;

  return (
    <View style={{ flex: 1, backgroundColor: T.bg }}>

      <ScrollView contentContainerStyle={{ padding: 22, paddingTop: 28, alignItems: "center" }}>

        {/* Status icon */}
        <View style={{
          width: 80,
          height: 80,
          borderRadius: 24,
          overflow: "hidden",
          marginBottom: 20
        }}>
          <LinearGradient
            colors={stage === "shared" ? [T.ok, T.okLight] : [T.brandDeep, T.brand]}
            style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
          >
            {stage === "shared"
              ? <CheckCircle size={36} color="#fff" />
              : stage === "ready"
              ? <fmt.Icon size={34} color="#fff" />
              : <ActivityIndicator size="large" color="#fff" />}
          </LinearGradient>
        </View>

        {/* TEXTE — ici l'erreur était avant */}
        <Text style={{ fontSize: 20, fontWeight: "700", color: T.ink }}>
          {stage === "shared"
            ? "Export Complete"
            : stage === "ready"
            ? "Ready to Share"
            : "Preparing Export"}
        </Text>

        {stage === "ready" && (
          <Pressable onPress={onShare}>
            <Text style={{ marginTop: 20, color: T.brand }}>
              Share File
            </Text>
          </Pressable>
        )}

        {stage === "shared" && (
          <Pressable onPress={onClose}>
            <Text style={{ marginTop: 20, color: T.brand }}>
              Done
            </Text>
          </Pressable>
        )}

      </ScrollView>
    </View>
  );
}