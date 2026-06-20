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
import { useStore, AppAccount } from '@/lib/store';
import { generateId, APP_CATALOG, APP_LIST } from '@/lib/launcher';
import { useColors } from '@/hooks/use-colors';

export default function AddAccountScreen() {
  const { dispatch } = useStore();
  const colors = useColors();

  const [accountName, setAccountName] = useState('');
  const [selectedApp, setSelectedApp] = useState<typeof APP_LIST[0] | null>(null);
  const [notes, setNotes] = useState('');

  const handleSave = () => {
    if (!accountName.trim()) {
      Alert.alert('Error', 'Ingresa un nombre para la cuenta.');
      return;
    }
    if (!selectedApp) {
      Alert.alert('Error', 'Selecciona una aplicación.');
      return;
    }

    const newAccount: AppAccount = {
      id: generateId(),
      appName: selectedApp.name,
      appPackage: selectedApp.androidPackage,
      accountName: accountName.trim(),
      accountId: generateId(),
      iconColor: selectedApp.iconColor,
      deepLinkScheme: selectedApp.scheme,
      notes: notes.trim(),
      createdAt: Date.now(),
    };

    dispatch({ type: 'ADD_ACCOUNT', payload: newAccount });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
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
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>Agregar Cuenta</Text>
          <TouchableOpacity onPress={handleSave}>
            <Text style={[styles.saveBtn, { color: colors.primary }]}>Guardar</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content}>
          <Text style={[styles.label, { color: colors.muted }]}>NOMBRE DE LA CUENTA</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.surface, color: colors.foreground, borderColor: colors.border }]}
            placeholder="Ej: Trabajo, Personal, Cuenta 2..."
            placeholderTextColor={colors.muted}
            value={accountName}
            onChangeText={setAccountName}
            returnKeyType="done"
          />

          <Text style={[styles.label, { color: colors.muted }]}>APLICACIÓN</Text>
          <View style={styles.appGrid}>
            {APP_LIST.map(app => (
              <TouchableOpacity
                key={app.androidPackage}
                style={[
                  styles.appCard,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                  selectedApp?.androidPackage === app.androidPackage && {
                    borderColor: app.iconColor,
                    backgroundColor: app.iconColor + '15',
                  },
                ]}
                onPress={() => setSelectedApp(app)}
              >
                <View style={[styles.appIcon, { backgroundColor: app.iconColor }]}>
                  <MaterialIcons name={app.iconName as any} size={22} color="#FFFFFF" />
                </View>
                <Text style={[styles.appName, { color: colors.foreground }]} numberOfLines={2}>
                  {app.name}
                </Text>
                {selectedApp?.androidPackage === app.androidPackage && (
                  <View style={[styles.checkBadge, { backgroundColor: app.iconColor }]}>
                    <MaterialIcons name="check" size={10} color="#FFFFFF" />
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[styles.label, { color: colors.muted }]}>NOTAS (OPCIONAL)</Text>
          <TextInput
            style={[styles.input, styles.inputMultiline, { backgroundColor: colors.surface, color: colors.foreground, borderColor: colors.border }]}
            placeholder="Ej: Esta cuenta es para clientes de México..."
            placeholderTextColor={colors.muted}
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={3}
            returnKeyType="done"
          />

          <View style={[styles.infoBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <MaterialIcons name="info" size={16} color={colors.primary} />
            <Text style={[styles.infoText, { color: colors.muted }]}>
              La app abrirá la aplicación seleccionada. Para cambiar entre cuentas, usa tu app de Múltiples Cuentas.
            </Text>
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
  inputMultiline: { height: 80, textAlignVertical: 'top' },
  appGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  appCard: {
    width: '30%',
    alignItems: 'center',
    padding: 10,
    borderRadius: 12,
    borderWidth: 1.5,
    position: 'relative',
  },
  appIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  appName: { fontSize: 11, fontWeight: '600', textAlign: 'center' },
  checkBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoBox: {
    flexDirection: 'row',
    gap: 10,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 20,
    alignItems: 'flex-start',
  },
  infoText: { flex: 1, fontSize: 13, lineHeight: 20 },
});
