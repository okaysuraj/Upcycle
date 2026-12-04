import React, { useState } from 'react';
import { View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Label, Control, FieldInput, Notice, Surface } from './ui';
import { useTheme } from '../context/ThemeContext';
export default function BinScanner({
  records,
  onSelect,
}: {
  records: any[];
  onSelect: (id: string) => void;
}) {
  const [permission, requestPermission] = useCameraPermissions();
  const [enabled, setEnabled] = useState(false);
  const [id, setId] = useState('');
  const [error, setError] = useState('');
  const { colors } = useTheme();
  const choose = (value: string) => {
    const saved = records.find((record) => record.id === value.trim());
    if (!saved) {
      setError('That bin ID was not found. Scan or select a saved bin.');
      return;
    }
    setError('');
    setId(saved.id);
    onSelect(saved.id);
    setEnabled(false);
  };
  const camera = async () => {
    if (enabled) {
      setEnabled(false);
      return;
    }
    const result = permission?.granted ? permission : await requestPermission();
    if (result.granted) setEnabled(true);
    else setError('Camera permission was denied. Select a saved bin below.');
  };
  return (
    <Surface style={{ gap: 16 }}>
      <Label style={{ fontWeight: '600', fontSize: 20 }}>Find a bin</Label>
      <Label style={{ color: colors.secondary, fontSize: 14 }}>
        Scan its QR code or enter the bin ID below.
      </Label>
      <Control
        title={enabled ? 'Stop camera' : 'Scan QR code'}
        icon={enabled ? 'stop-circle-outline' : 'scan-outline'}
        primary
        onPress={() => {
          void camera().catch((cause) => setError(cause.message));
        }}
      />
      {enabled && (
        <CameraView
          style={{ height: 280, borderRadius: 20, overflow: 'hidden' }}
          facing="back"
          barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
          onBarcodeScanned={(result) => choose(result.data)}
        />
      )}
      <FieldInput
        style={{ backgroundColor: colors.elevated }}
        accessibilityLabel="Bin ID"
        placeholder="Enter bin ID"
        placeholderTextColor={colors.secondary}
        value={id}
        onChangeText={setId}
        autoCapitalize="none"
      />
      <Control title="Find bin" icon="search-outline" onPress={() => choose(id)} />
      {!!id && (
        <Control
          title="Show all bins"
          quiet
          onPress={() => {
            setId('');
            onSelect('');
            setError('');
          }}
        />
      )}
      {records.map((record) => (
        <Control
          key={record.id}
          title={`${record.location} · ${record.category}`}
          onPress={() => choose(record.id)}
        />
      ))}
      <Notice message={error} error />
    </Surface>
  );
}
