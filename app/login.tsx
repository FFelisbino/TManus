import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { instagramAuthService } from '../src/services/instagramAuth';
import { addProfile } from '../src/database/db';
import { nanoid } from 'nanoid';

export default function LoginScreen() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!username || !password) {
      Alert.alert('Erro', 'Por favor, preencha usuário e senha');
      return;
    }

    setLoading(true);
    try {
      const result = await instagramAuthService.login(username, password);

      if (result.ok) {
        // Save profile to database
        await addProfile({
          id: nanoid(),
          username,
          password,
          sessionId: instagramAuthService.getSessionId() || undefined,
          createdAt: Date.now(),
        });

        Alert.alert('Sucesso', 'Login realizado com sucesso!');
        router.replace('/home');
      } else {
        Alert.alert('Erro', result.message);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Ocorreu um erro inesperado ao fazer login.';
      Alert.alert('Erro', message);
      console.error('Login error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Instagram Giveaway Master</Text>
        <Text style={styles.subtitle}>Faça login com sua conta do Instagram</Text>

        <View style={styles.form}>
          <TextInput
            style={styles.input}
            placeholder="Usuário do Instagram"
            value={username}
            onChangeText={setUsername}
            editable={!loading}
            autoCapitalize="none"
          />

          <TextInput
            style={styles.input}
            placeholder="Senha"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            editable={!loading}
          />

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Fazer Login</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.linkButton}
            onPress={() => router.push('/profiles')}
          >
            <Text style={styles.linkText}>Ver Perfis Salvos</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.warning}>
          <Text style={styles.warningTitle}>⚠️ Aviso Importante</Text>
          <Text style={styles.warningText}>
            Este aplicativo simula comportamento humano ao inserir comentários. Use com responsabilidade e respeite os Termos de Serviço do Instagram.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    padding: 20,
    paddingTop: 60,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
    color: '#000',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30,
  },
  form: {
    marginBottom: 30,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 15,
    fontSize: 16,
  },
  button: {
    backgroundColor: '#E1306C',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  linkButton: {
    marginTop: 15,
    alignItems: 'center',
  },
  linkText: {
    color: '#E1306C',
    fontSize: 14,
    fontWeight: '600',
  },
  warning: {
    backgroundColor: '#FFF3CD',
    padding: 15,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#FFC107',
  },
  warningTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#856404',
    marginBottom: 5,
  },
  warningText: {
    fontSize: 12,
    color: '#856404',
    lineHeight: 18,
  },
});
