import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { useAuth } from '../AuthContext';
import { COLORS, shared } from '../styles';

/* DEMO — borrar antes de prod: these two constants and the "Usar cuenta demo" button.
   An account the DemoSeeder creates (api/src/Infrastructure/Seeding/DemoSeeder.cs), with the
   password from Seed:DemoPassword. Same as the web's (web/src/components/auth/LoginForm). */
const DEMO_EMAIL = 'developer@req2ticket.com';
const DEMO_PASSWORD = 'Passw0rd!';

/* Email and password against POST /api/auth/login. When it works there is nothing to navigate:
   App.jsx sees the new session and swaps this screen for the projects. */
export function LoginScreen() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const canSend = email.trim() !== '' && password !== '' && !sending;

  async function handleSubmit() {
    setSending(true);
    setError('');
    try {
      await login(email.trim(), password);
    } catch (err) {
      // Only on failure: on success this screen is already gone.
      setError(err.message);
      setSending(false);
    }
  }

  // DEMO — borrar antes de prod. It only fills the form: entering is still "Entrar".
  function fillDemoAccount() {
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
    setError('');
  }

  return (
    <View style={[shared.screen, styles.container]}>
      <Text style={styles.brand}>Req2Ticket</Text>

      <TextInput
        style={styles.input}
        placeholder="tu@empresa.com"
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
        editable={!sending}
      />
      {/* The toggle sits inside the box, at the right, like the web's eye button. */}
      <View style={styles.passwordBox}>
        <TextInput
          style={styles.passwordInput}
          placeholder="Contraseña"
          secureTextEntry={!showPassword}
          autoCapitalize="none"
          autoCorrect={false}
          value={password}
          onChangeText={setPassword}
          editable={!sending}
          onSubmitEditing={canSend ? handleSubmit : undefined}
        />
        <Pressable
          style={styles.toggle}
          onPress={() => setShowPassword(!showPassword)}
          accessibilityRole="button"
          accessibilityLabel={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
        >
          <Text style={styles.toggleText}>{showPassword ? 'Ocultar' : 'Mostrar'}</Text>
        </Pressable>
      </View>

      <Pressable
        style={[styles.button, !canSend && styles.buttonDisabled]}
        onPress={handleSubmit}
        disabled={!canSend}
      >
        {sending ? <ActivityIndicator color="#ffffff" /> : <Text style={styles.buttonText}>Entrar</Text>}
      </Pressable>

      {error !== '' && <Text style={[shared.error, styles.error]}>{error}</Text>}

      {/* DEMO — borrar antes de prod. */}
      <Pressable style={styles.demoButton} onPress={fillDemoAccount} disabled={sending}>
        <Text style={styles.demoText}>Usar cuenta demo (Developer)</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
  brand: {
    color: COLORS.label,
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 12,
  },
  input: {
    backgroundColor: COLORS.card,
    borderColor: COLORS.separator,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 17,
    color: COLORS.label,
  },
  passwordBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderColor: COLORS.separator,
    borderWidth: 1,
    borderRadius: 10,
  },
  passwordInput: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 17,
    color: COLORS.label,
  },
  toggle: {
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  toggleText: {
    color: COLORS.blue,
    fontSize: 15,
    fontWeight: '500',
  },
  demoButton: {
    alignItems: 'center',
    paddingVertical: 10,
    marginTop: 8,
  },
  demoText: {
    color: COLORS.blue,
    fontSize: 15,
  },
  button: {
    backgroundColor: COLORS.blue,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: '600',
  },
  error: {
    marginTop: 4,
  },
});
