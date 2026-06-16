import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  FlatList,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { addComment, getComments, deleteComment } from '../src/database/db';
import { nanoid } from 'nanoid';
import { Comment } from '../src/types';

export default function CommentsScreen() {
  const router = useRouter();
  const { profileId } = useLocalSearchParams();
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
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
      console.error('Error loading comments:', error);
      Alert.alert('Erro', 'Falha ao carregar comentários');
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) {
      Alert.alert('Erro', 'Por favor, digite um comentário');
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
      setNewComment('');
      Alert.alert('Sucesso', 'Comentário adicionado!');
    } catch (error) {
      console.error('Error adding comment:', error);
      Alert.alert('Erro', 'Falha ao adicionar comentário');
    }
  };

  const handleDeleteComment = async (id: string) => {
    try {
      await deleteComment(id);
      setComments(comments.filter(c => c.id !== id));
      Alert.alert('Sucesso', 'Comentário removido!');
    } catch (error) {
      console.error('Error deleting comment:', error);
      Alert.alert('Erro', 'Falha ao remover comentário');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backButton}>‹ Voltar</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Comentários</Text>
        <View style={styles.spacer} />
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.form}>
          <TextInput
            style={styles.input}
            placeholder="Digite um novo comentário..."
            value={newComment}
            onChangeText={setNewComment}
            multiline
            numberOfLines={4}
          />
          <TouchableOpacity style={styles.button} onPress={handleAddComment}>
            <Text style={styles.buttonText}>Adicionar Comentário</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Comentários Salvos ({comments.length})</Text>

        {comments.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Nenhum comentário adicionado</Text>
          </View>
        ) : (
          <FlatList
            data={comments}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            renderItem={({ item }) => (
              <View style={styles.commentCard}>
                <Text style={styles.commentText}>{item.text}</Text>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDeleteComment(item.id)}
                >
                  <Text style={styles.deleteButtonText}>Remover</Text>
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
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    paddingTop: 40,
    backgroundColor: '#f8f8f8',
  },
  backButton: {
    fontSize: 20,
    color: '#E1306C',
    fontWeight: 'bold',
  },
  title: {
    flex: 1,
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#000',
  },
  spacer: {
    width: 30,
  },
  content: {
    flex: 1,
    padding: 15,
  },
  form: {
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
    fontSize: 14,
    textAlignVertical: 'top',
  },
  button: {
    backgroundColor: '#E1306C',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#000',
  },
  emptyContainer: {
    padding: 30,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
  },
  commentCard: {
    backgroundColor: '#f8f8f8',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
  },
  commentText: {
    fontSize: 14,
    color: '#333',
    marginBottom: 10,
  },
  deleteButton: {
    backgroundColor: '#f44336',
    padding: 8,
    borderRadius: 6,
    alignItems: 'center',
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
});
