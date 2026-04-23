import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useAuth } from '../contexts/AuthContext';

type Props = { onGoLogin: () => void };

export default function SignupScreen({ onGoLogin }: Props) {
  const { register } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    if (!displayName || !email || !password || !confirm) {
      Alert.alert('入力エラー', '全ての項目を入力してください');
      return;
    }
    if (password !== confirm) {
      Alert.alert('入力エラー', 'パスワードが一致しません');
      return;
    }
    setLoading(true);
    try {
      await register(email, password, displayName);
    } catch (e: any) {
      Alert.alert('登録失敗', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Muse Roll</Text>
        <Text style={styles.subtitle}>PIANO ROLL STUDIO</Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>新規登録</Text>

          <Text style={styles.label}>ニックネーム</Text>
          <TextInput
            style={styles.input}
            value={displayName}
            onChangeText={setDisplayName}
            placeholder="あなたの名前"
            placeholderTextColor="#475569"
          />

          <Text style={styles.label}>メールアドレス</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="email@example.com"
            placeholderTextColor="#475569"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <Text style={styles.label}>パスワード（6文字以上）</Text>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            placeholder="パスワード"
            placeholderTextColor="#475569"
            secureTextEntry
          />

          <Text style={styles.label}>パスワード確認</Text>
          <TextInput
            style={styles.input}
            value={confirm}
            onChangeText={setConfirm}
            placeholder="パスワードを再入力"
            placeholderTextColor="#475569"
            secureTextEntry
          />

          <Pressable
            style={({ pressed }) => [styles.btn, pressed && styles.btnPressed]}
            onPress={handleSignup}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.btnText}>アカウント作成</Text>
            )}
          </Pressable>

          <Pressable onPress={onGoLogin} style={styles.switchRow}>
            <Text style={styles.switchText}>既にアカウントをお持ちの方は </Text>
            <Text style={[styles.switchText, styles.switchLink]}>ログイン</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#0f172a' },
  container: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  title: { fontSize: 40, fontWeight: '900', color: '#f8fafc', letterSpacing: -1, marginBottom: 4 },
  subtitle: { fontSize: 11, color: '#60a5fa', letterSpacing: 4, marginBottom: 36 },
  card: { width: '100%', maxWidth: 360, backgroundColor: '#1e293b', borderRadius: 16, padding: 24, borderWidth: 1, borderColor: '#334155' },
  cardTitle: { fontSize: 20, fontWeight: '700', color: '#f1f5f9', marginBottom: 20 },
  label: { fontSize: 12, color: '#94a3b8', fontWeight: '600', marginBottom: 6, marginTop: 12 },
  input: {
    height: 48,
    backgroundColor: '#0f172a',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#334155',
    paddingHorizontal: 14,
    fontSize: 15,
    color: '#f1f5f9',
  },
  btn: {
    height: 50,
    backgroundColor: '#3b82f6',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24,
  },
  btnPressed: { opacity: 0.8 },
  btnText: { color: 'white', fontWeight: '700', fontSize: 16 },
  switchRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 16 },
  switchText: { color: '#64748b', fontSize: 13 },
  switchLink: { color: '#60a5fa', fontWeight: '700' },
});
