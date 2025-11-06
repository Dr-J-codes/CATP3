import React, { useCallback, useState } from 'react';
import { View, TextInput, FlatList, Text, Image, TouchableOpacity, ActivityIndicator, Alert, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { documentDirectory, downloadAsync } from 'expo-file-system/legacy';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../App';
import { search, type Song, downloadUrl } from '../lib/api';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export default function Home({ navigation }: Props) {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<Song[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const onSearch = useCallback(async () => {
    if (!query.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const data = await search(query.trim());
      setResults(data);
    } catch (e) {
      setError('Failed to fetch songs');
    } finally {
      setLoading(false);
    }
  }, [query]);

  const onPlay = useCallback((item: Song) => {
    try {
      navigation.navigate('Player', { videoId: item.videoId, title: item.title });
    } catch (e: any) {
      Alert.alert('Error', 'Failed to open player');
    }
  }, [navigation]);

  const onDownload = useCallback(async (item: Song) => {
    try {
      setDownloadingId(item.videoId);
      const uri = downloadUrl(item.videoId);
      const fileName = `${item.title?.replace(/[^a-z0-9\-_. ]/gi, '_') || item.videoId}.m4a`;
      const dest = `${documentDirectory}${fileName}`;
      
      console.log('Downloading from:', uri);
      console.log('Saving to:', dest);
      
      const res = await downloadAsync(uri, dest, { headers: {} });
      Alert.alert('✓ Downloaded!', `${item.title}\n\nSaved to Downloads`);
    } catch (e: any) {
      console.error('Download error:', e);
      Alert.alert('Download failed', e?.message || 'Check if backend is running on http://localhost:8000');
    } finally {
      setDownloadingId(null);
    }
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Twii</Text>
      </View>
      <View style={styles.searchContainer}>
        <TextInput
          placeholder="Search your next purr..."
          placeholderTextColor="#a3a3a3"
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={onSearch}
          style={styles.searchInput}
          returnKeyType="search"
        />
      </View>

      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color="#fff" />
        </View>
      )}
      {error && <Text style={styles.errorText}>{error}</Text>}

      <FlatList
        data={results}
        keyExtractor={(item) => item.videoId}
        contentContainerStyle={{ paddingBottom: 32, paddingHorizontal: 16 }}
        renderItem={({ item }) => (
          <View style={styles.resultCard}>
            {!!item.thumbnail && (
              <Image source={{ uri: item.thumbnail }} style={styles.thumbnail} />
            )}
            <View style={styles.resultInfo}>
              <Text numberOfLines={1} style={styles.resultTitle}>
                {item.title}
              </Text>
              <Text numberOfLines={1} style={styles.resultArtist}>
                {item.artists.join(', ')}
              </Text>
            </View>
            <View style={styles.buttonRow}>
              <TouchableOpacity
                onPress={() => onPlay(item)}
                style={[styles.button, styles.playButton]}
                activeOpacity={0.7}
              >
                <Text style={styles.buttonText}>▶ Play</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                onPress={() => onDownload(item)} 
                style={[styles.button, downloadingId === item.videoId && styles.buttonDisabled]}
                disabled={downloadingId === item.videoId}
                activeOpacity={0.7}
              >
                <Text style={styles.buttonText}>
                  {downloadingId === item.videoId ? '⏳ Saving…' : '💾 Save'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

      <View style={styles.navBar}>
        <TouchableOpacity onPress={() => navigation.navigate('Downloads')} style={styles.button}>
          <Text style={styles.buttonText}>Downloads</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate('Settings')} style={styles.button}>
          <Text style={styles.buttonText}>Settings</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0a0a' },
  header: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12 },
  headerTitle: { color: '#fff', fontSize: 24, fontWeight: '600' },
  searchContainer: { marginHorizontal: 16, marginBottom: 16, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', padding: 12 },
  searchInput: { color: '#fff', fontSize: 16 },
  loadingContainer: { alignItems: 'center', justifyContent: 'center', paddingVertical: 16 },
  errorText: { color: '#f87171', marginBottom: 8, marginHorizontal: 16 },
  resultCard: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', overflow: 'hidden' },
  thumbnail: { width: 64, height: 64, borderRadius: 16, margin: 8 },
  resultInfo: { flex: 1, paddingVertical: 12, paddingRight: 12 },
  resultTitle: { color: '#fff', fontSize: 16 },
  resultArtist: { color: '#a3a3a3', fontSize: 12, marginTop: 2 },
  buttonRow: { flexDirection: 'row', gap: 8, paddingRight: 12 },
  button: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.1)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  playButton: { backgroundColor: 'rgba(59,130,246,0.2)', borderColor: 'rgba(59,130,246,0.3)' },
  buttonDisabled: { opacity: 0.5 },
  buttonText: { color: '#fff', fontSize: 13 },
  navBar: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4, paddingHorizontal: 16, paddingBottom: 16 },
});
