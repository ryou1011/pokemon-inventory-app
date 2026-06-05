import React, { useState } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import PrimaryButton from '../../components/PrimaryButton';
import { colors, spacing, typography } from '../../theme';

export default function PhotoScreen({ navigation, route }) {
  const { type } = route.params;
  const [photoUri, setPhotoUri] = useState(null);

  async function pickFromCamera() {
    const result = await ImagePicker.launchCameraAsync({ quality: 0.7 });
    if (!result.canceled) setPhotoUri(result.assets[0].uri);
  }
  async function pickFromLibrary() {
    const result = await ImagePicker.launchImageLibraryAsync({ quality: 0.7 });
    if (!result.canceled) setPhotoUri(result.assets[0].uri);
  }

  function handleNext() {
    const nextScreen = type === 'sell' ? 'InventoryPicker' : 'CardEntry';
    navigation.navigate(nextScreen, { type, photoUri });
  }

  return (
    <View style={styles.container}>
      <Text style={[typography.caption, styles.step]}>Step 1 of 3 — Photo</Text>
      <View style={styles.photoArea}>
        {photoUri
          ? <Image source={{ uri: photoUri }} style={styles.preview} />
          : <Ionicons name="camera-outline" size={48} color={colors.muted} />
        }
      </View>
      <View style={styles.row}>
        <TouchableOpacity style={styles.iconBtn} onPress={pickFromCamera}>
          <Ionicons name="camera-outline" size={24} color={colors.textPrimary} />
          <Text style={typography.caption}>Camera</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconBtn} onPress={pickFromLibrary}>
          <Ionicons name="images-outline" size={24} color={colors.textPrimary} />
          <Text style={typography.caption}>Library</Text>
        </TouchableOpacity>
      </View>
      <PrimaryButton title="Next →" onPress={handleNext} />
      <PrimaryButton title="Skip Photo →" onPress={handleNext} variant="secondary" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.md },
  step: { marginBottom: spacing.md },
  photoArea: {
    height: 220,
    backgroundColor: colors.surface,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
    borderStyle: 'dashed',
    overflow: 'hidden',
  },
  preview: { width: '100%', height: '100%', resizeMode: 'cover' },
  row: { flexDirection: 'row', justifyContent: 'center', marginBottom: spacing.md },
  iconBtn: { alignItems: 'center', marginHorizontal: spacing.lg },
});
