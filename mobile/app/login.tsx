import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { useRouter, Link } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { validateLoginForm, isFormValid } from '../utils/validation';
import BASE_URL from '../utils/api';

export default function LoginScreen() {
  const { loginUser } = useAuth();
  const router = useRouter();

  const [fields, setFields] = useState({ username: '', password: '' });
  const [errors, setErrors] = useState<{ username: string | null; password: string | null }>({
    username: null,
    password: null,
  });
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');

  const handleSubmit = async () => {
    const newErrors = validateLoginForm(fields);
    setErrors(newErrors);
    if (!isFormValid(newErrors)) return;

    setLoading(true);
    setServerError('');

    try {
      const res = await fetch(`${BASE_URL}/api/tokens`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: fields.username, password: fields.password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setServerError(data.error || 'Invalid username or password');
        setLoading(false);
        return;
      }

      await loginUser(data.token, data.user);
      router.replace('/(tabs)');
    } catch {
      setServerError('Could not connect to server. Please try again.');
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
        <View style={styles.logoRow}>
          <View style={styles.logoDot} />
          <Text style={styles.logoText}>wolt</Text>
        </View>
        <Text style={styles.title}>Welcome back</Text>
        <Text style={styles.subtitle}>Sign in to your account</Text>

        {serverError ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorBoxText}>{serverError}</Text>
          </View>
        ) : null}

        <Text style={styles.label}>Username</Text>
        <TextInput
          style={[styles.input, errors.username && styles.inputError]}
          placeholder="Enter your username"
          autoCapitalize="none"
          value={fields.username}
          onChangeText={(v) => setFields((p) => ({ ...p, username: v }))}
        />
        {errors.username ? <Text style={styles.fieldError}>{errors.username}</Text> : null}

        <Text style={styles.label}>Password</Text>
        <TextInput
          style={[styles.input, errors.password && styles.inputError]}
          placeholder="Enter your password"
          secureTextEntry
          value={fields.password}
          onChangeText={(v) => setFields((p) => ({ ...p, password: v }))}
        />
        {errors.password ? <Text style={styles.fieldError}>{errors.password}</Text> : null}

        <TouchableOpacity
          style={styles.button}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Sign in</Text>}
        </TouchableOpacity>
        <View style={styles.footerRow}>
          <Text style={styles.footerText}>Don't have an account? </Text>
          <Link href="/register"><Text style={styles.footerLink}>Create one</Text></Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const ACCENT = '#009de0';

const styles = StyleSheet.create({
    footerRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
  footerText: { color: '#666', fontSize: 14 },
  footerLink: { color: ACCENT, fontSize: 14, fontWeight: '600' },
  flex: { flex: 1, backgroundColor: '#fff' },
  container: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  logoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, gap: 8 },
  logoDot: { width: 11, height: 11, borderRadius: 6, backgroundColor: ACCENT },
  logoText: { fontSize: 22, fontWeight: '800', color: ACCENT },
  title: { fontSize: 26, fontWeight: '800', marginBottom: 4 },
  subtitle: { fontSize: 15, color: '#666', marginBottom: 24 },
  errorBox: { backgroundColor: '#fdecea', padding: 12, borderRadius: 10, marginBottom: 16 },
  errorBoxText: { color: '#c62828', fontSize: 14 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 6, marginTop: 12 },
  input: {
    borderWidth: 1, borderColor: '#ddd', borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 12, fontSize: 15,
  },
  inputError: { borderColor: '#c62828' },
  fieldError: { color: '#c62828', fontSize: 13, marginTop: 4 },
  button: {
    backgroundColor: ACCENT, borderRadius: 10, paddingVertical: 14,
    alignItems: 'center', marginTop: 28,
  },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});