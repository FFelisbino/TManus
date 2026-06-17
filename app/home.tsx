import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  FlatList,
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { getProfiles } from "../src/database/db";
import { InstagramProfile } from "../src/types";
import { formatDate } from "../src/utils/helpers";
import { PrimaryButton } from "../src/components/PrimaryButton";
import { sharedStyles, Colors } from "../src/styles/shared";

export default function HomeScreen() {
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

  const handleSelectProfile = (profile: InstagramProfile) => {
    router.push({
      pathname: "/dashboard",
      params: { profileId: profile.id, username: profile.username },
    });
  };

  return (
    <ScrollView style={sharedStyles.screenContainer}>
      <View style={styles.header}>
        <Text style={styles.title}>Meus Perfis</Text>
        <PrimaryButton
          title="+ Adicionar Perfil"
          onPress={() => router.push("/login")}
          style={styles.addButton}
        />
      </View>

      {loading ? (
        <View style={sharedStyles.loadingContainer}>
          <Text>Carregando...</Text>
        </View>
      ) : profiles.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Nenhum perfil adicionado</Text>
          <Text style={styles.emptySubtext}>
            Clique em "Adicionar Perfil" para começar
          </Text>
        </View>
      ) : (
        <FlatList
          data={profiles}
          keyExtractor={item => item.id}
          scrollEnabled={false}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.profileCard}
              onPress={() => handleSelectProfile(item)}
            >
              <View style={styles.profileInfo}>
                <Text style={styles.profileUsername}>{item.username}</Text>
                <Text style={styles.profileDate}>
                  Adicionado em {formatDate(item.createdAt)}
                </Text>
              </View>
              <Text style={styles.arrow}>›</Text>
            </TouchableOpacity>
          )}
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header: {
    padding: 20,
    paddingTop: 40,
    backgroundColor: Colors.background,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 15,
    color: Colors.black,
  },
  addButton: {
    padding: 12,
  },
  emptyContainer: {
    padding: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "bold",
    color: Colors.gray,
    marginBottom: 10,
  },
  emptySubtext: {
    fontSize: 14,
    color: Colors.lightGray,
  },
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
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
  arrow: {
    fontSize: 24,
    color: "#ccc",
  },
});
