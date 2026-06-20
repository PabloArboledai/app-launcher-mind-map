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
import { useStore, Automation, AutomationAction } from '@/lib/store';
import { generateId } from '@/lib/launcher';
import { useColors } from '@/hooks/use-colors';

const ACTION_TYPES = [
  { value: 'open_app', label: 'Abrir App', icon: 'launch', desc: 'Abre una app con una cuenta específica' },
  { value: 'open_url', label: 'Abrir URL', icon: 'link', desc: 'Abre una URL en el navegador' },
  { value: 'delay', label: 'Esperar', icon: 'timer', desc: 'Pausa antes de la siguiente acción' },
  { value: 'switch_account', label: 'Cambiar Cuenta', icon: 'swap-horiz', desc: 'Abre Multiple Accounts' },
] as const;

export default function AddAutomationScreen() {
  const { nodeId } = useLocalSearchParams<{ nodeId?: string }>();
  const { state, dispatch } = useStore();
  const colors = useColors();

  const [name, setName] = useState('');
  const [actions, setActions] = useState<AutomationAction[]>([]);
  const [selectedNodeId, setSelectedNodeId] = useState(nodeId);

  const addAction = (type: AutomationAction['type']) => {
    const newAction: AutomationAction = {
      id: generateId(),
      type,
      accountId: type === 'open_app' ? state.accounts[0]?.id : undefined,
      url: type === 'open_url' ? 'https://' : undefined,
      delayMs: type === 'delay' ? 1000 : undefined,
    };
    setActions(prev => [...prev, newAction]);
  };

  const removeAction = (id: string) => {
    setActions(prev => prev.filter(a => a.id !== id));
  };

  const updateAction = (id: string, updates: Partial<AutomationAction>) => {
    setActions(prev => prev.map(a => a.id === id ? { ...a, ...updates } : a));
  };

  const handleSave = () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Ingresa un nombre para la automatización.');
      return;
    }
    if (actions.length === 0) {
      Alert.alert('Error', 'Agrega al menos una acción.');
      return;
    }

    const newAutomation: Automation = {
      id: generateId(),
      name: name.trim(),
      nodeId: selectedNodeId,
      actions,
      isActive: true,
      runCount: 0,
      createdAt: Date.now(),
    };

    dispatch({ type: 'ADD_AUTOMATION', payload: newAutomation });

    // Link to node if selected
    if (selectedNodeId) {
      dispatch({
        type: 'UPDATE_NODE',
        payload: { id: selectedNodeId, updates: { automationId: newAutomation.id } },
      });
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  };

  const getActionLabel = (action: AutomationAction) => {
    switch (action.type) {
      case 'open_app': {
        const acc = state.accounts.find(a => a.id === action.accountId);
        return acc ? `${acc.appName} - ${acc.accountName}` : 'Seleccionar cuenta';
      }
      case 'open_url': return action.url || 'URL no definida';
      case 'delay': return `Esperar ${(action.delayMs || 1000) / 1000}s`;
      case 'switch_account': return 'Abrir Multiple Accounts';
      default: return 'Acción';
    }
  };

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
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>Nueva Automatización</Text>
          <TouchableOpacity onPress={handleSave}>
            <Text style={[styles.saveBtn, { color: colors.primary }]}>Guardar</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content}>
          <Text style={[styles.label, { color: colors.muted }]}>NOMBRE</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.surface, color: colors.foreground, borderColor: colors.border }]}
            placeholder="Ej: Abrir WhatsApp Trabajo"
            placeholderTextColor={colors.muted}
            value={name}
            onChangeText={setName}
            returnKeyType="done"
          />

          {/* Link to node */}
          <Text style={[styles.label, { color: colors.muted }]}>NODO DEL MAPA (OPCIONAL)</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 4 }}>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TouchableOpacity
                style={[
                  styles.nodeChip,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                  !selectedNodeId && { borderColor: colors.primary, backgroundColor: colors.primary + '15' },
                ]}
                onPress={() => setSelectedNodeId(undefined)}
              >
                <Text style={[styles.nodeChipText, { color: !selectedNodeId ? colors.primary : colors.muted }]}>
                  Sin nodo
                </Text>
              </TouchableOpacity>
              {state.nodes.map(n => (
                <TouchableOpacity
                  key={n.id}
                  style={[
                    styles.nodeChip,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                    selectedNodeId === n.id && { borderColor: n.color, backgroundColor: n.color + '20' },
                  ]}
                  onPress={() => setSelectedNodeId(n.id)}
                >
                  <View style={[styles.nodeChipDot, { backgroundColor: n.color }]} />
                  <Text style={[styles.nodeChipText, { color: selectedNodeId === n.id ? n.color : colors.muted }]}>
                    {n.label.replace('\n', ' ')}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>

          {/* Actions list */}
          <Text style={[styles.label, { color: colors.muted }]}>ACCIONES EN SECUENCIA</Text>

          {actions.map((action, idx) => (
            <View
              key={action.id}
              style={[styles.actionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
            >
              <View style={styles.actionHeader}>
                <View style={[styles.actionStep, { backgroundColor: colors.primary }]}>
                  <Text style={styles.actionStepText}>{idx + 1}</Text>
                </View>
                <Text style={[styles.actionType, { color: colors.foreground }]}>
                  {ACTION_TYPES.find(t => t.value === action.type)?.label}
                </Text>
                <TouchableOpacity onPress={() => removeAction(action.id)}>
                  <MaterialIcons name="close" size={18} color={colors.error} />
                </TouchableOpacity>
              </View>

              {action.type === 'open_app' && (
                <View style={styles.actionBody}>
                  <Text style={[styles.actionBodyLabel, { color: colors.muted }]}>Cuenta:</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <View style={{ flexDirection: 'row', gap: 6 }}>
                      {state.accounts.map(acc => (
                        <TouchableOpacity
                          key={acc.id}
                          style={[
                            styles.accountChip,
                            { backgroundColor: colors.border },
                            action.accountId === acc.id && { backgroundColor: acc.iconColor },
                          ]}
                          onPress={() => updateAction(action.id, { accountId: acc.id })}
                        >
                          <Text style={[styles.accountChipText, { color: action.accountId === acc.id ? '#FFF' : colors.foreground }]}>
                            {acc.accountName}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </ScrollView>
                </View>
              )}

              {action.type === 'open_url' && (
                <TextInput
                  style={[styles.actionInput, { backgroundColor: colors.background, color: colors.foreground, borderColor: colors.border }]}
                  value={action.url}
                  onChangeText={v => updateAction(action.id, { url: v })}
                  placeholder="https://..."
                  placeholderTextColor={colors.muted}
                  keyboardType="url"
                  autoCapitalize="none"
                />
              )}

              {action.type === 'delay' && (
                <View style={styles.actionBody}>
                  <Text style={[styles.actionBodyLabel, { color: colors.muted }]}>Segundos:</Text>
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    {[0.5, 1, 2, 3, 5].map(s => (
                      <TouchableOpacity
                        key={s}
                        style={[
                          styles.delayChip,
                          { backgroundColor: colors.border },
                          action.delayMs === s * 1000 && { backgroundColor: colors.primary },
                        ]}
                        onPress={() => updateAction(action.id, { delayMs: s * 1000 })}
                      >
                        <Text style={[styles.delayChipText, { color: action.delayMs === s * 1000 ? '#FFF' : colors.foreground }]}>
                          {s}s
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}
            </View>
          ))}

          {/* Add action buttons */}
          <Text style={[styles.label, { color: colors.muted }]}>AGREGAR ACCIÓN</Text>
          <View style={styles.actionTypeGrid}>
            {ACTION_TYPES.map(t => (
              <TouchableOpacity
                key={t.value}
                style={[styles.actionTypeBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
                onPress={() => addAction(t.value)}
              >
                <MaterialIcons name={t.icon as any} size={22} color={colors.primary} />
                <Text style={[styles.actionTypeBtnLabel, { color: colors.foreground }]}>{t.label}</Text>
                <Text style={[styles.actionTypeBtnDesc, { color: colors.muted }]}>{t.desc}</Text>
              </TouchableOpacity>
            ))}
          </View>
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
  nodeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  nodeChipDot: { width: 8, height: 8, borderRadius: 4 },
  nodeChipText: { fontSize: 13, fontWeight: '600' },
  actionCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    marginBottom: 8,
  },
  actionHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  actionStep: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionStepText: { color: '#FFF', fontSize: 12, fontWeight: '700' },
  actionType: { flex: 1, fontSize: 15, fontWeight: '600' },
  actionBody: { gap: 8 },
  actionBodyLabel: { fontSize: 12, fontWeight: '600' },
  actionInput: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
  },
  accountChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
  },
  accountChipText: { fontSize: 13, fontWeight: '600' },
  delayChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  delayChipText: { fontSize: 13, fontWeight: '600' },
  actionTypeGrid: { gap: 8 },
  actionTypeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  actionTypeBtnLabel: { fontSize: 15, fontWeight: '600', flex: 1 },
  actionTypeBtnDesc: { fontSize: 12 },
});
