import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  Alert,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import {
  getComments,
  getDelayConfig,
  addCommentHistory,
  createPostingSession,
} from "../src/database/db";
import { instagramCommentsService } from "../src/services/instagramComments";
import { nanoid } from "nanoid";
import { PostingSession } from "../src/types";
import { ScreenHeader } from "../src/components/ScreenHeader";
import { PrimaryButton } from "../src/components/PrimaryButton";
import { AlertBox } from "../src/components/AlertBox";
import { sharedStyles, Colors } from "../src/styles/shared";

async function recordCommentResult(
  profileId: string,
  postUrl: string,
  commentText: string,
  success: boolean
): Promise<void> {
  await addCommentHistory({
    id: nanoid(),
    profileId,
    postUrl,
    commentText,
    timestamp: Date.now(),
    status: success ? "success" : "failed",
    errorMessage: success ? undefined : "Falha ao postar comentário",
  });
}

export default function PostingScreen() {
  const { profileId } = useLocalSearchParams();
  const [postUrl, setPostUrl] = useState("");
  const [isPosting, setIsPosting] = useState(false);
  const [progress, setProgress] = useState("");
  const [sessionId, setSessionId] = useState<string | null>(null);

  const handleStartPosting = async () => {
    if (!postUrl.trim()) {
      Alert.alert("Erro", "Por favor, digite a URL da postagem");
      return;
    }

    setIsPosting(true);
    setProgress("Iniciando...");

    try {
      const comments = await getComments();
      const delayConfig = await getDelayConfig();

      if (comments.length === 0) {
        Alert.alert("Erro", "Nenhum comentário configurado");
        setIsPosting(false);
        return;
      }

      if (!delayConfig) {
        Alert.alert("Erro", "Configure os delays primeiro");
        setIsPosting(false);
        return;
      }

      setProgress("Obtendo informações da postagem...");
      const postInfo = await instagramCommentsService.getPostInfo(postUrl);

      if (!postInfo) {
        Alert.alert(
          "Erro",
          "Não foi possível acessar a postagem. Verifique a URL."
        );
        setIsPosting(false);
        return;
      }

      const newSessionId = nanoid();
      const session: PostingSession = {
        id: newSessionId,
        profileId: profileId as string,
        startTime: Date.now(),
        totalComments: comments.length,
        successfulComments: 0,
        failedComments: 0,
        status: "running",
      };

      await createPostingSession(session);
      setSessionId(newSessionId);

      let successCount = 0;
      let failCount = 0;

      for (let i = 0; i < comments.length; i++) {
        const comment = comments[i];
        setProgress(`Postando comentário ${i + 1}/${comments.length}...`);

        const success = await instagramCommentsService.postCommentWithDelay(
          postInfo.mediaId,
          comment.text,
          delayConfig.minDelay,
          delayConfig.maxDelay
        );

        if (success) {
          successCount++;
        } else {
          failCount++;
        }

        await recordCommentResult(
          profileId as string,
          postUrl,
          comment.text,
          success
        );
      }

      setProgress(`Concluído! ${successCount} sucesso, ${failCount} falhas`);
      Alert.alert(
        "Concluído",
        `Comentários postados: ${successCount}/${comments.length}`
      );

      setPostUrl("");
      setIsPosting(false);
    } catch (error) {
      console.error("Error posting comments:", error);
      Alert.alert("Erro", "Ocorreu um erro ao postar comentários");
      setIsPosting(false);
    }
  };

  return (
    <View style={sharedStyles.screenContainer}>
      <ScreenHeader title="Postar Comentários" disabled={isPosting} />

      <ScrollView style={sharedStyles.contentPadding}>
        <AlertBox variant="info" title="ℹ️ Como Usar">
          {`1. Cole a URL da postagem do Instagram\n2. Clique em "Iniciar Postagem"\n3. O app postará seus comentários com delays aleatórios`}
        </AlertBox>

        <View style={sharedStyles.form}>
          <Text style={sharedStyles.label}>URL da Postagem</Text>
          <TextInput
            style={[
              sharedStyles.input,
              styles.urlInput,
              isPosting && styles.inputDisabled,
            ]}
            placeholder="https://www.instagram.com/p/..."
            value={postUrl}
            onChangeText={setPostUrl}
            editable={!isPosting}
            multiline
          />

          <PrimaryButton
            title="Iniciar Postagem"
            onPress={handleStartPosting}
            loading={isPosting}
          />

          {progress ? (
            <View style={styles.progressBox}>
              <Text style={styles.progressText}>{progress}</Text>
            </View>
          ) : null}
        </View>

        <AlertBox variant="warning" title="⚠️ Aviso Importante">
          {`• Não feche o app enquanto está postando\n• O Instagram pode bloquear sua conta se detectar comportamento de bot\n• Use com moderação e responsabilidade\n• Respeite os Termos de Serviço do Instagram`}
        </AlertBox>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  urlInput: {
    marginBottom: 15,
    minHeight: 80,
    textAlignVertical: "top",
  },
  inputDisabled: {
    backgroundColor: "#f5f5f5",
  },
  progressBox: {
    backgroundColor: Colors.background,
    padding: 12,
    borderRadius: 8,
    marginTop: 15,
  },
  progressText: {
    fontSize: 12,
    color: "#333",
    textAlign: "center",
  },
});
