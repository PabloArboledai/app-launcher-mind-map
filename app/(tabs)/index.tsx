import React, { useCallback, useRef, useState } from 'react';
import {
  Alert,
  Dimensions,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import Svg, { Circle, Line, Text as SvgText } from 'react-native-svg';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { ScreenContainer } from '@/components/screen-container';
import { useStore, MindMapNode } from '@/lib/store';
import { launchApp, runAutomation } from '@/lib/launcher';
import { useColors } from '@/hooks/use-colors';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');
const CANVAS_W = SCREEN_W * 3;
const CANVAS_H = SCREEN_H * 3;
const NODE_R = 44;

export default function MindMapScreen() {
  const { state, dispatch } = useStore();
  const colors = useColors();
  const [selectedNode, setSelectedNode] = useState<MindMapNode | null>(null);
  const [contextMenuNode, setContextMenuNode] = useState<MindMapNode | null>(null);
  const [isRunning, setIsRunning] = useState(false);

  const scrollRef = useRef<ScrollView>(null);

  const handleNodePress = useCallback(
    async (node: MindMapNode) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setSelectedNode(node);

      if (node.type === 'app' && node.accountId) {
        const account = state.accounts.find(a => a.id === node.accountId);
        if (account) {
          // Check if there's an automation
          const automation = node.automationId
            ? state.automations.find(a => a.id === node.automationId)
            : null;

          if (automation && automation.isActive) {
            setIsRunning(true);
            await runAutomation(automation, state.accounts);
            setIsRunning(false);
          } else {
            await launchApp(account);
          }
        }
      } else if (node.type === 'link' && node.url) {
        const { openUrl } = await import('@/lib/launcher');
        await openUrl(node.url);
      }
    },
    [state.accounts, state.automations]
  );

  const handleNodeLongPress = useCallback((node: MindMapNode) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setContextMenuNode(node);
  }, []);

  const handleDeleteNode = useCallback(() => {
    if (!contextMenuNode) return;
    Alert.alert(
      'Eliminar nodo',
      `¿Eliminar "${contextMenuNode.label.replace('\n', ' ')}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => {
            dispatch({ type: 'DELETE_NODE', payload: contextMenuNode.id });
            setContextMenuNode(null);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          },
        },
      ]
    );
  }, [contextMenuNode, dispatch]);

  const getAccountForNode = (node: MindMapNode) => {
    return state.accounts.find(a => a.id === node.accountId);
  };

  const getIconName = (node: MindMapNode): string => {
    const account = getAccountForNode(node);
    if (!account) return node.iconName || 'apps';
    const { APP_CATALOG } = require('@/lib/launcher');
    return APP_CATALOG[account.appPackage]?.iconName || node.iconName || 'apps';
  };

  return (
    <ScreenContainer containerClassName="bg-background" edges={['top', 'left', 'right']}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>🗺 Mapa Mental</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={[styles.headerBtn, { backgroundColor: colors.primary + '20' }]}
            onPress={() => router.push('/miro-sync')}
          >
            <MaterialIcons name="sync" size={20} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.headerBtn, { backgroundColor: colors.primary + '20' }]}
            onPress={() => router.push('/add-node')}
          >
            <MaterialIcons name="add" size={22} color={colors.primary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Canvas */}
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ width: CANVAS_W, height: CANVAS_H }}
        style={{ flex: 1 }}
        scrollEventThrottle={16}
        contentOffset={{ x: CANVAS_W / 2 - SCREEN_W / 2, y: CANVAS_H / 3 - SCREEN_H / 3 }}
      >
        <View style={{ width: CANVAS_W, height: CANVAS_H }}>
          {/* SVG connections */}
          <Svg
            width={CANVAS_W}
            height={CANVAS_H}
            style={StyleSheet.absoluteFillObject}
            pointerEvents="none"
          >
            {state.nodes.map(node =>
              node.connections.map(targetId => {
                const target = state.nodes.find(n => n.id === targetId);
                if (!target) return null;
                return (
                  <Line
                    key={`${node.id}-${targetId}`}
                    x1={node.x + CANVAS_W / 2}
                    y1={node.y + CANVAS_H / 3}
                    x2={target.x + CANVAS_W / 2}
                    y2={target.y + CANVAS_H / 3}
                    stroke={colors.border}
                    strokeWidth={2}
                    strokeDasharray="6,4"
                  />
                );
              })
            )}
          </Svg>

          {/* Nodes */}
          {state.nodes.map(node => {
            const account = getAccountForNode(node);
            const iconName = getIconName(node);
            const isSelected = selectedNode?.id === node.id;

            return (
              <TouchableOpacity
                key={node.id}
                style={[
                  styles.node,
                  {
                    left: node.x + CANVAS_W / 2 - NODE_R,
                    top: node.y + CANVAS_H / 3 - NODE_R,
                    backgroundColor: node.color,
                    borderColor: isSelected ? '#FFFFFF' : node.color + '80',
                    shadowColor: node.color,
                  },
                ]}
                onPress={() => handleNodePress(node)}
                onLongPress={() => handleNodeLongPress(node)}
                activeOpacity={0.8}
              >
                <MaterialIcons name={iconName as any} size={26} color="#FFFFFF" />
                <Text style={styles.nodeLabel} numberOfLines={2}>
                  {node.label}
                </Text>
                {account && (
                  <View style={[styles.accountBadge, { backgroundColor: '#FFFFFF30' }]}>
                    <Text style={styles.accountBadgeText} numberOfLines={1}>
                      {account.accountName}
                    </Text>
                  </View>
                )}
                {node.automationId && (
                  <View style={styles.automationDot} />
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      {/* Running indicator */}
      {isRunning && (
        <View style={[styles.runningBanner, { backgroundColor: colors.primary }]}>
          <MaterialIcons name="bolt" size={18} color="#FFF" />
          <Text style={styles.runningText}>Ejecutando automatización...</Text>
        </View>
      )}

      {/* Context Menu Modal */}
      <Modal
        visible={!!contextMenuNode}
        transparent
        animationType="fade"
        onRequestClose={() => setContextMenuNode(null)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setContextMenuNode(null)}>
          <View style={[styles.contextMenu, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.contextMenuTitle, { color: colors.foreground }]}>
              {contextMenuNode?.label.replace('\n', ' ')}
            </Text>

            <TouchableOpacity
              style={styles.contextMenuItem}
              onPress={() => {
                setContextMenuNode(null);
                if (contextMenuNode) {
                  router.push({ pathname: '/node-detail', params: { id: contextMenuNode.id } });
                }
              }}
            >
              <MaterialIcons name="edit" size={20} color={colors.primary} />
              <Text style={[styles.contextMenuText, { color: colors.foreground }]}>Editar nodo</Text>
            </TouchableOpacity>

            {contextMenuNode?.accountId && (
              <TouchableOpacity
                style={styles.contextMenuItem}
                onPress={async () => {
                  setContextMenuNode(null);
                  if (contextMenuNode) await handleNodePress(contextMenuNode);
                }}
              >
                <MaterialIcons name="launch" size={20} color={colors.success} />
                <Text style={[styles.contextMenuText, { color: colors.foreground }]}>Abrir app</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity style={styles.contextMenuItem} onPress={handleDeleteNode}>
              <MaterialIcons name="delete" size={20} color={colors.error} />
              <Text style={[styles.contextMenuText, { color: colors.error }]}>Eliminar</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.contextMenuItem}
              onPress={() => setContextMenuNode(null)}
            >
              <MaterialIcons name="close" size={20} color={colors.muted} />
              <Text style={[styles.contextMenuText, { color: colors.muted }]}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>

      {/* FAB */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.primary }]}
        onPress={() => router.push('/add-node')}
        activeOpacity={0.85}
      >
        <MaterialIcons name="add" size={28} color="#FFFFFF" />
      </TouchableOpacity>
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
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  headerBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  node: {
    position: 'absolute',
    width: NODE_R * 2,
    height: NODE_R * 2,
    borderRadius: NODE_R,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    padding: 4,
  },
  nodeLabel: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 2,
    lineHeight: 11,
  },
  accountBadge: {
    position: 'absolute',
    bottom: 4,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 6,
  },
  accountBadgeText: {
    color: '#FFFFFF',
    fontSize: 7,
    fontWeight: '600',
  },
  automationDot: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10B981',
    borderWidth: 1,
    borderColor: '#FFFFFF',
  },
  runningBanner: {
    position: 'absolute',
    bottom: 80,
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 10,
    borderRadius: 12,
  },
  runningText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: '#00000060',
    justifyContent: 'center',
    alignItems: 'center',
  },
  contextMenu: {
    width: 260,
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
    paddingVertical: 8,
  },
  contextMenuTitle: {
    fontSize: 16,
    fontWeight: '700',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E2E8F020',
  },
  contextMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  contextMenuText: {
    fontSize: 15,
    fontWeight: '500',
  },
});
