import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  getComments,
  getDelayConfig,
  getCommentHistory,
} from "../src/database/db";
import { Comment, DelayConfig, CommentHistory } from "../src/types";
import { ScreenHeader } from "../src/components/ScreenHeader";
import { PrimaryButton } from "../src/components/PrimaryButton";
import { sharedStyles, Colors } from "../src/styles/shared";

export default function DashboardScreen() {
  const router = useRouter();
  const { profileId, username } = useLocalSearchParams();
  const [activeTab, setActiveTab] = useState("comments");
  const [comments, setComments] = useState<Comment[]>([]);
  const [delayConfig, setDelayConfig] = useState<DelayConfig | null>(null);
  const [history, setHistory] = useState<CommentHistory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [profileId]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [commentsList, delaySettings, historyList] = await Promise.all([
        getComments(),
        getDelayConfig(),
        getCommentHistory(profileId as string),
      ]);

      setComments(commentsList);
      setDelayConfig(delaySettings);
      setHistory(historyList);
    } catch (error) {
      console.error("Error loading data:", error);
      Alert.alert("Erro", "Falha ao carregar dados");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={sharedStyles.screenContainer}>
      <ScreenHeader title={username as string} />

      <View style={styles.tabContainer}>
        {(["comments", "delays", "history"] as const).map(tab => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.activeTab]}
            onPress={() => setActiveTab(tab)}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === tab && styles.activeTabText,
              ]}
            >
              {tab === "comments"
                ? "Comentários"
                : tab === "delays"
                  ? "Delays"
                  : "Histórico"}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.content}>
        {activeTab === "comments" && (
          <View>
            <PrimaryButton
              title="Gerenciar Comentários"
              onPress={() =>
                router.push({ pathname: "/comments", params: { profileId } })
              }
              style={styles.actionButton}
            />
            <Text style={sharedStyles.sectionTitle}>
              Comentários Salvos: {comments.length}
            </Text>
            {comments.map(comment => (
              <View key={comment.id} style={styles.commentItem}>
                <Text style={styles.itemText}>{comment.text}</Text>
              </View>
            ))}
          </View>
        )}

        {activeTab === "delays" && (
          <View>
            <PrimaryButton
              title="Configurar Delays"
              onPress={() =>
                router.push({ pathname: "/delays", params: { profileId } })
              }
              style={styles.actionButton}
            />
            {delayConfig && (
              <View style={styles.delayInfo}>
                <Text style={styles.delayLabel}>
                  Delay Mínimo: {delayConfig.minDelay}ms
                </Text>
                <Text style={styles.delayLabel}>
                  Delay Máximo: {delayConfig.maxDelay}ms
                </Text>
              </View>
            )}
          </View>
        )}

        {activeTab === "history" && (
          <View>
            <PrimaryButton
              title="Iniciar Postagem"
              onPress={() =>
                router.push({ pathname: "/posting", params: { profileId } })
              }
              style={styles.actionButton}
            />
            <Text style={sharedStyles.sectionTitle}>
              Histórico: {history.length} comentários
            </Text>
            {history.map(item => (
              <View key={item.id} style={styles.historyItem}>
                <Text style={styles.historyText}>{item.commentText}</Text>
                <Text
                  style={[
                    styles.historyStatus,
                    {
                      color:
                        item.status === "success"
                          ? Colors.success
                          : Colors.danger,
                    },
                  ]}
                >
                  {item.status}
                </Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  tabContainer: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  tab: {
    flex: 1,
    paddingVertical: 15,
    alignItems: "center",
    borderBottomWidth: 3,
    borderBottomColor: "transparent",
  },
  activeTab: {
    borderBottomColor: Colors.primary,
  },
  tabText: {
    fontSize: 14,
    color: Colors.lightGray,
    fontWeight: "600",
  },
  activeTabText: {
    color: Colors.primary,
  },
  content: {
    padding: 15,
  },
  actionButton: {
    marginBottom: 20,
  },
  commentItem: {
    backgroundColor: Colors.background,
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
  },
  itemText: {
    fontSize: 14,
    color: "#333",
  },
  delayInfo: {
    backgroundColor: Colors.background,
    padding: 15,
    borderRadius: 8,
  },
  delayLabel: {
    fontSize: 14,
    color: "#333",
    marginBottom: 8,
  },
  historyItem: {
    backgroundColor: Colors.background,
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  historyText: {
    fontSize: 12,
    color: "#333",
    flex: 1,
  },
  historyStatus: {
    fontSize: 12,
    fontWeight: "bold",
    marginLeft: 10,
  },
});
