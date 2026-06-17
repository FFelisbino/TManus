import React from "react";
import { View, Text } from "react-native";
import { sharedStyles } from "../styles/shared";

interface AlertBoxProps {
  variant: "warning" | "info";
  title: string;
  children: React.ReactNode;
}

export function AlertBox({ variant, title, children }: AlertBoxProps) {
  const containerStyle =
    variant === "warning" ? sharedStyles.warningBox : sharedStyles.infoBox;
  const titleStyle =
    variant === "warning" ? sharedStyles.warningTitle : sharedStyles.infoTitle;
  const textStyle =
    variant === "warning" ? sharedStyles.warningText : sharedStyles.infoText;

  return (
    <View style={containerStyle}>
      <Text style={titleStyle}>{title}</Text>
      <Text style={textStyle}>{children}</Text>
    </View>
  );
}
