import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography } from '../theme';
import { useAuth } from '../context/AuthContext';

export default function HomeScreen({ navigation }) {
  const { workspace } = useAuth();
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={typography.h2}>Card Tracker</Text>
          <Text style={typography.caption}>{workspace?.name ?? ''}</Text>
        </View>
        <TouchableOpacity onPress={() => navigation.navigate('TransactionType')} style={styles.addBtn}>
          <Ionicons name="add" size={24} color={colors.primaryButtonText} />
        </TouchableOpacity>
      </View>
      <Text style={[typography.caption, styles.placeholder]}>Home — TODO: recent transactions</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  addBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: colors.primaryButton,
    alignItems: 'center', justifyContent: 'center',
  },
  placeholder: { padding: spacing.md },
});
