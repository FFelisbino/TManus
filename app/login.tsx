import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { instagramAuthService } from "../src/services/instagramAuth";
import { addProfile } from "../src/database/db";
import { nanoid } from "nanoid";
import { PrimaryButton } from "../src/components/PrimaryButton";
import { AlertBox } from "../src/components/AlertBox";
import { sharedStyles, Colors } from "../src/styles/shared";

export default function LoginScreen() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!username || !password) {
      Alert.alert("Erro", "Por favor, preencha usuário e senha");
      return;
    }

    setLoading(true);
    try {
      const success = await instagramAuthService.login(username, password);

      if (success) {
        await addProfile({
          id: nanoid(),
          username,
          password,
          sessionId: instagramAuthService.getSessionId() || undefined,
          createdAt: Date.now(),
        });

        Alert.alert("Sucesso", "Login realizado com sucesso!");
        router.replace("/home");
      } else {
        Alert.alert(
          "Erro",
          "Falha ao fazer login. Verifique suas credenciais."
        );
      }
    } catch (error) {
      Alert.alert("Erro", "Ocorreu um erro ao fazer login");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={sharedStyles.screenContainer}>
      <View style={styles.content}>
        <Text style={styles.title}>Instagram Giveaway Master</Text>
        <Text style={styles.subtitle}>
          Faça login com sua conta do Instagram
        </Text>

        <View style={sharedStyles.form}>
          <TextInput
            style={[sharedStyles.input, styles.inputSpacing]}
            placeholder="Usuário do Instagram"
            value={username}
            onChangeText={setUsername}
            editable={!loading}
            autoCapitalize="none"
          />

          <TextInput
            style={[sharedStyles.input, styles.inputSpacing]}
            placeholder="Senha"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            editable={!loading}
          />

          <PrimaryButton
            title="Fazer Login"
            onPress={handleLogin}
            loading={loading}
            style={styles.loginButton}
          />

          <TouchableOpacity
            style={styles.linkButton}
            onPress={() => router.push("/profiles")}
          >
            <Text style={styles.linkText}>Ver Perfis Salvos</Text>
          </TouchableOpacity>
        </View>

        <AlertBox variant="warning" title="⚠️ Aviso Importante">
          Este aplicativo simula comportamento humano ao inserir comentários.
          Use com responsabilidade e respeite os Termos de Serviço do Instagram.
        </AlertBox>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 20,
    paddingTop: 60,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 10,
    textAlign: "center",
    color: Colors.black,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.gray,
    textAlign: "center",
    marginBottom: 30,
  },
  inputSpacing: {
    marginBottom: 15,
    fontSize: 16,
  },
  loginButton: {
    marginTop: 10,
  },
  linkButton: {
    marginTop: 15,
    alignItems: "center",
  },
  linkText: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: "600",
  },
});
