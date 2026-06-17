import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  Alert,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { setDelayConfig, getDelayConfig } from "../src/database/db";
import { nanoid } from "nanoid";
import { DelayConfig } from "../src/types";
import { ScreenHeader } from "../src/components/ScreenHeader";
import { PrimaryButton } from "../src/components/PrimaryButton";
import { AlertBox } from "../src/components/AlertBox";
import { sharedStyles, Colors } from "../src/styles/shared";

export default function DelaysScreen() {
  const { profileId } = useLocalSearchParams();
  const [minDelay, setMinDelay] = useState("1000");
  const [maxDelay, setMaxDelay] = useState("5000");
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
      console.error("Error loading delay config:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveConfig = async () => {
    const min = parseInt(minDelay);
    const max = parseInt(maxDelay);

    if (isNaN(min) || isNaN(max)) {
      Alert.alert("Erro", "Por favor, digite valores numéricos válidos");
      return;
    }

    if (min >= max) {
      Alert.alert("Erro", "O delay mínimo deve ser menor que o máximo");
      return;
    }

    if (min < 100) {
      Alert.alert(
        "Aviso",
        "Delays muito curtos podem ser detectados pelo Instagram"
      );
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
      Alert.alert("Sucesso", "Configuração de delays salva!");
    } catch (error) {
      console.error("Error saving delay config:", error);
      Alert.alert("Erro", "Falha ao salvar configuração");
    }
  };

  return (
    <View style={sharedStyles.screenContainer}>
      <ScreenHeader title="Configurar Delays" />

      <ScrollView style={sharedStyles.contentPadding}>
        <AlertBox variant="info" title="ℹ️ Sobre Delays">
          Os delays são intervalos de tempo entre cada comentário. Valores
          aleatórios entre o mínimo e máximo simulam comportamento humano.
        </AlertBox>

        <View style={sharedStyles.form}>
          <View style={styles.formGroup}>
            <Text style={sharedStyles.label}>Delay Mínimo (ms)</Text>
            <TextInput
              style={[sharedStyles.input, styles.inputSpacing]}
              placeholder="1000"
              value={minDelay}
              onChangeText={setMinDelay}
              keyboardType="numeric"
            />
            <Text style={styles.hint}>
              Mínimo recomendado: 1000ms (1 segundo)
            </Text>
          </View>

          <View style={styles.formGroup}>
            <Text style={sharedStyles.label}>Delay Máximo (ms)</Text>
            <TextInput
              style={[sharedStyles.input, styles.inputSpacing]}
              placeholder="5000"
              value={maxDelay}
              onChangeText={setMaxDelay}
              keyboardType="numeric"
            />
            <Text style={styles.hint}>
              Máximo recomendado: 10000ms (10 segundos)
            </Text>
          </View>

          <View style={styles.previewBox}>
            <Text style={styles.previewTitle}>Prévia:</Text>
            <Text style={styles.previewText}>
              Cada comentário terá um delay aleatório entre {minDelay}ms e{" "}
              {maxDelay}ms
            </Text>
          </View>

          <PrimaryButton
            title="Salvar Configuração"
            onPress={handleSaveConfig}
          />
        </View>

        <AlertBox variant="warning" title="⚠️ Aviso de Segurança">
          {`• Delays muito curtos podem ser detectados como bot\n• Use valores realistas (acima de 1 segundo)\n• Varie os delays para parecer mais humano\n• O Instagram pode bloquear contas suspeitas`}
        </AlertBox>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  formGroup: {
    marginBottom: 20,
  },
  inputSpacing: {
    marginBottom: 5,
  },
  hint: {
    fontSize: 12,
    color: Colors.lightGray,
  },
  previewBox: {
    backgroundColor: Colors.background,
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
  },
  previewTitle: {
    fontSize: 12,
    fontWeight: "bold",
    color: Colors.gray,
    marginBottom: 5,
  },
  previewText: {
    fontSize: 12,
    color: "#333",
  },
});
