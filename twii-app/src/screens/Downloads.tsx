import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as FileSystem from 'expo-file-system/legacy';

export default function Downloads() {
  const [files, setFiles] = useState<FileSystem.FileInfo[]>([]);

  const refresh = async () => {
    try {
      const dir = await FileSystem.readDirectoryAsync(FileSystem.documentDirectory!);
      const infos = await Promise.all(
        dir.map((name) => FileSystem.getInfoAsync(FileSystem.documentDirectory! + name))
      );
      setFiles(infos.filter((f) => f.exists));
    } catch (e: any) {
      Alert.alert('Error', e?.message || 'Failed to list downloads');
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const remove = async (uri: string) => {
    try {
      await FileSystem.deleteAsync(uri, { idempotent: true });
      refresh();
    } catch (e: any) {
      Alert.alert('Delete failed', e?.message || 'Unknown error');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Downloads</Text>
      </View>
      <FlatList
        data={files}
        keyExtractor={(item) => item.uri}
        contentContainerStyle={{ gap: 8, paddingBottom: 24, paddingHorizontal: 16 }}
        renderItem={({ item }) => (
          <View style={styles.fileCard}>
            <Text style={styles.fileName} numberOfLines={1}>
              {item.uri.replace(FileSystem.documentDirectory!, '')}
            </Text>
            <TouchableOpacity onPress={() => remove(item.uri)} style={styles.button}>
              <Text style={styles.buttonText}>Delete</Text>
            </TouchableOpacity>
          </View>
        )}
      />
      <View style={styles.footer}>
        <TouchableOpacity onPress={refresh} style={styles.button}>
          <Text style={styles.buttonText}>Refresh</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0a0a' },
  header: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12 },
  headerTitle: { color: '#fff', fontSize: 24, fontWeight: '600' },
  fileCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', padding: 12 },
  fileName: { color: '#fff', flex: 1 },
  button: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.1)' },
  buttonText: { color: '#fff' },
  footer: { paddingHorizontal: 16, paddingBottom: 16 },
});
