import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { setDelayConfig, getDelayConfig } from '../src/database/db';
import { nanoid } from 'nanoid';
import { DelayConfig } from '../src/types';

export default function DelaysScreen() {
  const router = useRouter();
  const { profileId } = useLocalSearchParams();
  const [minDelay, setMinDelay] = useState('1000');
  const [maxDelay, setMaxDelay] = useState('5000');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDelayConfig();
  }, []);

  const loadDelayConfig = async () => {
    try {
      setLoading(true);
      const config = await getDelayConfig();
      if (config) {
        setMinDelay(config.minDelay.toString());
        setMaxDelay(config.maxDelay.toString());
      }
    } catch (error) {
      console.error('Error loading delay config:', error);
      Alert.alert('Erro', 'Falha ao carregar configuração de delays.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveConfig = async () => {
    const min = parseInt(minDelay);
    const max = parseInt(maxDelay);

    if (isNaN(min) || isNaN(max)) {
      Alert.alert('Erro', 'Por favor, digite valores numéricos válidos');
      return;
    }

    if (min >= max) {
      Alert.alert('Erro', 'O delay mínimo deve ser menor que o máximo');
      return;
    }

    if (min < 100) {
      Alert.alert('Aviso', 'Delays muito curtos podem ser detectados pelo Instagram');
      return;
    }

    try {
      const config: DelayConfig = {
        id: nanoid(),
        minDelay: min,
        maxDelay: max,
        createdAt: Date.now(),
      };

      await setDelayConfig(config);
      Alert.alert('Sucesso', 'Configuração de delays salva!');
    } catch (error) {
      console.error('Error saving delay config:', error);
      Alert.alert('Erro', 'Falha ao salvar configuração');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backButton}>‹ Voltar</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Configurar Delays</Text>
        <View style={styles.spacer} />
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>ℹ️ Sobre Delays</Text>
          <Text style={styles.infoText}>
            Os delays são intervalos de tempo entre cada comentário. Valores aleatórios entre o mínimo e máximo simulam comportamento humano.
          </Text>
        </View>

        <View style={styles.form}>
          <View style={styles.formGroup}>
            <Text style={styles.label}>Delay Mínimo (ms)</Text>
            <TextInput
              style={styles.input}
              placeholder="1000"
              value={minDelay}
              onChangeText={setMinDelay}
              keyboardType="numeric"
            />
            <Text style={styles.hint}>Mínimo recomendado: 1000ms (1 segundo)</Text>
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Delay Máximo (ms)</Text>
            <TextInput
              style={styles.input}
              placeholder="5000"
              value={maxDelay}
              onChangeText={setMaxDelay}
              keyboardType="numeric"
            />
            <Text style={styles.hint}>Máximo recomendado: 10000ms (10 segundos)</Text>
          </View>

          <View style={styles.previewBox}>
            <Text style={styles.previewTitle}>Prévia:</Text>
            <Text style={styles.previewText}>
              Cada comentário terá um delay aleatório entre {minDelay}ms e {maxDelay}ms
            </Text>
          </View>

          <TouchableOpacity style={styles.button} onPress={handleSaveConfig}>
            <Text style={styles.buttonText}>Salvar Configuração</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.warningBox}>
          <Text style={styles.warningTitle}>⚠️ Aviso de Segurança</Text>
          <Text style={styles.warningText}>
            • Delays muito curtos podem ser detectados como bot{'\n'}
            • Use valores realistas (acima de 1 segundo){'\n'}
            • Varie os delays para parecer mais humano{'\n'}
            • O Instagram pode bloquear contas suspeitas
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
  formGroup: {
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
    marginBottom: 5,
  },
  hint: {
    fontSize: 12,
    color: '#999',
  },
  previewBox: {
    backgroundColor: '#f8f8f8',
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
  },
  previewTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#666',
    marginBottom: 5,
  },
  previewText: {
    fontSize: 12,
    color: '#333',
  },
  button: {
    backgroundColor: '#E1306C',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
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
