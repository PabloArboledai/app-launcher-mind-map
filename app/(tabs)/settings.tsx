import React from 'react';
import {
  Alert,
  Linking,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { ScreenContainer } from '@/components/screen-container';
import { useStore } from '@/lib/store';
import { useColors } from '@/hooks/use-colors';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function SettingsScreen() {
  const { state, dispatch } = useStore();
  const colors = useColors();
  const colorScheme = useColorScheme();

  const handleClearData = () => {
    Alert.alert(
      'Borrar todos los datos',
      '¿Estás seguro? Se eliminarán todos los nodos, cuentas y automatizaciones.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Borrar todo',
          style: 'destructive',
          onPress: () => {
            dispatch({ type: 'LOAD_STATE', payload: { nodes: [], accounts: [], automations: [], miroBoards: [], miroToken: undefined } });
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          },
        },
      ]
    );
  };

  const handleDisconnectMiro = () => {
    Alert.alert(
      'Desconectar Miro',
      '¿Desconectar tu cuenta de Miro?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Desconectar',
          style: 'destructive',
          onPress: () => {
            dispatch({ type: 'SET_MIRO_TOKEN', payload: undefined });
            dispatch({ type: 'SET_MIRO_BOARDS', payload: [] });
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          },
        },
      ]
    );
  };

  const stats = {
    nodes: state.nodes.length,
    accounts: state.accounts.length,
    automations: state.automations.length,
    totalRuns: state.automations.reduce((sum, a) => sum + a.runCount, 0),
  };

  return (
    <ScreenContainer containerClassName="bg-background" edges={['top', 'left', 'right']}>
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>⚙️ Ajustes</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Stats */}
        <Text style={[styles.sectionTitle, { color: colors.muted }]}>ESTADÍSTICAS</Text>
        <View style={[styles.statsGrid, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.primary }]}>{stats.nodes}</Text>
            <Text style={[styles.statLabel, { color: colors.muted }]}>Nodos</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.primary }]}>{stats.accounts}</Text>
            <Text style={[styles.statLabel, { color: colors.muted }]}>Cuentas</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.primary }]}>{stats.automations}</Text>
            <Text style={[styles.statLabel, { color: colors.muted }]}>Autos</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.primary }]}>{stats.totalRuns}</Text>
            <Text style={[styles.statLabel, { color: colors.muted }]}>Ejecuciones</Text>
          </View>
        </View>

        {/* Miro */}
        <Text style={[styles.sectionTitle, { color: colors.muted }]}>MIRO</Text>
        <View style={[styles.settingsGroup, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.settingRow}>
            <MaterialIcons name="dashboard" size={20} color="#FFD02F" />
            <View style={{ flex: 1 }}>
              <Text style={[styles.settingLabel, { color: colors.foreground }]}>Estado de conexión</Text>
              <Text style={[styles.settingValue, { color: colors.muted }]}>
                {state.miroToken ? '✅ Conectado' : '❌ No conectado'}
              </Text>
            </View>
          </View>
          {state.miroToken && (
            <>
              <View style={[styles.settingDivider, { backgroundColor: colors.border }]} />
              <View style={styles.settingRow}>
                <MaterialIcons name="view-list" size={20} color={colors.muted} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.settingLabel, { color: colors.foreground }]}>Tableros sincronizados</Text>
                  <Text style={[styles.settingValue, { color: colors.muted }]}>{state.miroBoards.length} tableros</Text>
                </View>
              </View>
              <View style={[styles.settingDivider, { backgroundColor: colors.border }]} />
              <TouchableOpacity style={styles.settingRow} onPress={handleDisconnectMiro}>
                <MaterialIcons name="logout" size={20} color={colors.error} />
                <Text style={[styles.settingLabel, { color: colors.error }]}>Desconectar Miro</Text>
              </TouchableOpacity>
            </>
          )}
        </View>

        {/* Apps */}
        <Text style={[styles.sectionTitle, { color: colors.muted }]}>APLICACIONES</Text>
        <View style={[styles.settingsGroup, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => Linking.openURL('intent://launch#Intent;package=com.lbe.parallel.intl;end')}
          >
            <MaterialIcons name="apps" size={20} color={colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.settingLabel, { color: colors.foreground }]}>Abrir Multiple Accounts</Text>
              <Text style={[styles.settingValue, { color: colors.muted }]}>Gestiona tus cuentas clonadas</Text>
            </View>
            <MaterialIcons name="chevron-right" size={18} color={colors.muted} />
          </TouchableOpacity>
          <View style={[styles.settingDivider, { backgroundColor: colors.border }]} />
          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => Linking.openURL('https://play.google.com/store/apps/details?id=com.lbe.parallel.intl')}
          >
            <MaterialIcons name="get-app" size={20} color={colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.settingLabel, { color: colors.foreground }]}>Instalar Multiple Accounts</Text>
              <Text style={[styles.settingValue, { color: colors.muted }]}>Ir a Play Store</Text>
            </View>
            <MaterialIcons name="chevron-right" size={18} color={colors.muted} />
          </TouchableOpacity>
        </View>

        {/* Data */}
        <Text style={[styles.sectionTitle, { color: colors.muted }]}>DATOS</Text>
        <View style={[styles.settingsGroup, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <TouchableOpacity style={styles.settingRow} onPress={handleClearData}>
            <MaterialIcons name="delete-sweep" size={20} color={colors.error} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.settingLabel, { color: colors.error }]}>Borrar todos los datos</Text>
              <Text style={[styles.settingValue, { color: colors.muted }]}>Elimina nodos, cuentas y automatizaciones</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* About */}
        <Text style={[styles.sectionTitle, { color: colors.muted }]}>ACERCA DE</Text>
        <View style={[styles.settingsGroup, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.settingRow}>
            <MaterialIcons name="info" size={20} color={colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.settingLabel, { color: colors.foreground }]}>App Launcher Mind Map</Text>
              <Text style={[styles.settingValue, { color: colors.muted }]}>Versión 1.0.0</Text>
            </View>
          </View>
          <View style={[styles.settingDivider, { backgroundColor: colors.border }]} />
          <View style={styles.settingRow}>
            <MaterialIcons name="description" size={20} color={colors.muted} />
            <Text style={[styles.settingLabel, { color: colors.foreground }]}>
              Lanzador de apps con mapa mental interactivo e integración con Miro
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  headerTitle: { fontSize: 20, fontWeight: '700' },
  content: { padding: 16, paddingBottom: 40 },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 8,
    marginTop: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
  },
  statItem: { flex: 1, alignItems: 'center', paddingVertical: 16 },
  statValue: { fontSize: 22, fontWeight: '800' },
  statLabel: { fontSize: 11, marginTop: 2 },
  statDivider: { width: 1 },
  settingsGroup: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  settingDivider: { height: 1, marginLeft: 48 },
  settingLabel: { fontSize: 15, fontWeight: '500' },
  settingValue: { fontSize: 13, marginTop: 2 },
});
