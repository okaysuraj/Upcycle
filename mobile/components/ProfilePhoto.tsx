import React, { useState } from 'react';
import { View, Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../context/AuthContext';
import { Control, Label, Notice, Surface } from './ui';
import { useTheme } from '../context/ThemeContext';
import { type } from '../constants/design';
export default function ProfilePhoto({ onSaved }: { onSaved: () => Promise<boolean> }) {
  const { uploadProfilePic, user } = useAuth();
  const { colors } = useTheme();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const upload = async () => {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const selected = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 1,
      });
      if (selected.canceled) return;
      const result = await uploadProfilePic(selected.assets[0].uri);
      if (!result.success) throw new Error(result.error || 'Photo could not be saved.');
      await onSaved();
    } catch (cause: any) {
      setError(cause.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Surface style={{ gap: 16, alignItems: 'center', paddingVertical: 28 }}>
      {user?.profilePicUrl ? (
        <Image
          source={{ uri: user.profilePicUrl }}
          accessibilityLabel="Your profile photo"
          style={{ width: 88, height: 88, borderRadius: 44 }}
        />
      ) : (
        <View
          style={{
            width: 88,
            height: 88,
            borderRadius: 44,
            backgroundColor: colors.tint,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Label style={{ fontSize: 34, fontWeight: '600', color: colors.accent }}>
            {(user?.name || 'U').slice(0, 1).toUpperCase()}
          </Label>
        </View>
      )}
      <View style={{ alignItems: 'center', gap: 3 }}>
        <Label style={type.heading}>{user?.name || 'Your account'}</Label>
        <Label style={[type.footnote, { color: colors.secondary, textTransform: 'capitalize' }]}>
          {user?.role?.toLowerCase().replaceAll('_', ' ')} · Upcycle community
        </Label>
      </View>
      <Control
        title={busy ? 'Saving photo…' : 'Change photo'}
        icon="camera-outline"
        disabled={busy}
        onPress={() => {
          void upload();
        }}
      />
      <Notice message={error} error />
    </Surface>
  );
}
