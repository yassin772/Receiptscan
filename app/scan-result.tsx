import React, { useEffect, useState } from "react";
import { View, Text, ScrollView, Pressable, TextInput, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, router } from "expo-router";
import { MapPin, Calendar, DollarSign, Percent, Pencil, Check, Zap, FileUp } from "lucide-react-native";
import { useT } from "@/ThemeContext";
import { validateReceiptData } from "@/receipts/utils/validateReceiptData";
import { createReceipt } from "@/receipts/utils/createReceipt";
import { useReceipts } from "@/receipts/hooks/useReceipts";
import { Surface } from "@/components/Surface";
import { CategorySelect } from "@/components/CategorySelect";
import type { ReceiptSource } from "@/receipts/types/receipt";
import * as TextExtractor from "expo-text-extractor";

export default function ScanResultScreen() {
  const T = useT();
  const params = useLocalSearchParams<{
    imageUri?: string;
    mimeType?: string;
    source?: string;
    fileName?: string;
  }>();

  const { saveReceipt } = useReceipts();
  const [active, setActive] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [category, setCategory] = useState("Meals");
  const [saveError, setSaveError] = useState<string | null>(null);

const [fields, setFields] = useState({
  store: "",
  date: "",
  total: "",
  vat: "",
  vatRate: "",
});

const [ocrText, setOcrText] = useState("");
const [ocrLoading, setOcrLoading] = useState(false);
const [ocrError, setOcrError] = useState<string | null>(null);

useEffect(() => {
  async function runOcr() {
    if (!params.imageUri) return;

    try {
      setOcrLoading(true);
      setOcrError(null);

      const text = await TextExtractor.extractFromUriAsync(params.imageUri);
      setOcrText(text);

      const parsed = parseReceipt(text);

      setFields((prev) => ({
        ...prev,
        store: parsed.store || "",
        date: parsed.date || "",
        total: parsed.total || "",
      }));
    } catch (e) {
      setOcrError("Impossible de lire le texte du ticket.");
    } finally {
      setOcrLoading(false);
    }
  }

  runOcr();
}, [params.imageUri]);

{ocrLoading ? <Text>Analyse du ticket...</Text> : null}
{ocrError ? <Text>{ocrError}</Text> : null}
{ocrText ? <Text numberOfLines={8}>{ocrText}</Text> : null}

function parseReceipt(text: string) {
  const lines = text.split("\n").map(l => l.trim()).filter(Boolean);

  let store = "";
  let date = "";
  let total = "";

  const dateRegex = /\d{2}\/\d{2}\/\d{4}/;
  const priceRegex = /\d+[.,]\d{2}/;

  if (lines.length > 0) {
    store = lines[0];
  }

  for (const line of lines) {
    if (!date) {
      const match = line.match(dateRegex);
      if (match) date = match[0];
    }

    if (line.toUpperCase().includes("TOTAL")) {
      const match = line.match(priceRegex);
      if (match) total = match[0];
    }
  }

  return {
    store,
    date,
    total,
  };
}

  const source: ReceiptSource =
    params.mimeType === "application/pdf" ? "pdf"
    : params.mimeType ? "photo"
    : "camera";

  const isPdf = params.mimeType === "application/pdf";
  const hasFile = !!params.imageUri;

  const handleConfirm = async () => {
    const raw = {
      ...fields,
      total: fields.total.replace(/[^0-9.]/g, ""),
      vat: fields.vat.replace(/[^0-9.]/g, ""),
      vatRate: fields.vatRate.replace(/[^0-9.]/g, ""),
      category,
      source,
    };
    const validation = validateReceiptData(raw);
    if (!validation.ok) {
      setSaveError(validation.errors[0]);
      return;
    }
    setSaveError(null);

    const receipt = createReceipt({
      store: validation.data.store,
      date: validation.data.date,
      total: validation.data.total,
      vat: validation.data.vat,
      vatRate: validation.data.vatRate,
      source: validation.data.source,
      category,
      notes: validation.data.notes,
      ...(params.imageUri && { imageUri: params.imageUri }),
      ...(params.mimeType && { mimeType: params.mimeType }),
    });

    setDone(true);
    try {
      await saveReceipt(receipt);
      setTimeout(() => router.replace("/(tabs)/receipts"), 680);
    } catch {
      setDone(false);
      setSaveError("Failed to save receipt.");
    }
  };

  const FC = [
    { key: "store", label: "Merchant", Icon: MapPin, mono: false, conf: 100 },
    { key: "date", label: "Date", Icon: Calendar, mono: false, conf: 100 },
    { key: "total", label: "Total", Icon: DollarSign, mono: true, conf: 98 },
    { key: "vat", label: "VAT", Icon: Percent, mono: true, conf: 95 },
    { key: "vatRate", label: "VAT Rate", Icon: Percent, mono: true, conf: 92 },
  ] as const;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: T.bg }}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 22, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View style={{ paddingTop: 26, paddingBottom: 20 }}>
          <View style={{
            flexDirection: "row", alignItems: "center", gap: 6,
            backgroundColor: T.okDim, borderWidth: 1, borderColor: T.okBorder,
            borderRadius: 99, paddingHorizontal: 11, paddingVertical: 4,
            alignSelf: "flex-start", marginBottom: 12,
          }}>
            <View style={{ width: 6, height: 6, borderRadius: 99, backgroundColor: T.okLight }} />
            <Text style={{ fontSize: 11, fontWeight: "600", color: T.ok, letterSpacing: 0.4 }}>Scan complete</Text>
          </View>
          <Text style={{ fontSize: 22, fontWeight: "700", color: T.ink, letterSpacing: -0.6, marginBottom: 4 }}>Receipt Extracted</Text>
          <Text style={{ fontSize: 13, color: T.inkMuted, lineHeight: 19.5 }}>AI detected 5 fields · review before saving</Text>
        </View>

        {/* Scan preview */}
        <View style={{
          borderRadius: 20, borderWidth: 1, borderColor: T.borderStrong,
          backgroundColor: T.isDark ? "#1a2035" : "#EEEEF8",
          height: 168, marginBottom: 22, alignItems: "center", justifyContent: "center",
          overflow: "hidden",
        }}>
          {hasFile && !isPdf ? (
            <Image source={{ uri: params.imageUri }} style={{ position: "absolute", width: "100%", height: "100%", borderRadius: 20 }} resizeMode="cover" />
          ) : hasFile && isPdf ? (
            <View style={{ alignItems: "center", gap: 8 }}>
              <View style={{ width: 46, height: 58, borderRadius: 6, backgroundColor: T.surface, borderWidth: 1, borderColor: T.borderStrong, alignItems: "center", justifyContent: "center" }}>
                <FileUp size={20} strokeWidth={1.5} color={T.brand} />
              </View>
              <Text numberOfLines={1} style={{ fontSize: 11.5, fontWeight: "500", color: T.inkMuted, maxWidth: 130, textAlign: "center" }}>{params.fileName || "receipt.pdf"}</Text>
            </View>
          ) : (
            /* Mock receipt placeholder */
            <View style={{
              width: 84, height: 122, backgroundColor: T.surface, borderRadius: 6,
              padding: 11, paddingHorizontal: 9, gap: 4,
              shadowColor: "#000", shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.13, shadowRadius: 20, elevation: 10,
            }}>
              <View style={{ backgroundColor: T.brandBorder, height: 5, borderRadius: 2.5, width: "68%", marginBottom: 1 }} />
              <View style={{ backgroundColor: T.border, height: 3, borderRadius: 2, width: "44%" }} />
              <View style={{ height: 1, backgroundColor: T.borderFaint, marginVertical: 4 }} />
              {[72, 50, 62, 44, 56, 68].map((w, i) => (
                <View key={i} style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 1 }}>
                  <View style={{ backgroundColor: i < 5 ? T.borderFaint : T.border, height: 2.5, borderRadius: 2, width: `${w}%` as any }} />
                  <View style={{ backgroundColor: T.border, height: 2.5, borderRadius: 2, width: "17%" }} />
                </View>
              ))}
            </View>
          )}

          {/* Source badge */}
          <View style={{
            position: "absolute", top: 12, right: 13,
            backgroundColor: T.isDark ? "rgba(30,41,59,0.95)" : "rgba(255,255,255,0.96)",
            borderWidth: 1, borderColor: T.border, borderRadius: 9,
            paddingHorizontal: 11, paddingVertical: 4,
            flexDirection: "row", alignItems: "center", gap: 5,
          }}>
            {hasFile ? (
              <>
                <FileUp size={10} strokeWidth={2} color={T.brand} />
                <Text style={{ fontSize: 10.5, fontWeight: "600", color: T.brand }}>{isPdf ? "PDF" : "Photo"} · attached</Text>
              </>
            ) : (
              <>
                <Zap size={10} strokeWidth={2} color={T.brand} />
                <Text style={{ fontSize: 10.5, fontWeight: "600", color: T.brand }}>AI · 96%</Text>
              </>
            )}
          </View>

          {!hasFile && (
            <View style={{
              position: "absolute", bottom: 11, left: 13,
              backgroundColor: T.isDark ? "rgba(30,41,59,0.92)" : "rgba(255,255,255,0.92)",
              borderWidth: 1, borderColor: T.border, borderRadius: 7,
              paddingHorizontal: 9, paddingVertical: 4,
            }}>
              <Text style={{ fontSize: 10.5, color: T.inkTer }}>Today, 08:14 AM</Text>
            </View>
          )}
        </View>

        {/* Fields */}
        <Surface style={{ marginBottom: 18 }}>
          <View style={{ paddingHorizontal: 16, paddingVertical: 2 }}>
            {FC.map(({ key, label, Icon, mono, conf }, i) => {
              const on = active === key;
              return (
                <View key={key}>
                  <Pressable
                    onPress={() => setActive(on ? null : key)}
                    style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 14 }}
                  >
                    <View style={{
                      width: 32, height: 32, borderRadius: 9,
                      backgroundColor: on ? T.brandDim : T.borderFaint,
                      borderWidth: 1, borderColor: on ? T.brandBorder : T.border,
                      alignItems: "center", justifyContent: "center",
                    }}>
                      <Icon size={13} strokeWidth={1.6} color={on ? T.brand : T.inkMuted} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 10.5, fontWeight: "500", color: T.inkMuted, marginBottom: 3 }}>{label}</Text>
                      {on ? (
                        <TextInput
                          value={fields[key]}
                          onChangeText={(v) => setFields((f) => ({ ...f, [key]: v }))}
                          autoFocus
                          style={{
                            fontSize: 14, fontWeight: "500", color: T.ink,
                            borderBottomWidth: 1.5, borderBottomColor: T.brand,
                            paddingVertical: 1, fontVariant: mono ? ["tabular-nums"] : undefined,
                          }}
                        />
                      ) : (
                        <Text style={{ fontSize: 14, fontWeight: "500", color: T.ink, fontVariant: mono ? ["tabular-nums"] : undefined }}>
                          {fields[key]}
                        </Text>
                      )}
                    </View>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 7 }}>
                      {conf < 88 && (
                        <View style={{ backgroundColor: conf > 75 ? T.warnDim : "rgba(239,68,68,0.12)", paddingHorizontal: 6, paddingVertical: 1.5, borderRadius: 4 }}>
                          <Text style={{ fontSize: 10, fontWeight: "600", color: conf > 75 ? T.warn : "#EF4444" }}>{conf}%</Text>
                        </View>
                      )}
                      <Pencil size={11.5} strokeWidth={1.5} color={on ? T.brand : T.inkFaint} />
                    </View>
                  </Pressable>
                  {i < FC.length - 1 && <View style={{ height: 1, backgroundColor: T.borderFaint, marginLeft: 44 }} />}
                </View>
              );
            })}
          </View>
        </Surface>

        {/* Category */}
        <Surface style={{ marginBottom: 20, padding: 14, paddingHorizontal: 16, overflow: "visible" }}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <View>
              <Text style={{ fontSize: 10.5, fontWeight: "500", color: T.inkMuted, marginBottom: 4 }}>Category</Text>
              <Text style={{ fontSize: 13.5, fontWeight: "500", color: T.ink }}>{category}</Text>
            </View>
            <CategorySelect value={category} onChange={setCategory} />
          </View>
        </Surface>

        {/* Error */}
        {saveError && (
          <View style={{
            marginBottom: 10, padding: 10, paddingHorizontal: 14, borderRadius: 11,
            backgroundColor: T.dangerDim, borderWidth: 1, borderColor: T.dangerBorder,
          }}>
            <Text style={{ fontSize: 12.5, color: "#EF4444", fontWeight: "500" }}>{saveError}</Text>
          </View>
        )}

        {/* Confirm button */}
        <Pressable
          onPress={handleConfirm}
          style={({ pressed }) => ({
            height: 54, borderRadius: 15, overflow: "hidden",
            opacity: pressed ? 0.9 : 1,
            transform: [{ scale: pressed ? 0.979 : 1 }],
            shadowColor: done ? "#16A34A" : T.brand,
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.28,
            shadowRadius: 11,
            elevation: 6,
          })}
        >
          {({ pressed }) => (
            <LinearGradient
              colors={done ? [T.ok, T.okLight] : (pressed ? [T.brandDeep, T.brandDark, "#5856D6"] : [T.brandDark, T.brand, "#7C7CF8"])}
              start={{ x: 0, y: 0 }}
              end={{ x: 0.8, y: 1 }}
              style={{ flex: 1, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 8 }}
            >
              {done ? (
                <>
                  <Check size={15} strokeWidth={2.3} color="#fff" />
                  <Text style={{ fontWeight: "600", fontSize: 14.5, color: "#fff", letterSpacing: -0.1 }}>Saved to expenses</Text>
                </>
              ) : (
                <Text style={{ fontWeight: "600", fontSize: 14.5, color: "#fff", letterSpacing: -0.1 }}>Confirm & Save</Text>
              )}
            </LinearGradient>
          )}
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
