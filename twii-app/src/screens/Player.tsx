import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Audio } from 'expo-av';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../App';
import { streamUrl } from '../lib/api';

type Props = NativeStackScreenProps<RootStackParamList, 'Player'>;

export default function Player({ route }: Props) {
  const { videoId, title } = route.params;
  const soundRef = useRef<Audio.Sound | null>(null);
  const webAudioRef = useRef<HTMLAudioElement | null>(null);
  const [status, setStatus] = useState<Audio.AVPlaybackStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    const uri = streamUrl(videoId);
    console.log('Player loading audio from:', uri);

    if (Platform.OS === 'web') {
      // Use HTML5 Audio for Web
      try {
        const audio = new window.Audio(uri);
        webAudioRef.current = audio;
        
        audio.addEventListener('canplay', () => {
          console.log('Audio ready to play');
          if (isMounted) {
            setLoading(false);
            // Auto-play on load
            audio.play().then(() => {
              console.log('Auto-play started');
              setIsPlaying(true);
            }).catch(err => {
              console.error('Auto-play failed:', err);
              setError('Click Play to start');
            });
          }
        });
        
        audio.addEventListener('error', (e) => {
          console.error('Audio error:', e);
          setError('Failed to load audio. Check if backend is running.');
          setLoading(false);
        });
        
        audio.addEventListener('play', () => setIsPlaying(true));
        audio.addEventListener('pause', () => setIsPlaying(false));
        
        audio.load();
      } catch (e: any) {
        console.error('Web audio setup error:', e);
        setError(e.message);
        setLoading(false);
      }
    } else {
      // Use expo-av for native
      (async () => {
        try {
          await Audio.setAudioModeAsync({
            allowsRecordingIOS: false,
            staysActiveInBackground: true,
            playsInSilentModeIOS: true,
            shouldDuckAndroid: true,
          });
          const sound = new Audio.Sound();
          soundRef.current = sound;
          sound.setOnPlaybackStatusUpdate((s) => {
            if (isMounted) {
              setStatus(s);
              if (s.isLoaded) {
                setIsPlaying(s.isPlaying);
              }
            }
          });
          console.log('Loading audio:', uri);
          await sound.loadAsync({ uri }, { shouldPlay: true, progressUpdateIntervalMillis: 250 });
          console.log('Audio loaded successfully');
        } catch (e: any) {
          console.error('Native audio error:', e);
          setError(e.message || 'Failed to load audio');
        } finally {
          if (isMounted) setLoading(false);
        }
      })();
    }

    return () => {
      isMounted = false;
      if (webAudioRef.current) {
        webAudioRef.current.pause();
        webAudioRef.current = null;
      }
      if (soundRef.current) {
        soundRef.current.unloadAsync().catch(() => {});
        soundRef.current = null;
      }
    };
  }, [videoId]);

  const toggle = async () => {
    try {
      if (Platform.OS === 'web') {
        const audio = webAudioRef.current;
        if (!audio) {
          Alert.alert('Error', 'Audio not loaded');
          return;
        }
        if (audio.paused) {
          console.log('Playing audio...');
          await audio.play();
        } else {
          console.log('Pausing audio...');
          audio.pause();
        }
      } else {
        const s = soundRef.current;
        if (!s) {
          Alert.alert('Error', 'Audio not loaded');
          return;
        }
        const st = await s.getStatusAsync();
        if (!st.isLoaded) {
          Alert.alert('Error', 'Audio not ready');
          return;
        }
        if (st.isPlaying) {
          console.log('Pausing...');
          await s.pauseAsync();
        } else {
          console.log('Playing...');
          await s.playAsync();
        }
      }
    } catch (e: any) {
      console.error('Toggle error:', e);
      Alert.alert('Playback Error', e.message || 'Failed to play/pause');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.titleContainer}>
          <Text style={styles.title} numberOfLines={2}>
            {title ?? 'Now Purring'}
          </Text>
          <Text style={styles.subtitle}>
            {error ? error : loading ? 'Loading...' : 'Streaming best audio'}
          </Text>
        </View>

        <TouchableOpacity
          onPress={toggle}
          style={[styles.button, loading && styles.buttonDisabled]}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? 'Loading…' : isPlaying ? '⏸ Pause' : '▶ Play'}
          </Text>
        </TouchableOpacity>
        
        {error && (
          <Text style={styles.errorText}>{error}</Text>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0a0a' },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 24 },
  titleContainer: { alignItems: 'center', gap: 8 },
  title: { color: '#fff', fontSize: 20, fontWeight: '600' },
  subtitle: { color: '#a3a3a3', fontSize: 12, textAlign: 'center' },
  button: { paddingHorizontal: 32, paddingVertical: 16, borderRadius: 24, backgroundColor: 'rgba(59,130,246,0.2)', borderWidth: 1, borderColor: 'rgba(59,130,246,0.3)' },
  buttonDisabled: { opacity: 0.5 },
  buttonText: { color: '#fff', fontSize: 18 },
  errorText: { color: '#f87171', fontSize: 12, textAlign: 'center', marginTop: 8 },
});
