import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Tabs,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { getComments, getDelayConfig, getCommentHistory } from '../src/database/db';
import { Comment, DelayConfig, CommentHistory } from '../src/types';

export default function DashboardScreen() {
  const router = useRouter();
  const { profileId, username } = useLocalSearchParams();
  const [activeTab, setActiveTab] = useState('comments');
  const [comments, setComments] = useState<Comment[]>([]);
  const [delayConfig, setDelayConfig] = useState<DelayConfig | null>(null);
  const [history, setHistory] = useState<CommentHistory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [profileId]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [commentsList, delaySettings, historyList] = await Promise.all([
        getComments(),
        getDelayConfig(),
        getCommentHistory(profileId as string),
      ]);

      setComments(commentsList);
      setDelayConfig(delaySettings);
      setHistory(historyList);
    } catch (error) {
      console.error('Error loading data:', error);
      Alert.alert('Erro', 'Falha ao carregar dados');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backButton}>‹ Voltar</Text>
        </TouchableOpacity>
        <Text style={styles.title}>{username}</Text>
        <View style={styles.spacer} />
      </View>

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'comments' && styles.activeTab]}
          onPress={() => setActiveTab('comments')}
        >
          <Text style={[styles.tabText, activeTab === 'comments' && styles.activeTabText]}>
            Comentários
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === 'delays' && styles.activeTab]}
          onPress={() => setActiveTab('delays')}
        >
          <Text style={[styles.tabText, activeTab === 'delays' && styles.activeTabText]}>
            Delays
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === 'history' && styles.activeTab]}
          onPress={() => setActiveTab('history')}
        >
          <Text style={[styles.tabText, activeTab === 'history' && styles.activeTabText]}>
            Histórico
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {activeTab === 'comments' && (
          <View>
            <TouchableOpacity
              style={styles.button}
              onPress={() => router.push({ pathname: '/comments', params: { profileId } })}
            >
              <Text style={styles.buttonText}>Gerenciar Comentários</Text>
            </TouchableOpacity>
            <Text style={styles.sectionTitle}>Comentários Salvos: {comments.length}</Text>
            {comments.map((comment) => (
              <View key={comment.id} style={styles.commentItem}>
                <Text style={styles.commentText}>{comment.text}</Text>
              </View>
            ))}
          </View>
        )}

        {activeTab === 'delays' && (
          <View>
            <TouchableOpacity
              style={styles.button}
              onPress={() => router.push({ pathname: '/delays', params: { profileId } })}
            >
              <Text style={styles.buttonText}>Configurar Delays</Text>
            </TouchableOpacity>
            {delayConfig && (
              <View style={styles.delayInfo}>
                <Text style={styles.delayLabel}>Delay Mínimo: {delayConfig.minDelay}ms</Text>
                <Text style={styles.delayLabel}>Delay Máximo: {delayConfig.maxDelay}ms</Text>
              </View>
            )}
          </View>
        )}

        {activeTab === 'history' && (
          <View>
            <TouchableOpacity
              style={styles.button}
              onPress={() => router.push({ pathname: '/posting', params: { profileId } })}
            >
              <Text style={styles.buttonText}>Iniciar Postagem</Text>
            </TouchableOpacity>
            <Text style={styles.sectionTitle}>Histórico: {history.length} comentários</Text>
            {history.map((item) => (
              <View key={item.id} style={styles.historyItem}>
                <Text style={styles.historyText}>{item.commentText}</Text>
                <Text style={[styles.historyStatus, { color: item.status === 'success' ? '#4CAF50' : '#f44336' }]}>
                  {item.status}
                </Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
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
  tabContainer: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  tab: {
    flex: 1,
    paddingVertical: 15,
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#E1306C',
  },
  tabText: {
    fontSize: 14,
    color: '#999',
    fontWeight: '600',
  },
  activeTabText: {
    color: '#E1306C',
  },
  content: {
    padding: 15,
  },
  button: {
    backgroundColor: '#E1306C',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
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
  commentItem: {
    backgroundColor: '#f8f8f8',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
  },
  commentText: {
    fontSize: 14,
    color: '#333',
  },
  delayInfo: {
    backgroundColor: '#f8f8f8',
    padding: 15,
    borderRadius: 8,
  },
  delayLabel: {
    fontSize: 14,
    color: '#333',
    marginBottom: 8,
  },
  historyItem: {
    backgroundColor: '#f8f8f8',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  historyText: {
    fontSize: 12,
    color: '#333',
    flex: 1,
  },
  historyStatus: {
    fontSize: 12,
    fontWeight: 'bold',
    marginLeft: 10,
  },
});
