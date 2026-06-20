import React, { useState } from 'react';
import {
  Alert,
  FlatList,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { ScreenContainer } from '@/components/screen-container';
import { useStore, MindMapNode, MiroBoard } from '@/lib/store';
import { generateId } from '@/lib/launcher';
import { useColors } from '@/hooks/use-colors';

const MIRO_CLIENT_ID = 'YOUR_MIRO_CLIENT_ID'; // User must configure

export default function MiroSyncScreen() {
  const { state, dispatch } = useStore();
  const colors = useColors();

  const [token, setToken] = useState(state.miroToken || '');
  const [isLoading, setIsLoading] = useState(false);
  const [boards, setBoards] = useState<MiroBoard[]>(state.miroBoards);
  const [selectedBoardId, setSelectedBoardId] = useState(state.selectedBoardId);

  const handleSaveToken = () => {
    if (!token.trim()) {
      Alert.alert('Error', 'Ingresa tu token de acceso de Miro.');
      return;
    }
    dispatch({ type: 'SET_MIRO_TOKEN', payload: token.trim() });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert('Token guardado', 'Tu token de Miro ha sido guardado correctamente.');
  };

  const handleFetchBoards = async () => {
    const t = token.trim() || state.miroToken;
    if (!t) {
      Alert.alert('Error', 'Primero guarda tu token de Miro.');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('https://api.miro.com/v2/boards?limit=20', {
        headers: {
          Authorization: `Bearer ${t}`,
          Accept: 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      const fetchedBoards: MiroBoard[] = (data.data || []).map((b: any) => ({
        id: b.id,
        name: b.name,
        viewLink: b.viewLink || '',
      }));

      setBoards(fetchedBoards);
      dispatch({ type: 'SET_MIRO_BOARDS', payload: fetchedBoards });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (e: any) {
      Alert.alert('Error al conectar con Miro', e.message || 'Verifica tu token.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleImportBoard = async (board: MiroBoard) => {
    const t = token.trim() || state.miroToken;
    if (!t) return;

    setIsLoading(true);
    setSelectedBoardId(board.id);
    dispatch({ type: 'SET_SELECTED_BOARD', payload: board.id });

    try {
      const response = await fetch(
        `https://api.miro.com/v2/boards/${board.id}/items?limit=50`,
        {
          headers: {
            Authorization: `Bearer ${t}`,
            Accept: 'application/json',
          },
        }
      );

      if (!response.ok) throw new Error(`Error ${response.status}`);

      const data = await response.json();
      const items = data.data || [];

      let importedCount = 0;
      for (const item of items) {
        if (item.type === 'sticky_note' || item.type === 'card' || item.type === 'text') {
          const text = item.data?.content || item.data?.title || 'Nodo Miro';
          const cleanText = text.replace(/<[^>]*>/g, '').trim().substring(0, 30);

          if (!cleanText) continue;

          const newNode: MindMapNode = {
            id: generateId(),
            label: cleanText,
            x: (item.position?.x || 0) / 10,
            y: (item.position?.y || 0) / 10,
            color: item.style?.fillColor || '#4F46E5',
            iconName: 'sticky-note-2' as any,
            type: 'note',
            connections: [],
            createdAt: Date.now(),
          };

          dispatch({ type: 'ADD_NODE', payload: newNode });
          importedCount++;
        }
      }

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert(
        'Importación completada',
        `Se importaron ${importedCount} elementos desde "${board.name}".`
      );
    } catch (e: any) {
      Alert.alert('Error al importar', e.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenMiroTokenPage = () => {
    Linking.openURL('https://developers.miro.com/docs/rest-api-build-your-first-hello-world-app');
  };

  return (
    <ScreenContainer edges={['top', 'left', 'right', 'bottom']}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()}>
          <MaterialIcons name="close" size={24} color={colors.muted} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Sincronizar con Miro</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content}>
        {/* Miro logo/banner */}
        <View style={[styles.miroBanner, { backgroundColor: '#FFD02F20' }]}>
          <Text style={styles.miroEmoji}>🟡</Text>
          <View style={{ flex: 1 }}>
            <Text style={[styles.miroTitle, { color: colors.foreground }]}>Miro Integration</Text>
            <Text style={[styles.miroSubtitle, { color: colors.muted }]}>
              Importa tu tablero de Miro al mapa mental
            </Text>
          </View>
        </View>

        {/* Token input */}
        <Text style={[styles.label, { color: colors.muted }]}>TOKEN DE ACCESO DE MIRO</Text>
        <TextInput
          style={[styles.input, { backgroundColor: colors.surface, color: colors.foreground, borderColor: colors.border }]}
          placeholder="eyJhbGciOiJSUzI1NiJ9..."
          placeholderTextColor={colors.muted}
          value={token}
          onChangeText={setToken}
          secureTextEntry
          autoCapitalize="none"
          returnKeyType="done"
        />

        <TouchableOpacity
          style={[styles.helpLink]}
          onPress={handleOpenMiroTokenPage}
        >
          <MaterialIcons name="help" size={14} color={colors.primary} />
          <Text style={[styles.helpText, { color: colors.primary }]}>
            ¿Cómo obtener mi token de Miro?
          </Text>
        </TouchableOpacity>

        <View style={styles.btnRow}>
          <TouchableOpacity
            style={[styles.btn, { backgroundColor: colors.surface, borderColor: colors.border, flex: 1 }]}
            onPress={handleSaveToken}
          >
            <MaterialIcons name="save" size={18} color={colors.primary} />
            <Text style={[styles.btnText, { color: colors.primary }]}>Guardar token</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.btn, { backgroundColor: colors.primary, flex: 1 }]}
            onPress={handleFetchBoards}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <MaterialIcons name="search" size={18} color="#FFFFFF" />
            )}
            <Text style={[styles.btnText, { color: '#FFFFFF' }]}>Ver tableros</Text>
          </TouchableOpacity>
        </View>

        {/* Boards list */}
        {boards.length > 0 && (
          <>
            <Text style={[styles.label, { color: colors.muted }]}>TUS TABLEROS DE MIRO</Text>
            {boards.map(board => (
              <View
                key={board.id}
                style={[
                  styles.boardItem,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                  selectedBoardId === board.id && { borderColor: colors.primary },
                ]}
              >
                <View style={styles.boardInfo}>
                  <MaterialIcons name="dashboard" size={20} color={colors.primary} />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.boardName, { color: colors.foreground }]}>{board.name}</Text>
                    {board.lastSyncAt && (
                      <Text style={[styles.boardSync, { color: colors.muted }]}>
                        Última sync: {new Date(board.lastSyncAt).toLocaleDateString()}
                      </Text>
                    )}
                  </View>
                </View>
                <TouchableOpacity
                  style={[styles.importBtn, { backgroundColor: colors.primary }]}
                  onPress={() => handleImportBoard(board)}
                  disabled={isLoading}
                >
                  <Text style={styles.importBtnText}>Importar</Text>
                </TouchableOpacity>
              </View>
            ))}
          </>
        )}

        {/* Instructions */}
        <View style={[styles.infoBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.infoTitle, { color: colors.foreground }]}>📋 Instrucciones</Text>
          <Text style={[styles.infoText, { color: colors.muted }]}>
            1. Ve a miro.com → Configuración → Apps y tokens{'\n'}
            2. Crea un nuevo token de acceso personal{'\n'}
            3. Copia el token y pégalo arriba{'\n'}
            4. Toca "Ver tableros" para listar tus tableros{'\n'}
            5. Toca "Importar" en el tablero que deseas{'\n'}
            6. Los elementos aparecerán en tu mapa mental
          </Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  headerTitle: { fontSize: 17, fontWeight: '700' },
  content: { padding: 16, paddingBottom: 40 },
  miroBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  miroEmoji: { fontSize: 32 },
  miroTitle: { fontSize: 18, fontWeight: '700' },
  miroSubtitle: { fontSize: 13, marginTop: 2 },
  label: { fontSize: 11, fontWeight: '700', letterSpacing: 0.8, marginBottom: 8, marginTop: 20 },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    fontFamily: 'monospace',
  },
  helpLink: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 8 },
  helpText: { fontSize: 13 },
  btnRow: { flexDirection: 'row', gap: 10, marginTop: 16 },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  btnText: { fontSize: 14, fontWeight: '600' },
  boardItem: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    marginBottom: 8,
  },
  boardInfo: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  boardName: { fontSize: 15, fontWeight: '600' },
  boardSync: { fontSize: 12, marginTop: 2 },
  importBtn: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignSelf: 'flex-end',
  },
  importBtnText: { color: '#FFFFFF', fontWeight: '600', fontSize: 14 },
  infoBox: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    marginTop: 20,
  },
  infoTitle: { fontSize: 15, fontWeight: '700', marginBottom: 8 },
  infoText: { fontSize: 13, lineHeight: 22 },
});
