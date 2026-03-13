import React, { useState } from "react";
import { View, Text, Pressable, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Camera, Image as ImageIcon, FileUp, ChevronRight } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";
import * as ImagePicker from "expo-image-picker";
import * as DocumentPicker from "expo-document-picker";
import { useT } from "@/ThemeContext";
import { PrimaryButton } from "@/components/PrimaryButton";

export default function ScanScreen() {
  const T = useT();
  const [picking, setPicking] = useState(false);

  const handleCamera = async () => {
  if (picking) return;
  setPicking(true);

  try {
    const permission = await ImagePicker.requestCameraPermissionsAsync();

    if (!permission.granted) {
      Alert.alert("Permission required", "Camera access is needed to scan receipts.");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
      allowsEditing: false,
    });

    if (result.canceled || !result.assets[0]) return;

    const asset = result.assets[0];

    router.push({
      pathname: "/scan-result",
      params: {
        imageUri: asset.uri,
        mimeType: asset.mimeType ?? "image/jpeg",
        source: "camera",
      },
    });
  } catch {
    Alert.alert("Camera failed", "Could not open the camera.");
  } finally {
    setPicking(false);
  }
};

  const handlePickPhoto = async () => {
    if (picking) return;
    setPicking(true);
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert("Permission required", "Photo library access is needed to import receipts.");
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 1,
        allowsEditing: false,
      });
      if (result.canceled || !result.assets[0]) return;
      const asset = result.assets[0];
      router.push({
        pathname: "/scan-result",
        params: { imageUri: asset.uri, mimeType: asset.mimeType ?? "image/jpeg", source: "photo" },
      });
    } catch {
      Alert.alert("Import failed", "Could not open the photo library.");
    } finally {
      setPicking(false);
    }
  };

  const handlePickPdf = async () => {
    if (picking) return;
    setPicking(true);
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: "application/pdf", copyToCacheDirectory: true });
      if (result.canceled || !result.assets?.[0]) return;
      const asset = result.assets[0];
      router.push({
        pathname: "/scan-result",
        params: { imageUri: asset.uri, mimeType: "application/pdf", source: "pdf", fileName: asset.name ?? "receipt.pdf" },
      });
    } catch {
      Alert.alert("Import failed", "Could not open the document picker.");
    } finally {
      setPicking(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: T.bg }}>
      <View style={{ flex: 1, paddingHorizontal: 24, paddingBottom: 40 }}>
        {/* Header */}
        <View style={{ paddingTop: 32 }}>
          <Text style={{ fontSize: 24, fontWeight: "700", color: T.ink, letterSpacing: -1 }}>Add Receipt</Text>
        </View>

        {/* Receipt illustration */}
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingVertical: 32 }}>
          <View style={{ position: "relative", width: 140, height: 180 }}>
            {/* Shadow receipt */}
            <View style={{
              position: "absolute", top: 10, left: 10, width: 120, height: 160,
              borderRadius: 12, backgroundColor: T.isDark ? "rgba(99,102,241,0.08)" : "rgba(99,102,241,0.06)",
              borderWidth: 1, borderColor: T.brandBorder, transform: [{ rotate: "4deg" }],
            }} />
            {/* Main receipt */}
            <View style={{
              position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
              backgroundColor: T.surface, borderRadius: 12, borderWidth: 1, borderColor: T.border,
              padding: 18, paddingHorizontal: 16, gap: 6,
              shadowColor: "#000", shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.09, shadowRadius: 16, elevation: 8,
            }}>
              <View style={{ backgroundColor: T.brandBorder, height: 6, borderRadius: 3, width: "55%", marginBottom: 4 }} />
              <View style={{ backgroundColor: T.borderFaint, height: 3, borderRadius: 2, width: "36%" }} />
              <View style={{ height: 1, backgroundColor: T.borderFaint, marginVertical: 6 }} />
              {[68, 52, 76, 44, 60].map((w, i) => (
                <View key={i} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                  <View style={{ backgroundColor: T.borderFaint, height: 2.5, borderRadius: 2, width: `${w}%` as any }} />
                  <View style={{ backgroundColor: i === 0 ? T.brandBorder : T.border, height: 2.5, borderRadius: 2, width: "18%" }} />
                </View>
              ))}
              <View style={{ height: 1, backgroundColor: T.borderFaint, marginTop: 6, marginBottom: 4 }} />
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <View style={{ backgroundColor: T.borderStrong, height: 3.5, borderRadius: 2, width: "28%" }} />
                <View style={{ backgroundColor: T.brand, opacity: 0.7, height: 3.5, borderRadius: 2, width: "22%" }} />
              </View>
            </View>
            {/* Camera badge */}
            <View style={{
              position: "absolute", bottom: -12, right: -12, width: 40, height: 40,
              borderRadius: 13, overflow: "hidden",
              shadowColor: T.brand, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 7, elevation: 6,
            }}>
              <LinearGradient
                colors={[T.brandDeep, T.brand]}
                start={{ x: 0, y: 0 }}
                end={{ x: 0.8, y: 1 }}
                style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
              >
                <Camera size={17} strokeWidth={2} color="#fff" />
              </LinearGradient>
            </View>
          </View>
        </View>

        {/* Action buttons */}
        <View style={{ gap: 10 }}>
          <PrimaryButton onPress={handleCamera} icon={Camera} label="Scan Receipt" height={56} />
          <SheetOption Icon={ImageIcon} label="Import photo" onPress={handlePickPhoto} disabled={picking} T={T} />
          <SheetOption Icon={FileUp} label="Upload PDF" onPress={handlePickPdf} disabled={picking} T={T} />
        </View>
      </View>
    </SafeAreaView>
  );
}

function SheetOption({ Icon, label, onPress, disabled, T }: any) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => ({
        flexDirection: "row", alignItems: "center", gap: 14,
        padding: 14, paddingHorizontal: 18,
        backgroundColor: T.surface, borderRadius: 16,
        borderWidth: 1, borderColor: T.border,
        opacity: pressed ? 0.7 : disabled ? 0.45 : 1,
        transform: [{ scale: pressed ? 0.975 : 1 }],
      })}
    >
      <View style={{
        width: 44, height: 44, borderRadius: 13,
        backgroundColor: T.isDark ? "rgba(255,255,255,0.06)" : T.borderFaint,
        alignItems: "center", justifyContent: "center",
      }}>
        <Icon size={18} strokeWidth={1.7} color={T.inkTer} />
      </View>
      <Text style={{ flex: 1, fontSize: 15, fontWeight: "500", color: T.ink, letterSpacing: -0.2 }}>{label}</Text>
      <ChevronRight size={14} strokeWidth={1.8} color={T.inkFaint} />
    </Pressable>
  );
}
