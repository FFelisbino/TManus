import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  FlatList,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { addComment, getComments, deleteComment } from "../src/database/db";
import { nanoid } from "nanoid";
import { Comment } from "../src/types";
import { ScreenHeader } from "../src/components/ScreenHeader";
import { PrimaryButton } from "../src/components/PrimaryButton";
import { sharedStyles, Colors } from "../src/styles/shared";

export default function CommentsScreen() {
  const { profileId } = useLocalSearchParams();
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadComments();
  }, []);

  const loadComments = async () => {
    try {
      setLoading(true);
      const commentsList = await getComments();
      setComments(commentsList);
    } catch (error) {
      console.error("Error loading comments:", error);
      Alert.alert("Erro", "Falha ao carregar comentários");
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) {
      Alert.alert("Erro", "Por favor, digite um comentário");
      return;
    }

    try {
      const comment: Comment = {
        id: nanoid(),
        text: newComment,
        createdAt: Date.now(),
      };

      await addComment(comment);
      setComments([comment, ...comments]);
      setNewComment("");
      Alert.alert("Sucesso", "Comentário adicionado!");
    } catch (error) {
      console.error("Error adding comment:", error);
      Alert.alert("Erro", "Falha ao adicionar comentário");
    }
  };

  const handleDeleteComment = async (id: string) => {
    try {
      await deleteComment(id);
      setComments(comments.filter(c => c.id !== id));
      Alert.alert("Sucesso", "Comentário removido!");
    } catch (error) {
      console.error("Error deleting comment:", error);
      Alert.alert("Erro", "Falha ao remover comentário");
    }
  };

  return (
    <View style={sharedStyles.screenContainer}>
      <ScreenHeader title="Comentários" />

      <ScrollView style={sharedStyles.contentPadding}>
        <View style={sharedStyles.form}>
          <TextInput
            style={[sharedStyles.input, styles.multilineInput]}
            placeholder="Digite um novo comentário..."
            value={newComment}
            onChangeText={setNewComment}
            multiline
            numberOfLines={4}
          />
          <PrimaryButton
            title="Adicionar Comentário"
            onPress={handleAddComment}
            style={styles.smallButton}
          />
        </View>

        <Text style={sharedStyles.sectionTitle}>
          Comentários Salvos ({comments.length})
        </Text>

        {comments.length === 0 ? (
          <View style={sharedStyles.emptyContainer}>
            <Text style={sharedStyles.emptyText}>
              Nenhum comentário adicionado
            </Text>
          </View>
        ) : (
          <FlatList
            data={comments}
            keyExtractor={item => item.id}
            scrollEnabled={false}
            renderItem={({ item }) => (
              <View style={styles.commentCard}>
                <Text style={styles.commentText}>{item.text}</Text>
                <TouchableOpacity
                  style={sharedStyles.deleteButton}
                  onPress={() => handleDeleteComment(item.id)}
                >
                  <Text style={sharedStyles.deleteButtonText}>Remover</Text>
                </TouchableOpacity>
              </View>
            )}
          />
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  multilineInput: {
    marginBottom: 10,
    textAlignVertical: "top",
  },
  smallButton: {
    padding: 12,
  },
  commentCard: {
    backgroundColor: Colors.background,
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
  },
  commentText: {
    fontSize: 14,
    color: "#333",
    marginBottom: 10,
  },
});
