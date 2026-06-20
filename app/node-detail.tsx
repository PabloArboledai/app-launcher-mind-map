import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { ScreenContainer } from '@/components/screen-container';
import { useStore } from '@/lib/store';
import { useColors } from '@/hooks/use-colors';

const NODE_COLORS = [
  '#4F46E5', '#7C3AED', '#EC4899', '#EF4444',
  '#F59E0B', '#10B981', '#06B6D4', '#3B82F6',
  '#25D366', '#2AABEE', '#D9272E', '#FF6600',
];

export default function NodeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, dispatch } = useStore();
  const colors = useColors();

  const node = state.nodes.find(n => n.id === id);

  const [label, setLabel] = useState(node?.label || '');
  const [selectedColor, setSelectedColor] = useState(node?.color || NODE_COLORS[0]);
  const [selectedAccountId, setSelectedAccountId] = useState(node?.accountId);
  const [url, setUrl] = useState(node?.url || '');

  if (!node) {
    return (
      <ScreenContainer>
        <Text style={{ color: 'red', padding: 20 }}>Nodo no encontrado</Text>
      </ScreenContainer>
    );
  }

  const handleSave = () => {
    if (!label.trim()) {
      Alert.alert('Error', 'Ingresa un nombre para el nodo.');
      return;
    }
    dispatch({
      type: 'UPDATE_NODE',
      payload: {
        id: node.id,
        updates: {
          label: label.trim(),
          color: selectedColor,
          accountId: selectedAccountId,
          url: node.type === 'link' ? url : undefined,
        },
      },
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  };

  const handleDelete = () => {
    Alert.alert(
      'Eliminar nodo',
      `¿Eliminar "${node.label.replace('\n', ' ')}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => {
            dispatch({ type: 'DELETE_NODE', payload: node.id });
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            router.back();
          },
        },
      ]
    );
  };

  const accountsByApp = state.accounts.reduce<Record<string, typeof state.accounts>>((acc, a) => {
    if (!acc[a.appName]) acc[a.appName] = [];
    acc[a.appName].push(a);
    return acc;
  }, {});

  return (
    <ScreenContainer edges={['top', 'left', 'right', 'bottom']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <TouchableOpacity onPress={() => router.back()}>
            <MaterialIcons name="close" size={24} color={colors.muted} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>Editar Nodo</Text>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <TouchableOpacity onPress={handleDelete}>
              <MaterialIcons name="delete" size={22} color={colors.error} />
            </TouchableOpacity>
            <TouchableOpacity onPress={handleSave}>
              <Text style={[styles.saveBtn, { color: colors.primary }]}>Guardar</Text>
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content}>
          {/* Preview */}
          <View style={styles.previewContainer}>
            <View style={[styles.nodePreview, { backgroundColor: selectedColor }]}>
              <MaterialIcons name={node.iconName as any || 'apps'} size={32} color="#FFFFFF" />
              <Text style={styles.nodePreviewLabel} numberOfLines={2}>{label || 'Nodo'}</Text>
            </View>
          </View>

          <Text style={[styles.label, { color: colors.muted }]}>NOMBRE</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.surface, color: colors.foreground, borderColor: colors.border }]}
            value={label}
            onChangeText={setLabel}
            returnKeyType="done"
          />

          <Text style={[styles.label, { color: colors.muted }]}>COLOR</Text>
          <View style={styles.colorRow}>
            {NODE_COLORS.map(c => (
              <TouchableOpacity
                key={c}
                style={[
                  styles.colorDot,
                  { backgroundColor: c },
                  selectedColor === c && styles.colorDotSelected,
                ]}
                onPress={() => setSelectedColor(c)}
              >
                {selectedColor === c && (
                  <MaterialIcons name="check" size={14} color="#FFFFFF" />
                )}
              </TouchableOpacity>
            ))}
          </View>

          {node.type === 'app' && (
            <>
              <Text style={[styles.label, { color: colors.muted }]}>CUENTA ASOCIADA</Text>
              {Object.entries(accountsByApp).map(([appName, accounts]) => (
                <View key={appName} style={{ marginBottom: 8 }}>
                  <Text style={[styles.appGroupTitle, { color: colors.foreground }]}>{appName}</Text>
                  {accounts.map(acc => (
                    <TouchableOpacity
                      key={acc.id}
                      style={[
                        styles.accountItem,
                        { backgroundColor: colors.surface, borderColor: colors.border },
                        selectedAccountId === acc.id && { borderColor: colors.primary, backgroundColor: colors.primary + '15' },
                      ]}
                      onPress={() => setSelectedAccountId(acc.id === selectedAccountId ? undefined : acc.id)}
                    >
                      <View style={[styles.accountDot, { backgroundColor: acc.iconColor }]} />
                      <Text style={[styles.accountName, { color: colors.foreground }]}>{acc.accountName}</Text>
                      {selectedAccountId === acc.id && (
                        <MaterialIcons name="check-circle" size={18} color={colors.primary} />
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              ))}
            </>
          )}

          {node.type === 'link' && (
            <>
              <Text style={[styles.label, { color: colors.muted }]}>URL</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.surface, color: colors.foreground, borderColor: colors.border }]}
                value={url}
                onChangeText={setUrl}
                keyboardType="url"
                autoCapitalize="none"
                returnKeyType="done"
              />
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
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
  saveBtn: { fontSize: 16, fontWeight: '600' },
  content: { padding: 16, paddingBottom: 40 },
  previewContainer: { alignItems: 'center', marginBottom: 24 },
  nodePreview: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  nodePreviewLabel: { color: '#FFFFFF', fontSize: 9, fontWeight: '700', textAlign: 'center', marginTop: 2 },
  label: { fontSize: 11, fontWeight: '700', letterSpacing: 0.8, marginBottom: 8, marginTop: 20 },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
  colorRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  colorDot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorDotSelected: {
    borderWidth: 3,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  appGroupTitle: { fontSize: 13, fontWeight: '600', marginBottom: 6 },
  accountItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 6,
  },
  accountDot: { width: 12, height: 12, borderRadius: 6 },
  accountName: { flex: 1, fontSize: 15 },
});
