import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { sharedStyles } from "../styles/shared";

interface ScreenHeaderProps {
  title: string;
  disabled?: boolean;
}

export function ScreenHeader({ title, disabled }: ScreenHeaderProps) {
  const router = useRouter();

  return (
    <View style={sharedStyles.header}>
      <TouchableOpacity onPress={() => router.back()} disabled={disabled}>
        <Text style={[sharedStyles.backButton, disabled && { opacity: 0.5 }]}>
          ‹ Voltar
        </Text>
      </TouchableOpacity>
      <Text style={sharedStyles.headerTitle}>{title}</Text>
      <View style={sharedStyles.headerSpacer} />
    </View>
  );
}
