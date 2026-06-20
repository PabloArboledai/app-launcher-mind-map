import React, { useState } from 'react';
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { ScreenContainer } from '@/components/screen-container';
import { useStore, AppAccount } from '@/lib/store';
import { launchApp, APP_CATALOG } from '@/lib/launcher';
import { useColors } from '@/hooks/use-colors';

export default function AccountsScreen() {
  const { state, dispatch } = useStore();
  const colors = useColors();

  const accountsByApp = state.accounts.reduce<Record<string, AppAccount[]>>((acc, a) => {
    if (!acc[a.appName]) acc[a.appName] = [];
    acc[a.appName].push(a);
    return acc;
  }, {});

  const handleDeleteAccount = (account: AppAccount) => {
    Alert.alert(
      'Eliminar cuenta',
      `¿Eliminar "${account.accountName}" de ${account.appName}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => {
            dispatch({ type: 'DELETE_ACCOUNT', payload: account.id });
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          },
        },
      ]
    );
  };

  const handleLaunchAccount = async (account: AppAccount) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await launchApp(account);
  };

  const getAppIcon = (appPackage: string) => {
    return APP_CATALOG[appPackage]?.iconName || 'apps';
  };

  const sections = Object.entries(accountsByApp);

  return (
    <ScreenContainer containerClassName="bg-background" edges={['top', 'left', 'right']}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>👤 Cuentas</Text>
        <TouchableOpacity
          style={[styles.addBtn, { backgroundColor: colors.primary }]}
          onPress={() => router.push('/add-account' as any)}
        >
          <MaterialIcons name="add" size={20} color="#FFFFFF" />
          <Text style={styles.addBtnText}>Agregar</Text>
        </TouchableOpacity>
      </View>

      {state.accounts.length === 0 ? (
        <View style={styles.emptyState}>
          <MaterialIcons name="people" size={64} color={colors.border} />
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>Sin cuentas</Text>
          <Text style={[styles.emptySubtitle, { color: colors.muted }]}>
            Agrega tus cuentas de apps para lanzarlas desde el mapa mental
          </Text>
          <TouchableOpacity
            style={[styles.emptyBtn, { backgroundColor: colors.primary }]}
            onPress={() => router.push('/add-account' as any)}
          >
            <MaterialIcons name="add" size={18} color="#FFFFFF" />
            <Text style={styles.emptyBtnText}>Agregar primera cuenta</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={sections}
          keyExtractor={([appName]) => appName}
          contentContainerStyle={styles.listContent}
          renderItem={({ item: [appName, accounts] }) => {
            const firstAcc = accounts[0];
            const iconName = getAppIcon(firstAcc.appPackage);

            return (
              <View style={styles.section}>
                {/* App header */}
                <View style={styles.sectionHeader}>
                  <View style={[styles.appIconBg, { backgroundColor: firstAcc.iconColor }]}>
                    <MaterialIcons name={iconName as any} size={18} color="#FFFFFF" />
                  </View>
                  <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{appName}</Text>
                  <Text style={[styles.sectionCount, { color: colors.muted }]}>
                    {accounts.length} cuenta{accounts.length !== 1 ? 's' : ''}
                  </Text>
                </View>

                {/* Accounts */}
                {accounts.map(account => (
                  <View
                    key={account.id}
                    style={[styles.accountCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
                  >
                    <View style={[styles.accountAvatar, { backgroundColor: account.iconColor + '20' }]}>
                      <Text style={[styles.accountAvatarText, { color: account.iconColor }]}>
                        {account.accountName.charAt(0).toUpperCase()}
                      </Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.accountName, { color: colors.foreground }]}>
                        {account.accountName}
                      </Text>
                      {account.notes ? (
                        <Text style={[styles.accountNotes, { color: colors.muted }]} numberOfLines={1}>
                          {account.notes}
                        </Text>
                      ) : null}
                    </View>
                    <View style={styles.accountActions}>
                      <TouchableOpacity
                        style={[styles.actionBtn, { backgroundColor: firstAcc.iconColor + '20' }]}
                        onPress={() => handleLaunchAccount(account)}
                      >
                        <MaterialIcons name="launch" size={18} color={firstAcc.iconColor} />
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.actionBtn, { backgroundColor: colors.error + '15' }]}
                        onPress={() => handleDeleteAccount(account)}
                      >
                        <MaterialIcons name="delete" size={18} color={colors.error} />
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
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
  section: { marginBottom: 20 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  appIconBg: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: { flex: 1, fontSize: 16, fontWeight: '700' },
  sectionCount: { fontSize: 13 },
  accountCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  accountAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  accountAvatarText: { fontSize: 18, fontWeight: '700' },
  accountName: { fontSize: 15, fontWeight: '600' },
  accountNotes: { fontSize: 12, marginTop: 2 },
  accountActions: { flexDirection: 'row', gap: 8 },
  actionBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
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
