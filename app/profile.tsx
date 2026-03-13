import React, { useState } from "react";
import { View, Text, ScrollView, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { ChevronLeft, ChevronDown, ChevronRight, Globe, CircleDollarSign, Sun, FileText, Mail, LogOut, Check } from "lucide-react-native";
import { useT, useThemeContext } from "@/ThemeContext";
import { Surface } from "@/components/Surface";

const LANGUAGES = [
  { code: "en", label: "English", native: "English" },
  { code: "fr", label: "French", native: "Français" },
  { code: "es", label: "Spanish", native: "Español" },
];
const CURRENCIES = [
  { code: "USD", symbol: "$", label: "US Dollar" },
  { code: "EUR", symbol: "€", label: "Euro" },
  { code: "GBP", symbol: "£", label: "British Pound" },
];
const THEMES = [
  { id: "system" as const, label: "System" },
  { id: "light" as const, label: "Light" },
  { id: "dark" as const, label: "Dark" },
];

export default function ProfileScreen() {
  const T = useT();
  const { themeChoice, setThemeChoice, sysDark } = useThemeContext();
  const [language, setLanguage] = useState("en");
  const [currency, setCurrency] = useState("USD");
  const [openSetting, setOpenSetting] = useState<string | null>(null);

  const currentLang = LANGUAGES.find((l) => l.code === language) || LANGUAGES[0];
  const currentCurr = CURRENCIES.find((c) => c.code === currency) || CURRENCIES[0];
  const themeLabel =
    themeChoice === "system" ? `System (${sysDark ? "Dark" : "Light"})` : themeChoice === "dark" ? "Dark" : "Light";

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: T.bg }}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 22, paddingBottom: 48 }}>
        {/* Back */}
        <View style={{ paddingTop: 24, paddingBottom: 6 }}>
          <Pressable onPress={() => router.back()} style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
            <ChevronLeft size={14} strokeWidth={2} color={T.brand} />
            <Text style={{ fontSize: 13.5, fontWeight: "500", color: T.brand }}>Home</Text>
          </Pressable>
        </View>

        {/* Profile hero */}
        <View style={{ alignItems: "center", paddingVertical: 24, paddingBottom: 28 }}>
          <View style={{
            width: 76, height: 76, borderRadius: 24, overflow: "hidden",
            marginBottom: 16,
            shadowColor: T.brand, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.35, shadowRadius: 14, elevation: 8,
          }}>
            <LinearGradient
              colors={[T.brandDeep, T.brand]}
              start={{ x: 0, y: 0 }}
              end={{ x: 0.8, y: 1 }}
              style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
            >
              <Text style={{ fontSize: 26, fontWeight: "700", color: "#fff", letterSpacing: -0.4 }}>AJ</Text>
            </LinearGradient>
            <View style={{
              position: "absolute", bottom: 2, right: 2, width: 13, height: 13,
              borderRadius: 99, backgroundColor: T.okLight,
              borderWidth: 2.5, borderColor: T.surface,
            }} />
          </View>
          <Text style={{ fontSize: 20, fontWeight: "700", color: T.ink, letterSpacing: -0.6, marginBottom: 5 }}>Alex Johnson</Text>
          <Text style={{ fontSize: 13.5, color: T.inkMuted, marginBottom: 12 }}>alex@studio.com</Text>
          <View style={{
            flexDirection: "row", alignItems: "center", gap: 6,
            backgroundColor: T.brandDim, borderWidth: 1, borderColor: T.brandBorder,
            borderRadius: 99, paddingHorizontal: 12, paddingVertical: 4,
          }}>
            <View style={{ width: 5, height: 5, borderRadius: 99, backgroundColor: T.brand }} />
            <Text style={{ fontSize: 11.5, fontWeight: "600", color: T.brand }}>Pro plan</Text>
          </View>
        </View>

        {/* Preferences */}
        <Text style={{ fontSize: 10.5, fontWeight: "600", color: T.inkMuted, letterSpacing: 0.9, textTransform: "uppercase", marginBottom: 13 }}>Preferences</Text>
        <Surface style={{ marginBottom: 20 }}>
          <View style={{ paddingHorizontal: 16 }}>
            <SettingRow
              Icon={Globe} label="Language" value={currentLang.native}
              open={openSetting === "language"}
              onToggle={() => setOpenSetting((p) => (p === "language" ? null : "language"))}
              isLast={false} T={T}
            >
              {LANGUAGES.map((lang) => (
                <OptionItem key={lang.code} label={lang.native} sublabel={lang.label !== lang.native ? lang.label : undefined}
                  selected={language === lang.code} onSelect={() => setLanguage(lang.code)} T={T} />
              ))}
            </SettingRow>
            <SettingRow
              Icon={CircleDollarSign} label="Currency" value={`${currentCurr.code} ${currentCurr.symbol}`}
              open={openSetting === "currency"}
              onToggle={() => setOpenSetting((p) => (p === "currency" ? null : "currency"))}
              isLast={false} T={T}
            >
              {CURRENCIES.map((curr) => (
                <OptionItem key={curr.code} label={`${curr.symbol} ${curr.label}`} sublabel={curr.code}
                  selected={currency === curr.code} onSelect={() => setCurrency(curr.code)} T={T} />
              ))}
            </SettingRow>
            <SettingRow
              Icon={Sun} label="Theme" value={themeLabel}
              open={openSetting === "theme"}
              onToggle={() => setOpenSetting((p) => (p === "theme" ? null : "theme"))}
              isLast T={T}
            >
              {THEMES.map((t) => {
                const sub = t.id === "system" ? (sysDark ? "Currently Dark" : "Currently Light") : undefined;
                return (
                  <OptionItem key={t.id} label={t.label} sublabel={sub}
                    selected={themeChoice === t.id} onSelect={() => setThemeChoice(t.id)} T={T} />
                );
              })}
            </SettingRow>
          </View>
        </Surface>

        {/* Account */}
        <Text style={{ fontSize: 10.5, fontWeight: "600", color: T.inkMuted, letterSpacing: 0.9, textTransform: "uppercase", marginBottom: 13 }}>Account</Text>
        <Surface>
          <View style={{ paddingHorizontal: 16 }}>
            {[{ label: "Privacy & data", Icon: FileText }, { label: "Help & support", Icon: Mail }].map(({ label, Icon }, i, arr) => (
              <View key={label}>
                <Pressable style={({ pressed }) => ({
                  flexDirection: "row", alignItems: "center", gap: 13, paddingVertical: 15,
                  opacity: pressed ? 0.55 : 1,
                })}>
                  <View style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: T.borderFaint, borderWidth: 1, borderColor: T.border, alignItems: "center", justifyContent: "center" }}>
                    <Icon size={15} strokeWidth={1.6} color={T.inkTer} />
                  </View>
                  <Text style={{ flex: 1, fontSize: 14, fontWeight: "500", color: T.ink }}>{label}</Text>
                  <ChevronRight size={14} strokeWidth={1.8} color={T.inkFaint} />
                </Pressable>
                {i < arr.length - 1 && <View style={{ height: 1, backgroundColor: T.borderFaint, marginLeft: 47 }} />}
              </View>
            ))}
          </View>
        </Surface>

        {/* Sign out */}
        <Pressable style={({ pressed }) => ({
          marginTop: 14, height: 50, borderRadius: 15,
          backgroundColor: pressed ? T.dangerDim : T.surface,
          borderWidth: 1, borderColor: pressed ? T.dangerBorder : T.border,
          alignItems: "center", justifyContent: "center",
          flexDirection: "row", gap: 8,
        })}>
          <LogOut size={15} strokeWidth={1.7} color="#EF4444" />
          <Text style={{ fontWeight: "500", fontSize: 14, color: "#EF4444" }}>Sign out</Text>
        </Pressable>

        <Text style={{ textAlign: "center", marginTop: 28, fontSize: 11, color: T.inkFaint }}>ReceiptScan v2.4.1</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function SettingRow({ Icon, label, value, open, onToggle, isLast, T, children }: any) {
  return (
    <>
      <Pressable onPress={onToggle} style={({ pressed }) => ({
        flexDirection: "row", alignItems: "center", gap: 13, paddingVertical: 15,
        opacity: pressed ? 0.6 : 1,
      })}>
        <View style={{
          width: 34, height: 34, borderRadius: 10,
          backgroundColor: open ? T.brandDim : T.borderFaint,
          borderWidth: 1, borderColor: open ? T.brandBorder : T.border,
          alignItems: "center", justifyContent: "center",
        }}>
          <Icon size={15} strokeWidth={1.6} color={open ? T.brand : T.inkTer} />
        </View>
        <Text style={{ flex: 1, fontSize: 14, fontWeight: "500", color: T.ink }}>{label}</Text>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Text style={{ fontSize: 13.5, fontWeight: "500", color: open ? T.brand : T.inkTer }}>{value}</Text>
          <ChevronDown size={14} strokeWidth={2} color={open ? T.brand : T.inkMuted} style={{ transform: [{ rotate: open ? "180deg" : "0deg" }] }} />
        </View>
      </Pressable>
      {open && (
        <View>
          <View style={{ height: 1, backgroundColor: T.borderFaint }} />
          <View style={{ paddingVertical: 8, paddingBottom: 12 }}>{children}</View>
        </View>
      )}
      {!isLast && !open && <View style={{ height: 1, backgroundColor: T.borderFaint }} />}
    </>
  );
}

function OptionItem({ label, sublabel, selected, onSelect, T }: any) {
  return (
    <Pressable
      onPress={onSelect}
      style={({ pressed }) => ({
        flexDirection: "row", alignItems: "center", gap: 12,
        padding: 10, paddingHorizontal: 12, borderRadius: 11, marginBottom: 3,
        backgroundColor: selected ? T.brandDim : pressed ? T.borderFaint : "transparent",
        borderWidth: 1, borderColor: selected ? T.brandBorder : "transparent",
      })}
    >
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 13.5, fontWeight: selected ? "600" : "400", color: selected ? T.brand : T.ink }}>{label}</Text>
        {sublabel && <Text style={{ fontSize: 12, color: T.inkMuted, marginLeft: 0 }}>{sublabel}</Text>}
      </View>
      <View style={{
        width: 20, height: 20, borderRadius: 99,
        backgroundColor: selected ? T.brand : T.borderFaint,
        alignItems: "center", justifyContent: "center",
      }}>
        <Check size={10} strokeWidth={2.5} color={selected ? "#fff" : T.inkFaint} />
      </View>
    </Pressable>
  );
}
