import 'react-native-gesture-handler';
import './global.css';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Home from './src/screens/Home';
import Player from './src/screens/Player';
import Downloads from './src/screens/Downloads';
import Settings from './src/screens/Settings';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';

export type RootStackParamList = {
  Home: undefined;
  Player: { videoId: string; title?: string };
  Downloads: undefined;
  Settings: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <View style={{ flex: 1, backgroundColor: '#0b0b0b' }}>
      <NavigationContainer>
        <StatusBar style="light" />
        <Stack.Navigator screenOptions={{ contentStyle: { backgroundColor: 'transparent' } }}>
          <Stack.Screen name="Home" component={Home} options={{ title: 'Twii' }} />
          <Stack.Screen name="Player" component={Player} options={{ title: 'Now Purring' }} />
          <Stack.Screen name="Downloads" component={Downloads} />
          <Stack.Screen name="Settings" component={Settings} />
        </Stack.Navigator>
      </NavigationContainer>
    </View>
  );
}
