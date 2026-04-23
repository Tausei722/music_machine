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

type Props = { onGoSignup: () => void };

export default function LoginScreen({ onGoSignup }: Props) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('入力エラー', 'メールアドレスとパスワードを入力してください');
      return;
    }
    setLoading(true);
    try {
      await login(email, password);
    } catch (e: any) {
      Alert.alert('ログイン失敗', e.message);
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
          <Text style={styles.cardTitle}>ログイン</Text>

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

          <Text style={styles.label}>パスワード</Text>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            placeholder="パスワード"
            placeholderTextColor="#475569"
            secureTextEntry
          />

          <Pressable
            style={({ pressed }) => [styles.btn, pressed && styles.btnPressed]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.btnText}>ログイン</Text>
            )}
          </Pressable>

          <Pressable onPress={onGoSignup} style={styles.switchRow}>
            <Text style={styles.switchText}>アカウントをお持ちでない方は </Text>
            <Text style={[styles.switchText, styles.switchLink]}>新規登録</Text>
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
