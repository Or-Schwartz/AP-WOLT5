import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, Image,
  ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { useRouter, Link } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../context/AuthContext';
import { validateRegisterForm, isFormValid, validators } from '../utils/validation';
import BASE_URL from '../utils/api';
const INITIAL_FIELDS = {
  username: '', password: '', confirmPassword: '',
  name: '', displayName: '', phone: '', address: '',
  profilePicture: '', role: '',
};
type Fields = typeof INITIAL_FIELDS;
const INITIAL_ERRORS: Record<keyof Fields, string | null> = Object.fromEntries(
  Object.keys(INITIAL_FIELDS).map((k) => [k, null])
) as any;

export default function RegisterScreen() {
  const { loginUser } = useAuth();
  const router = useRouter();

  const [fields, setFields] = useState<Fields>(INITIAL_FIELDS);
  const [errors, setErrors] = useState(INITIAL_ERRORS);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');

  const setField = (key: keyof Fields, value: string) => {
    setFields((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: null }));
    setServerError('');
  };

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setErrors((prev) => ({ ...prev, profilePicture: 'Photo library permission is required' }));
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.6,
      base64: true,
    });

    if (result.canceled || !result.assets?.[0]) return;

    const asset = result.assets[0];
    if (asset.fileSize && asset.fileSize > 2 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, profilePicture: 'Image must be smaller than 2MB' }));
      return;
    }

    const mime = asset.mimeType || 'image/jpeg';
    const dataUri = `data:${mime};base64,${asset.base64}`;
    setField('profilePicture', dataUri);
  };

  const handleSubmit = async () => {
    const newErrors = validateRegisterForm(fields);
    setErrors(newErrors);
    if (!isFormValid(newErrors)) return;

    setLoading(true);
    setServerError('');
    console.log("Target URL:", `${BASE_URL}/api/users`);
    alert(`Trying to connect to: ${BASE_URL}`);

    try {
      const { confirmPassword, ...payload } = fields;

      const res = await fetch(`${BASE_URL}/api/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setServerError(data.error || 'Registration failed. Please try again.');
        setLoading(false);
        return;
      }

      const tokenRes = await fetch(`${BASE_URL}/api/tokens`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: fields.username, password: fields.password }),
      });
      const tokenData = await tokenRes.json();

      if (tokenRes.ok) {
        await loginUser(tokenData.token, tokenData.user);
        router.replace('/(tabs)');
      } else {
        router.replace('/login');
      }
    } catch (error: any) {
      alert(`The real error is: ${error.message}`);
      setServerError('Could not connect to server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.logoRow}>
          <View style={styles.logoDot} />
          <Text style={styles.logoText}>wolt</Text>
        </View>
        <Text style={styles.title}>Create account</Text>
        <Text style={styles.subtitle}>Join us — it only takes a minute</Text>

        {serverError ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorBoxText}>{serverError}</Text>
          </View>
        ) : null}

        {/* Profile picture */}
        <Text style={styles.label}>Profile picture *</Text>
        <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
          {fields.profilePicture ? (
            <Image source={{ uri: fields.profilePicture }} style={styles.imagePreview} />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Text style={styles.imagePlaceholderText}>Tap to choose photo</Text>
              <Text style={styles.imageHint}>JPG, PNG — max 2MB</Text>
            </View>
          )}
        </TouchableOpacity>
        {errors.profilePicture ? <Text style={styles.fieldError}>{errors.profilePicture}</Text> : null}

        <Field label="Username" value={fields.username} error={errors.username}
          onChangeText={(v) => setField('username', v)} autoCapitalize="none" />
        <Field label="Display name" value={fields.displayName} error={errors.displayName}
          onChangeText={(v) => setField('displayName', v)} />
        <Field label="Full name" value={fields.name} error={errors.name}
          onChangeText={(v) => setField('name', v)} />
        <Field label="Phone" value={fields.phone} error={errors.phone}
          onChangeText={(v) => setField('phone', v)} keyboardType="phone-pad" />
        <Field label="Delivery address" value={fields.address} error={errors.address}
          onChangeText={(v) => setField('address', v)} />

        {/* Role selector */}
        <Text style={styles.label}>I am a *</Text>
        <View style={styles.roleRow}>
          <TouchableOpacity
            style={[styles.roleOption, fields.role === 'customer' && styles.roleSelected]}
            onPress={() => setField('role', 'customer')}
          >
            <Text style={styles.roleIcon}>🛍️</Text>
            <Text style={styles.roleLabel}>Customer</Text>
            <Text style={styles.roleDesc}>I want to order food</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.roleOption, fields.role === 'restaurant_owner' && styles.roleSelected]}
            onPress={() => setField('role', 'restaurant_owner')}
          >
            <Text style={styles.roleIcon}>🍽️</Text>
            <Text style={styles.roleLabel}>Restaurant Owner</Text>
            <Text style={styles.roleDesc}>I want to list my restaurant</Text>
          </TouchableOpacity>
        </View>
        {errors.role ? <Text style={styles.fieldError}>{errors.role}</Text> : null}

        <Field label="Password" value={fields.password} error={errors.password}
          onChangeText={(v) => setField('password', v)} secureTextEntry
          hint="Min 8 chars, must include letters and numbers" />
        <Field label="Confirm password" value={fields.confirmPassword} error={errors.confirmPassword}
          onChangeText={(v) => setField('confirmPassword', v)} secureTextEntry />

        <TouchableOpacity style={styles.button} onPress={handleSubmit} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Create account</Text>}
        </TouchableOpacity>

        <View style={styles.footerRow}>
          <Text style={styles.footerText}>Already have an account? </Text>
          <Link href="/login"><Text style={styles.footerLink}>Sign in</Text></Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field({
  label, value, onChangeText, error, secureTextEntry, autoCapitalize, keyboardType, hint,
}: {
  label: string; value: string; onChangeText: (v: string) => void; error?: string | null;
  secureTextEntry?: boolean; autoCapitalize?: 'none' | 'sentences'; keyboardType?: any; hint?: string;
}) {
  return (
    <View>
      <Text style={styles.label}>{label} *</Text>
      <TextInput
        style={[styles.input, error && styles.inputError]}
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={secureTextEntry}
        autoCapitalize={autoCapitalize ?? 'sentences'}
        keyboardType={keyboardType}
      />
      {error ? <Text style={styles.fieldError}>{error}</Text> : hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
}

const ACCENT = '#009de0';

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#fff' },
  container: { padding: 24, paddingBottom: 48 },
  logoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, gap: 8 },
  logoDot: { width: 11, height: 11, borderRadius: 6, backgroundColor: ACCENT },
  logoText: { fontSize: 22, fontWeight: '800', color: ACCENT },
  title: { fontSize: 26, fontWeight: '800', marginBottom: 4 },
  subtitle: { fontSize: 15, color: '#666', marginBottom: 24 },
  errorBox: { backgroundColor: '#fdecea', padding: 12, borderRadius: 10, marginBottom: 16 },
  errorBoxText: { color: '#c62828', fontSize: 14 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 6, marginTop: 16 },
  input: {
    borderWidth: 1, borderColor: '#ddd', borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 12, fontSize: 15,
  },
  inputError: { borderColor: '#c62828' },
  fieldError: { color: '#c62828', fontSize: 13, marginTop: 4 },
  hint: { color: '#999', fontSize: 12, marginTop: 4 },
  imagePicker: {
    width: 100, height: 100, borderRadius: 50, borderWidth: 1.5, borderColor: '#ddd',
    borderStyle: 'dashed', alignSelf: 'center', overflow: 'hidden', justifyContent: 'center',
  },
  imagePreview: { width: '100%', height: '100%' },
  imagePlaceholder: { alignItems: 'center', padding: 8 },
  imagePlaceholderText: { fontSize: 11, color: '#666', textAlign: 'center' },
  imageHint: { fontSize: 10, color: '#999', marginTop: 2 },
  roleRow: { flexDirection: 'row', gap: 12 },
  roleOption: {
    flex: 1, alignItems: 'center', gap: 4, padding: 16, borderRadius: 14,
    borderWidth: 2, borderColor: '#eee', backgroundColor: '#fafafa',
  },
  roleSelected: { borderColor: ACCENT, backgroundColor: '#e6f6fd' },
  roleIcon: { fontSize: 28 },
  roleLabel: { fontWeight: '700', fontSize: 14 },
  roleDesc: { fontSize: 11, color: '#888', textAlign: 'center' },
  button: {
    backgroundColor: ACCENT, borderRadius: 10, paddingVertical: 14,
    alignItems: 'center', marginTop: 28,
  },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  footerRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
  footerText: { color: '#666', fontSize: 14 },
  footerLink: { color: ACCENT, fontSize: 14, fontWeight: '600' },
});