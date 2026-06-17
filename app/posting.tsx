import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { getComments, getDelayConfig, addCommentHistory, createPostingSession, updatePostingSession } from '../src/database/db';
import { instagramCommentsService } from '../src/services/instagramComments';
import { nanoid } from 'nanoid';
import { PostingSession } from '../src/types';

export default function PostingScreen() {
  const router = useRouter();
  const { profileId } = useLocalSearchParams();
  const [postUrl, setPostUrl] = useState('');
  const [isPosting, setIsPosting] = useState(false);
  const [progress, setProgress] = useState('');
  const [sessionId, setSessionId] = useState<string | null>(null);

  const handleStartPosting = async () => {
    if (!postUrl.trim()) {
      Alert.alert('Erro', 'Por favor, digite a URL da postagem');
      return;
    }

    setIsPosting(true);
    setProgress('Iniciando...');

    try {
      // Get comments and delay config
      const comments = await getComments();
      const delayConfig = await getDelayConfig();

      if (comments.length === 0) {
        Alert.alert('Erro', 'Nenhum comentário configurado');
        setIsPosting(false);
        return;
      }

      if (!delayConfig) {
        Alert.alert('Erro', 'Configure os delays primeiro');
        setIsPosting(false);
        return;
      }

      // Get post info
      setProgress('Obtendo informações da postagem...');
      const postInfoResult = await instagramCommentsService.getPostInfo(postUrl);

      if (!postInfoResult.ok) {
        Alert.alert('Erro', postInfoResult.message);
        setIsPosting(false);
        return;
      }
      const postInfo = postInfoResult.data;

      // Create posting session
      const newSessionId = nanoid();
      const session: PostingSession = {
        id: newSessionId,
        profileId: profileId as string,
        startTime: Date.now(),
        totalComments: comments.length,
        successfulComments: 0,
        failedComments: 0,
        status: 'running',
      };

      await createPostingSession(session);
      setSessionId(newSessionId);

      let successCount = 0;
      let failCount = 0;

      // Post comments with delays
      for (let i = 0; i < comments.length; i++) {
        const comment = comments[i];
        setProgress(`Postando comentário ${i + 1}/${comments.length}...`);

        const commentResult = await instagramCommentsService.postCommentWithDelay(
          postInfo.mediaId,
          comment.text,
          delayConfig.minDelay,
          delayConfig.maxDelay
        );

        if (commentResult.ok) {
          successCount++;
          await addCommentHistory({
            id: nanoid(),
            profileId: profileId as string,
            postUrl,
            commentText: comment.text,
            timestamp: Date.now(),
            status: 'success',
          });
        } else {
          failCount++;
          await addCommentHistory({
            id: nanoid(),
            profileId: profileId as string,
            postUrl,
            commentText: comment.text,
            timestamp: Date.now(),
            status: 'failed',
            errorMessage: commentResult.message,
          });

          if (commentResult.code === 'RATE_LIMITED' || commentResult.code === 'NOT_AUTHENTICATED') {
            setProgress(`Interrompido: ${commentResult.message}`);
            break;
          }
        }
      }

      setProgress(`Concluído! ${successCount} sucesso, ${failCount} falhas`);
      Alert.alert('Concluído', `Comentários postados: ${successCount}/${comments.length}`);
      
      // Reset form
      setPostUrl('');
      setIsPosting(false);
      // Update session status
      await updatePostingSession({
        ...session,
        endTime: Date.now(),
        successfulComments: successCount,
        failedComments: failCount,
        status: 'completed',
      });
    } catch (error) {
      console.error('Error posting comments:', error);
      const message = error instanceof Error ? error.message : 'Ocorreu um erro inesperado ao postar comentários.';
      Alert.alert('Erro', message);
      setIsPosting(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} disabled={isPosting}>
          <Text style={[styles.backButton, isPosting && styles.disabled]}>‹ Voltar</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Postar Comentários</Text>
        <View style={styles.spacer} />
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>ℹ️ Como Usar</Text>
          <Text style={styles.infoText}>
            1. Cole a URL da postagem do Instagram{'\n'}
            2. Clique em "Iniciar Postagem"{'\n'}
            3. O app postará seus comentários com delays aleatórios
          </Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>URL da Postagem</Text>
          <TextInput
            style={[styles.input, isPosting && styles.inputDisabled]}
            placeholder="https://www.instagram.com/p/..."
            value={postUrl}
            onChangeText={setPostUrl}
            editable={!isPosting}
            multiline
          />

          <TouchableOpacity
            style={[styles.button, isPosting && styles.buttonDisabled]}
            onPress={handleStartPosting}
            disabled={isPosting}
          >
            {isPosting ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Iniciar Postagem</Text>
            )}
          </TouchableOpacity>

          {progress && (
            <View style={styles.progressBox}>
              <Text style={styles.progressText}>{progress}</Text>
            </View>
          )}
        </View>

        <View style={styles.warningBox}>
          <Text style={styles.warningTitle}>⚠️ Aviso Importante</Text>
          <Text style={styles.warningText}>
            • Não feche o app enquanto está postando{'\n'}
            • O Instagram pode bloquear sua conta se detectar comportamento de bot{'\n'}
            • Use com moderação e responsabilidade{'\n'}
            • Respeite os Termos de Serviço do Instagram
          </Text>
        </View>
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
  disabled: {
    opacity: 0.5,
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
  infoBox: {
    backgroundColor: '#E3F2FD',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1976D2',
    marginBottom: 5,
  },
  infoText: {
    fontSize: 12,
    color: '#1565C0',
    lineHeight: 18,
  },
  form: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    marginBottom: 15,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  inputDisabled: {
    backgroundColor: '#f5f5f5',
  },
  button: {
    backgroundColor: '#E1306C',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  progressBox: {
    backgroundColor: '#f8f8f8',
    padding: 12,
    borderRadius: 8,
    marginTop: 15,
  },
  progressText: {
    fontSize: 12,
    color: '#333',
    textAlign: 'center',
  },
  warningBox: {
    backgroundColor: '#FFF3CD',
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#FFC107',
  },
  warningTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#856404',
    marginBottom: 8,
  },
  warningText: {
    fontSize: 12,
    color: '#856404',
    lineHeight: 18,
  },
});
