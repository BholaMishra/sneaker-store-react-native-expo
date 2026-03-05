// import { Ionicons } from '@expo/vector-icons';
// import React from 'react';
// import {
//     Alert,
//     StyleSheet,
//     TextInput,
//     TouchableOpacity,
//     View,
// } from 'react-native';

// interface Props {
//   value: string;
//   onChangeText: (t: string) => void;
//   placeholder?: string;
// }

// const SearchBar: React.FC<Props> = ({
//   value,
//   onChangeText,
//   placeholder = 'Search product',
// }) => {
//   const handleVoice = () => {
//     Alert.alert('🎤 Voice Search', 'Tap a category to search:', [
//       { text: 'Nike', onPress: () => onChangeText('Nike') },
//       { text: 'Electronics', onPress: () => onChangeText('electronics') },
//       { text: 'Clothing', onPress: () => onChangeText('clothing') },
//       { text: 'Cancel', style: 'cancel' },
//     ]);
//   };

//   return (
//     <View style={s.container}>
//       <Ionicons
//         name="search-outline"
//         size={17}
//         color="#9CA3AF"
//         style={{ marginRight: 8 }}
//       />

//       <TextInput
//         value={value}
//         onChangeText={onChangeText}
//         placeholder={placeholder}
//         placeholderTextColor="#9CA3AF"
//         style={s.input}
//         returnKeyType="search"
//         autoCapitalize="none"
//         autoCorrect={false}
//       />

//       {value.length > 0 && (
//         <TouchableOpacity
//           onPress={() => onChangeText('')}
//           hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
//           style={{ marginRight: 6 }}
//         >
//           <Ionicons
//             name="close-circle"
//             size={17}
//             color="#9CA3AF"
//           />
//         </TouchableOpacity>
//       )}

//       <TouchableOpacity onPress={handleVoice} style={s.mic}>
//         <Ionicons
//           name="mic-outline"
//           size={17}
//           color="#9CA3AF"
//         />
//       </TouchableOpacity>
//     </View>
//   );
// };

// const s = StyleSheet.create({
//   container: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: '#FFF',
//     borderRadius: 14,
//     paddingHorizontal: 12,
//     height: 46,
//     flex: 1,
//     marginTop: 30,
//   },

//   input: {
//     flex: 1,
//     fontSize: 14,
//     color: '#111827',
//     paddingVertical: 0,
//   },

//   mic: {
//     padding: 4,
//   },
// });

// export default SearchBar;
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
    ExpoSpeechRecognitionModule,
    useSpeechRecognitionEvent,
} from 'expo-speech-recognition';
import React, { useEffect, useRef, useState } from 'react';
import {
    Animated,
    FlatList,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

interface Props {
  value: string;
  onChangeText: (t: string) => void;
  placeholder?: string;
}

const HISTORY_KEY = 'voice_search_history';

const SearchBar: React.FC<Props> = ({
  value,
  onChangeText,
  placeholder = 'Search product',
}) => {
  const [isListening, setIsListening] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [permissionGranted, setPermissionGranted] = useState<boolean | null>(null);

  const pulseAnim = useRef(new Animated.Value(1)).current;
  const pulseLoop = useRef<Animated.CompositeAnimation | null>(null);

  // ── On mount: load history + request permission ───────────────────────────
  useEffect(() => {
    loadHistory();
    requestPermissionOnMount();
  }, []);

  const requestPermissionOnMount = async () => {
    try {
      const result = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      setPermissionGranted(result.granted);
    } catch (e) {
      setPermissionGranted(false);
    }
  };

  // ── Speech events ─────────────────────────────────────────────────────────
  useSpeechRecognitionEvent('start', () => {
    setIsListening(true);
    startPulse();
  });

  useSpeechRecognitionEvent('end', () => {
    setIsListening(false);
    stopPulse();
  });

  useSpeechRecognitionEvent('result', (event) => {
    const spoken = event.results?.[0]?.transcript;
    if (spoken) {
      onChangeText(spoken);
      if (event.isFinal) {
        saveToHistory(spoken);
      }
    }
  });

  useSpeechRecognitionEvent('error', (event) => {
    console.log('Speech error:', event.error);
    setIsListening(false);
    stopPulse();
  });

  // ── Pulse animation ───────────────────────────────────────────────────────
  const startPulse = () => {
    pulseLoop.current = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.6,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ])
    );
    pulseLoop.current.start();
  };

  const stopPulse = () => {
    pulseLoop.current?.stop();
    Animated.timing(pulseAnim, {
      toValue: 1,
      duration: 150,
      useNativeDriver: true,
    }).start();
  };

  // ── AsyncStorage helpers ──────────────────────────────────────────────────
  const loadHistory = async () => {
    try {
      const raw = await AsyncStorage.getItem(HISTORY_KEY);
      if (raw) setHistory(JSON.parse(raw));
    } catch (_) {}
  };

  const saveToHistory = async (text: string) => {
    try {
      const raw = await AsyncStorage.getItem(HISTORY_KEY);
      const existing: string[] = raw ? JSON.parse(raw) : [];
      const updated = [text, ...existing.filter(h => h !== text)].slice(0, 10);
      await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
      setHistory(updated);
    } catch (_) {}
  };

  const clearHistory = async () => {
    try {
      await AsyncStorage.removeItem(HISTORY_KEY);
      setHistory([]);
      setShowHistory(false);
    } catch (_) {}
  };

  // ── Mic press handler ─────────────────────────────────────────────────────
  const handleMicPress = async () => {
    if (isListening) {
      ExpoSpeechRecognitionModule.stop();
      return;
    }

    // Re-request if not granted yet
    if (!permissionGranted) {
      const result = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      setPermissionGranted(result.granted);
      if (!result.granted) return;
    }

    setShowHistory(false);
    ExpoSpeechRecognitionModule.start({
      lang: 'en-IN',           // Indian English
      interimResults: true,
      continuous: false,
    });
  };

  // ── Input handlers ────────────────────────────────────────────────────────
  const handleInputFocus = () => {
    if (history.length > 0) setShowHistory(true);
  };

  const handleInputBlur = () => {
    setTimeout(() => setShowHistory(false), 200);
  };

  const handleHistorySelect = (item: string) => {
    onChangeText(item);
    setShowHistory(false);
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <View style={s.wrapper}>
      {/* Search bar row */}
      <View style={s.container}>
        <Ionicons
          name="search-outline"
          size={17}
          color="#9CA3AF"
          style={{ marginRight: 8 }}
        />

        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#9CA3AF"
          style={s.input}
          returnKeyType="search"
          autoCapitalize="none"
          autoCorrect={false}
          onFocus={handleInputFocus}
          onBlur={handleInputBlur}
          onSubmitEditing={() => {
            if (value.trim()) saveToHistory(value.trim());
          }}
        />

        {value.length > 0 && (
          <TouchableOpacity
            onPress={() => onChangeText('')}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            style={{ marginRight: 6 }}
          >
            <Ionicons name="close-circle" size={17} color="#9CA3AF" />
          </TouchableOpacity>
        )}

        {/* Mic button */}
        <TouchableOpacity onPress={handleMicPress} style={s.micBtn}>
          <Animated.View
            style={[
              s.micRipple,
              isListening && s.micRippleActive,
              { transform: [{ scale: pulseAnim }] },
            ]}
          />
          <Ionicons
            name={isListening ? 'mic' : 'mic-outline'}
            size={18}
            color={isListening ? '#EF4444' : '#9CA3AF'}
          />
        </TouchableOpacity>
      </View>

      {/* Listening indicator */}
      {isListening && (
        <View style={s.listeningRow}>
          <Ionicons name="radio-outline" size={12} color="#EF4444" />
          <Text style={s.listeningText}>Sun raha hoon... boliye</Text>
        </View>
      )}

      {/* Permission denied message */}
      {permissionGranted === false && (
        <Text style={s.permissionText}>
          🎤 Mic permission denied — Settings mein jaake allow karo
        </Text>
      )}

      {/* History dropdown */}
      {showHistory && history.length > 0 && (
        <View style={s.historyBox}>
          <View style={s.historyHeader}>
            <Text style={s.historyTitle}>🕑 Pichli Searches</Text>
            <TouchableOpacity onPress={clearHistory}>
              <Text style={s.clearBtn}>Saaf karo</Text>
            </TouchableOpacity>
          </View>

          <FlatList
            data={history}
            keyExtractor={(item, i) => `${item}-${i}`}
            scrollEnabled={false}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={s.historyItem}
                onPress={() => handleHistorySelect(item)}
              >
                <Ionicons
                  name="time-outline"
                  size={14}
                  color="#9CA3AF"
                  style={{ marginRight: 8 }}
                />
                <Text style={s.historyItemText} numberOfLines={1}>
                  {item}
                </Text>
              </TouchableOpacity>
            )}
            keyboardShouldPersistTaps="handled"
          />
        </View>
      )}
    </View>
  );
};

const s = StyleSheet.create({
  wrapper: {
    flex: 1,
    marginTop: 30,
    zIndex: 999,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 46,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: '#111827',
    paddingVertical: 0,
  },
  micBtn: {
    padding: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  micRipple: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'transparent',
  },
  micRippleActive: {
    backgroundColor: 'rgba(239,68,68,0.15)',
  },
  listeningRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 5,
    marginLeft: 4,
  },
  listeningText: {
    fontSize: 12,
    color: '#EF4444',
    fontStyle: 'italic',
  },
  permissionText: {
    fontSize: 11,
    color: '#F59E0B',
    marginTop: 4,
    marginLeft: 4,
  },
  historyBox: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    marginTop: 6,
    paddingVertical: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 5,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  historyTitle: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '600',
  },
  clearBtn: {
    fontSize: 12,
    color: '#EF4444',
    fontWeight: '500',
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  historyItemText: {
    fontSize: 13,
    color: '#374151',
    flex: 1,
  },
});

export default SearchBar;