import { useState } from 'react';
import { View, ScrollView, Switch, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as DocumentPicker from 'expo-document-picker';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { Label, Control, Icon, IconButton, Surface, Notice } from '../../components/ui';
import { layout, type } from '../../constants/design';
export default function KycVerification() {
  const router = useRouter();
  const { authFetchJson, user } = useAuth();
  const { colors } = useTheme();
  const [files, setFiles] = useState<DocumentPicker.DocumentPickerAsset[]>([]);
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  async function choose() {
    try {
      const selected = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'],
        multiple: true,
        copyToCacheDirectory: true,
      });
      if (!selected.canceled) {
        if (
          selected.assets.length > 3 ||
          selected.assets.some((file) => (file.size || 0) > 10 * 1024 * 1024)
        )
          throw new Error('Choose one to three files, up to 10 MB each.');
        setFiles(selected.assets);
        setError('');
      }
    } catch (cause: any) {
      setError(cause.message);
    }
  }
  async function submit() {
    if (busy || !files.length || !agreed) return;
    setBusy(true);
    setError('');
    try {
      const body = new FormData();
      for (const file of files) {
        if (Platform.OS === 'web')
          body.append('documents', file.file || (await (await fetch(file.uri)).blob()), file.name);
        else
          body.append('documents', { uri: file.uri, name: file.name, type: file.mimeType } as any);
      }
      const uploaded = await authFetchJson<{ urls: string[] }>('/upload/kyc-documents', {
        method: 'POST',
        body,
      });
      await authFetchJson('/users/kyc', {
        method: 'POST',
        body: JSON.stringify({ documentsUrl: uploaded.urls }),
      });
      setNotice('Documents submitted. Your verification is pending administrator review.');
      setFiles([]);
      setAgreed(false);
    } catch (cause: any) {
      setError(cause.message || 'Could not submit documents.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.canvas }}>
      <View style={[layout.between, { paddingHorizontal: 22, paddingVertical: 10 }]}>
        <IconButton
          name="chevron-back"
          label="Back to overview"
          onPress={() => router.replace('/features/overview')}
        />
        <Label style={{ fontWeight: '600' }}>Vendor verification</Label>
        <View style={{ width: 44 }} />
      </View>
      <ScrollView
        contentContainerStyle={{
          padding: 22,
          gap: 24,
          maxWidth: 560,
          alignSelf: 'center',
          width: '100%',
        }}
      >
        <View style={{ gap: 20 }}>
          <View
            style={{
              width: 64,
              height: 64,
              borderRadius: 22,
              backgroundColor: colors.tint,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="shield-checkmark-outline" size={30} color={colors.accent} />
          </View>
          <Label accessibilityRole="header" style={type.largeTitle}>
            Submit documents for review
          </Label>
          <Label style={{ color: colors.secondary }}>
            Upload one to three current business or facility documents. Submission sets your status
            to pending; an administrator must review them.
          </Label>
          {user?.role === 'VENDOR' ? (
            <>
              <Label style={{ fontWeight: '600' }}>Your documents</Label>
              <Control
                title="Choose documents"
                icon="document-attach-outline"
                disabled={busy}
                onPress={() => {
                  void choose();
                }}
              />
              {files.map((file) => (
                <Surface key={file.uri} style={[layout.row, { padding: 16 }]}>
                  <Icon name="document-outline" color={colors.accent} />
                  <Label style={{ flex: 1, fontSize: 14 }}>{file.name}</Label>
                </Surface>
              ))}
              <Label style={{ fontSize: 12, color: colors.secondary }}>
                PDF or image, up to 10 MB each. Maximum three files.
              </Label>
              <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
                <Switch
                  accessibilityLabel="Authorized to submit documents"
                  value={agreed}
                  trackColor={{ false: colors.elevated, true: colors.accent }}
                  onValueChange={setAgreed}
                />
                <Label style={{ flex: 1 }}>
                  I confirm these documents are current and that I am authorized to submit them for
                  review.
                </Label>
              </View>
              <Control
                title={busy ? 'Submitting…' : 'Submit for review'}
                primary
                disabled={busy || !files.length || !agreed}
                onPress={() => {
                  void submit();
                }}
              />
            </>
          ) : (
            <Label accessibilityRole="alert">
              Sign in with a vendor account to submit documents.
            </Label>
          )}
          <Notice message={error} error />
          <Notice message={notice} />
          <Control
            title="Back to overview"
            quiet
            onPress={() => router.replace('/features/overview')}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
