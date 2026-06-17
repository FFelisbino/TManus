import { StyleSheet } from "react-native";

export const Colors = {
  primary: "#E1306C",
  white: "#fff",
  black: "#000",
  gray: "#666",
  lightGray: "#999",
  border: "#ddd",
  background: "#f8f8f8",
  danger: "#f44336",
  success: "#4CAF50",
  warningBg: "#FFF3CD",
  warningBorder: "#FFC107",
  warningText: "#856404",
  infoBg: "#E3F2FD",
  infoBorder: "#2196F3",
  infoTitle: "#1976D2",
  infoText: "#1565C0",
};

export const sharedStyles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    paddingTop: 40,
    backgroundColor: Colors.background,
  },
  backButton: {
    fontSize: 20,
    color: Colors.primary,
    fontWeight: "bold",
  },
  headerTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
    color: Colors.black,
  },
  headerSpacer: {
    width: 30,
  },
  button: {
    backgroundColor: Colors.primary,
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: "bold",
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 10,
    color: Colors.black,
  },
  contentPadding: {
    flex: 1,
    padding: 15,
  },
  emptyContainer: {
    padding: 30,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 14,
    color: Colors.lightGray,
  },
  loadingContainer: {
    padding: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  form: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: "bold",
    color: Colors.black,
    marginBottom: 8,
  },
  warningBox: {
    backgroundColor: Colors.warningBg,
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: Colors.warningBorder,
  },
  warningTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: Colors.warningText,
    marginBottom: 8,
  },
  warningText: {
    fontSize: 12,
    color: Colors.warningText,
    lineHeight: 18,
  },
  infoBox: {
    backgroundColor: Colors.infoBg,
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: Colors.infoBorder,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: Colors.infoTitle,
    marginBottom: 5,
  },
  infoText: {
    fontSize: 12,
    color: Colors.infoText,
    lineHeight: 18,
  },
  deleteButton: {
    backgroundColor: Colors.danger,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
  },
  deleteButtonText: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: "bold",
  },
});
