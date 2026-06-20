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
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { ScreenContainer } from '@/components/screen-container';
import { useStore, MindMapNode, AppAccount } from '@/lib/store';
import { generateId, APP_LIST } from '@/lib/launcher';
import { useColors } from '@/hooks/use-colors';

const NODE_COLORS = [
  '#4F46E5', '#7C3AED', '#EC4899', '#EF4444',
  '#F59E0B', '#10B981', '#06B6D4', '#3B82F6',
  '#25D366', '#2AABEE', '#D9272E', '#FF6600',
];

const NODE_TYPES = [
  { value: 'app', label: 'App', icon: 'apps' },
  { value: 'group', label: 'Grupo', icon: 'folder' },
  { value: 'note', label: 'Nota', icon: 'description' },
  { value: 'link', label: 'Enlace', icon: 'link' },
] as const;

export default function AddNodeScreen() {
  const { state, dispatch } = useStore();
  const colors = useColors();

  const [label, setLabel] = useState('');
  const [type, setType] = useState<'app' | 'group' | 'note' | 'link'>('app');
  const [selectedColor, setSelectedColor] = useState(NODE_COLORS[0]);
  const [selectedAccountId, setSelectedAccountId] = useState<string | undefined>();
  const [url, setUrl] = useState('');

  const handleSave = () => {
    if (!label.trim()) {
      Alert.alert('Error', 'Ingresa un nombre para el nodo.');
      return;
    }

    const account = state.accounts.find(a => a.id === selectedAccountId);
    const appInfo = account ? APP_LIST.find(a => a.androidPackage === account.appPackage) : null;

    const newNode: MindMapNode = {
      id: generateId(),
      label: label.trim(),
      x: Math.random() * 200 - 100,
      y: Math.random() * 200 - 100,
      color: selectedColor,
      iconName: appInfo?.iconName || (type === 'group' ? 'folder' : type === 'note' ? 'description' : type === 'link' ? 'link' : 'apps'),
      accountId: selectedAccountId,
      type,
      url: type === 'link' ? url : undefined,
      connections: [],
      createdAt: Date.now(),
    };

    dispatch({ type: 'ADD_NODE', payload: newNode });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  };

  const accountsByApp = state.accounts.reduce<Record<string, AppAccount[]>>((acc, a) => {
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
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>Agregar Nodo</Text>
          <TouchableOpacity onPress={handleSave}>
            <Text style={[styles.saveBtn, { color: colors.primary }]}>Guardar</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content}>
          <Text style={[styles.label, { color: colors.muted }]}>NOMBRE DEL NODO</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.surface, color: colors.foreground, borderColor: colors.border }]}
            placeholder="Ej: WhatsApp Trabajo"
            placeholderTextColor={colors.muted}
            value={label}
            onChangeText={setLabel}
            returnKeyType="done"
          />

          <Text style={[styles.label, { color: colors.muted }]}>TIPO DE NODO</Text>
          <View style={styles.typeRow}>
            {NODE_TYPES.map(t => (
              <TouchableOpacity
                key={t.value}
                style={[
                  styles.typeBtn,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                  type === t.value && { backgroundColor: colors.primary, borderColor: colors.primary },
                ]}
                onPress={() => setType(t.value)}
              >
                <MaterialIcons
                  name={t.icon as any}
                  size={20}
                  color={type === t.value ? '#FFFFFF' : colors.muted}
                />
                <Text style={[styles.typeBtnText, { color: type === t.value ? '#FFFFFF' : colors.muted }]}>
                  {t.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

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

          {type === 'app' && (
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
              {state.accounts.length === 0 && (
                <TouchableOpacity
                  style={[styles.addAccountBtn, { borderColor: colors.primary }]}
                  onPress={() => router.push('/add-account' as any)}
                >
                  <MaterialIcons name="add" size={18} color={colors.primary} />
                  <Text style={[styles.addAccountText, { color: colors.primary }]}>Agregar cuenta primero</Text>
                </TouchableOpacity>
              )}
            </>
          )}

          {type === 'link' && (
            <>
              <Text style={[styles.label, { color: colors.muted }]}>URL</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.surface, color: colors.foreground, borderColor: colors.border }]}
                placeholder="https://..."
                placeholderTextColor={colors.muted}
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
  label: { fontSize: 11, fontWeight: '700', letterSpacing: 0.8, marginBottom: 8, marginTop: 20 },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
  typeRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  typeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  typeBtnText: { fontSize: 14, fontWeight: '600' },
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
  addAccountBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 14,
    borderRadius: 10,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    justifyContent: 'center',
  },
  addAccountText: { fontSize: 14, fontWeight: '600' },
});
