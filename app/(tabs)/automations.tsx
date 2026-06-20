import React from 'react';
import {
  Alert,
  FlatList,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { ScreenContainer } from '@/components/screen-container';
import { useStore, Automation } from '@/lib/store';
import { runAutomation } from '@/lib/launcher';
import { useColors } from '@/hooks/use-colors';

const ACTION_ICONS: Record<string, string> = {
  open_app: 'launch',
  open_url: 'link',
  delay: 'timer',
  switch_account: 'swap-horiz',
  send_message: 'message',
};

export default function AutomationsScreen() {
  const { state, dispatch } = useStore();
  const colors = useColors();

  const handleToggle = (automation: Automation) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    dispatch({
      type: 'UPDATE_AUTOMATION',
      payload: { id: automation.id, updates: { isActive: !automation.isActive } },
    });
  };

  const handleDelete = (automation: Automation) => {
    Alert.alert(
      'Eliminar automatización',
      `¿Eliminar "${automation.name}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => {
            dispatch({ type: 'DELETE_AUTOMATION', payload: automation.id });
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          },
        },
      ]
    );
  };

  const handleRun = async (automation: Automation) => {
    if (!automation.isActive) {
      Alert.alert('Automatización inactiva', 'Activa la automatización primero.');
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const result = await runAutomation(automation, state.accounts);
    dispatch({ type: 'INCREMENT_RUN', payload: automation.id });
    if (!result.success) {
      Alert.alert('Error', result.error || 'No se pudo ejecutar la automatización.');
    }
  };

  const getNodeName = (nodeId?: string) => {
    if (!nodeId) return null;
    const node = state.nodes.find(n => n.id === nodeId);
    return node?.label.replace('\n', ' ');
  };

  const getActionSummary = (automation: Automation) => {
    return automation.actions.map(a => {
      switch (a.type) {
        case 'open_app': {
          const acc = state.accounts.find(ac => ac.id === a.accountId);
          return acc ? `${acc.appName} (${acc.accountName})` : 'App';
        }
        case 'open_url': return a.url?.substring(0, 25) || 'URL';
        case 'delay': return `⏱ ${(a.delayMs || 1000) / 1000}s`;
        case 'switch_account': return 'Multiple Accounts';
        default: return a.type;
      }
    }).join(' → ');
  };

  return (
    <ScreenContainer containerClassName="bg-background" edges={['top', 'left', 'right']}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>⚡ Automatizaciones</Text>
        <TouchableOpacity
          style={[styles.addBtn, { backgroundColor: colors.primary }]}
          onPress={() => router.push('/add-automation' as any)}
        >
          <MaterialIcons name="add" size={20} color="#FFFFFF" />
          <Text style={styles.addBtnText}>Nueva</Text>
        </TouchableOpacity>
      </View>

      {state.automations.length === 0 ? (
        <View style={styles.emptyState}>
          <MaterialIcons name="bolt" size={64} color={colors.border} />
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>Sin automatizaciones</Text>
          <Text style={[styles.emptySubtitle, { color: colors.muted }]}>
            Crea secuencias de acciones para lanzar apps automáticamente desde el mapa mental
          </Text>
          <TouchableOpacity
            style={[styles.emptyBtn, { backgroundColor: colors.primary }]}
            onPress={() => router.push('/add-automation' as any)}
          >
            <MaterialIcons name="add" size={18} color="#FFFFFF" />
            <Text style={styles.emptyBtnText}>Crear automatización</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={state.automations}
          keyExtractor={a => a.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item: automation }) => {
            const nodeName = getNodeName(automation.nodeId);
            return (
              <View
                style={[
                  styles.automationCard,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                  !automation.isActive && { opacity: 0.6 },
                ]}
              >
                {/* Top row */}
                <View style={styles.cardTop}>
                  <View style={[styles.statusDot, { backgroundColor: automation.isActive ? colors.success : colors.muted }]} />
                  <Text style={[styles.automationName, { color: colors.foreground }]} numberOfLines={1}>
                    {automation.name}
                  </Text>
                  <Switch
                    value={automation.isActive}
                    onValueChange={() => handleToggle(automation)}
                    trackColor={{ false: colors.border, true: colors.primary + '80' }}
                    thumbColor={automation.isActive ? colors.primary : colors.muted}
                  />
                </View>

                {/* Node link */}
                {nodeName && (
                  <View style={styles.nodeLink}>
                    <MaterialIcons name="account-tree" size={12} color={colors.muted} />
                    <Text style={[styles.nodeLinkText, { color: colors.muted }]}>Nodo: {nodeName}</Text>
                  </View>
                )}

                {/* Actions summary */}
                <View style={styles.actionsSummary}>
                  {automation.actions.slice(0, 4).map((action, idx) => (
                    <View key={action.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                      <View style={[styles.actionChip, { backgroundColor: colors.primary + '20' }]}>
                        <MaterialIcons
                          name={ACTION_ICONS[action.type] as any || 'bolt'}
                          size={12}
                          color={colors.primary}
                        />
                      </View>
                      {idx < automation.actions.length - 1 && idx < 3 && (
                        <MaterialIcons name="arrow-forward" size={10} color={colors.muted} />
                      )}
                    </View>
                  ))}
                  {automation.actions.length > 4 && (
                    <Text style={[styles.moreActions, { color: colors.muted }]}>
                      +{automation.actions.length - 4}
                    </Text>
                  )}
                </View>

                <Text style={[styles.actionsSummaryText, { color: colors.muted }]} numberOfLines={1}>
                  {getActionSummary(automation)}
                </Text>

                {/* Stats & actions */}
                <View style={styles.cardBottom}>
                  <Text style={[styles.runCount, { color: colors.muted }]}>
                    {automation.runCount} ejecuciones
                    {automation.lastRunAt ? ` · ${new Date(automation.lastRunAt).toLocaleDateString()}` : ''}
                  </Text>
                  <View style={styles.cardActions}>
                    <TouchableOpacity
                      style={[styles.cardActionBtn, { backgroundColor: colors.success + '20' }]}
                      onPress={() => handleRun(automation)}
                    >
                      <MaterialIcons name="play-arrow" size={18} color={colors.success} />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.cardActionBtn, { backgroundColor: colors.error + '15' }]}
                      onPress={() => handleDelete(automation)}
                    >
                      <MaterialIcons name="delete" size={18} color={colors.error} />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            );
          }}
        />
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  headerTitle: { fontSize: 20, fontWeight: '700' },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  addBtnText: { color: '#FFFFFF', fontWeight: '600', fontSize: 14 },
  listContent: { padding: 16, paddingBottom: 40 },
  automationCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  automationName: { flex: 1, fontSize: 16, fontWeight: '700' },
  nodeLink: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 8 },
  nodeLinkText: { fontSize: 12 },
  actionsSummary: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 6 },
  actionChip: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreActions: { fontSize: 12, fontWeight: '600' },
  actionsSummaryText: { fontSize: 12, marginBottom: 10 },
  cardBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  runCount: { fontSize: 12 },
  cardActions: { flexDirection: 'row', gap: 8 },
  cardActionBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 12,
  },
  emptyTitle: { fontSize: 22, fontWeight: '700' },
  emptySubtitle: { fontSize: 15, textAlign: 'center', lineHeight: 22 },
  emptyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
    marginTop: 8,
  },
  emptyBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
});
