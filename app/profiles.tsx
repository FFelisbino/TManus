import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  FlatList,
  ActivityIndicator,
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { getProfiles, deleteProfile } from "../src/database/db";
import { InstagramProfile } from "../src/types";
import { formatDate } from "../src/utils/helpers";
import { ScreenHeader } from "../src/components/ScreenHeader";
import { PrimaryButton } from "../src/components/PrimaryButton";
import { sharedStyles, Colors } from "../src/styles/shared";

export default function ProfilesScreen() {
  const router = useRouter();
  const [profiles, setProfiles] = useState<InstagramProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    React.useCallback(() => {
      loadProfiles();
    }, [])
  );

  const loadProfiles = async () => {
    try {
      setLoading(true);
      const profileList = await getProfiles();
      setProfiles(profileList);
    } catch (error) {
      console.error("Error loading profiles:", error);
      Alert.alert("Erro", "Falha ao carregar perfis");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProfile = async (id: string, username: string) => {
    Alert.alert("Confirmar", `Deseja remover o perfil @${username}?`, [
      { text: "Cancelar", onPress: () => {}, style: "cancel" },
      {
        text: "Remover",
        onPress: async () => {
          try {
            await deleteProfile(id);
            setProfiles(profiles.filter(p => p.id !== id));
            Alert.alert("Sucesso", "Perfil removido!");
          } catch (error) {
            console.error("Error deleting profile:", error);
            Alert.alert("Erro", "Falha ao remover perfil");
          }
        },
        style: "destructive",
      },
    ]);
  };

  return (
    <View style={sharedStyles.screenContainer}>
      <ScreenHeader title="Perfis Salvos" />

      {loading ? (
        <View style={styles.centeredContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : profiles.length === 0 ? (
        <View style={styles.centeredContainer}>
          <Text style={styles.emptyText}>Nenhum perfil salvo</Text>
          <PrimaryButton
            title="Adicionar Perfil"
            onPress={() => router.push("/login")}
            style={styles.addButton}
          />
        </View>
      ) : (
        <ScrollView style={sharedStyles.contentPadding}>
          <FlatList
            data={profiles}
            keyExtractor={item => item.id}
            scrollEnabled={false}
            renderItem={({ item }) => (
              <View style={styles.profileCard}>
                <View style={styles.profileInfo}>
                  <Text style={styles.profileUsername}>@{item.username}</Text>
                  <Text style={styles.profileDate}>
                    Adicionado em {formatDate(item.createdAt)}
                  </Text>
                </View>
                <TouchableOpacity
                  style={sharedStyles.deleteButton}
                  onPress={() => handleDeleteProfile(item.id, item.username)}
                >
                  <Text style={sharedStyles.deleteButtonText}>Remover</Text>
                </TouchableOpacity>
              </View>
            )}
          />
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  centeredContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  emptyText: {
    fontSize: 16,
    color: Colors.gray,
    marginBottom: 20,
  },
  addButton: {
    paddingHorizontal: 30,
    paddingVertical: 12,
  },
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.background,
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    justifyContent: "space-between",
  },
  profileInfo: {
    flex: 1,
  },
  profileUsername: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.black,
    marginBottom: 5,
  },
  profileDate: {
    fontSize: 12,
    color: Colors.lightGray,
  },
});
