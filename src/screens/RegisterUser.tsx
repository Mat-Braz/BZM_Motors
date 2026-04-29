import { Feather } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { ref, set } from "firebase/database";
import React, { useState } from "react";
import {
  ActivityIndicator,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { RootStackParamList } from "../../app/(tabs)/index";
import { auth, database } from "../../services/connectionFirebase";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

function aplicarMascaraTelefone(valor: string): string {
  const numeros = valor.replace(/\D/g, "").slice(0, 11);
  return numeros
    .replace(/(\d{2})(\d)/, "($1) $2")
    .replace(/(\d{5})(\d)/, "$1-$2");
}

function validarNome(nome: string): boolean {
  return /^[a-zA-ZÀ-ÿ\s]+$/.test(nome.trim()) && nome.trim().length >= 3;
}

function validarEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validarTelefone(telefone: string): boolean {
  return telefone.replace(/\D/g, "").length === 11;
}

function filtrarApenasLetras(valor: string): string {
  return valor.replace(/[^a-zA-ZÀ-ÿ\s]/g, "");
}

// ─── Regras de senha forte ───────────────────────────────────────────────────
const PASSWORD_RULES: { label: string; test: (s: string) => boolean }[] = [
  { label: "Mínimo 8 caracteres", test: (s) => s.length >= 8 },
  {
    label: "Pelo menos uma letra maiúscula (A–Z)",
    test: (s) => /[A-Z]/.test(s),
  },
  {
    label: "Pelo menos uma letra minúscula (a–z)",
    test: (s) => /[a-z]/.test(s),
  },
  { label: "Pelo menos um dígito (0–9)", test: (s) => /[0-9]/.test(s) },
  {
    label: "Pelo menos um caractere especial",
    test: (s) => /[^a-zA-Z0-9]/.test(s),
  },
];

function senhaAtendeRegras(senha: string): boolean {
  return PASSWORD_RULES.every((r) => r.test(senha));
}

function regrasFaltando(senha: string): string[] {
  return PASSWORD_RULES.filter((r) => !r.test(senha)).map((r) => r.label);
}
// ─────────────────────────────────────────────────────────────────────────────

export default function RegisterUser() {
  const navigation = useNavigation<NavigationProp>();

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [telefone, setTelefone] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [senhaFocada, setSenhaFocada] = useState(false);

  const [mensagem, setMensagem] = useState("");
  const [sucesso, setSucesso] = useState(false);
  const [loading, setLoading] = useState(false);

  function handleTelefone(valor: string) {
    setTelefone(aplicarMascaraTelefone(valor));
  }

  function handleNome(valor: string) {
    setNome(filtrarApenasLetras(valor));
  }

  function limparCampos() {
    setNome("");
    setEmail("");
    setTelefone("");
    setSenha("");
  }

  async function register() {
    setSucesso(false);
    setMensagem("");

    if (!nome || !email || !telefone || !senha) {
      setMensagem("Preencha todos os campos.");
      return;
    }
    if (!validarNome(nome)) {
      setMensagem(
        "O nome deve ter pelo menos 3 letras e não pode conter números ou símbolos.",
      );
      return;
    }
    if (!validarEmail(email)) {
      setMensagem("Digite um e-mail válido.");
      return;
    }
    if (!validarTelefone(telefone)) {
      setMensagem("Digite um telefone válido com DDD.");
      return;
    }

    // Valida senha forte usando trim
    const senhaLimpa = senha.trim();
    if (!senhaAtendeRegras(senhaLimpa)) {
      const faltando = regrasFaltando(senhaLimpa);
      setMensagem(`Senha fraca. Ajuste: ${faltando.join("; ")}.`);
      setSenhaFocada(true);
      return;
    }

    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        senhaLimpa,
      );
      const user = userCredential.user;

      await set(ref(database, "users/" + user.uid), {
        uid: user.uid,
        nome,
        telefone,
        email,
        createdAt: new Date().toISOString(),
      });

      setSucesso(true);
      setMensagem("Cadastro Concluído! Redirecionando para o Login!");
      limparCampos();
      setTimeout(() => navigation.navigate("LoginScreen"), 3000);
    } catch (error: unknown) {
      setSucesso(false);
      if (error instanceof Error && "code" in error) {
        const e = error as Error & { code: string };
        if (e.code === "auth/email-already-in-use") {
          setMensagem("Este e-mail já está em uso.");
        } else if (e.code === "auth/weak-password") {
          setMensagem("Siga os requisitos de senha forte listados abaixo.");
          setSenhaFocada(true);
        } else if (e.code === "auth/invalid-email") {
          setMensagem("E-mail inválido.");
        } else {
          setMensagem("Não foi possível criar a conta. Tente novamente.");
        }
      } else {
        setMensagem("Erro inesperado. Tente novamente.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#111111" />

      <KeyboardAwareScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        enableOnAndroid={true}
        extraScrollHeight={20}
        enableAutomaticScroll={true}
      >
        {/* Hero preto */}
        <View style={styles.heroShape}>
          <Text style={styles.title}>Criar Conta</Text>
          <Text style={styles.subtitle}>Cadastre-se para continuar</Text>
        </View>

        {/* Formulário */}
        <View style={styles.bottomSheet}>
          <View style={styles.form}>
            <View style={styles.inputWrapper}>
              <Feather name="user" size={20} color="#888" style={styles.icon} />
              <TextInput
                placeholder="Nome"
                placeholderTextColor="#AAAAAA"
                value={nome}
                onChangeText={handleNome}
                autoCapitalize="words"
                style={styles.input}
              />
            </View>

            <View style={styles.inputWrapper}>
              <Feather name="mail" size={20} color="#888" style={styles.icon} />
              <TextInput
                placeholder="E-mail"
                placeholderTextColor="#AAAAAA"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
                style={styles.input}
              />
            </View>

            <View style={styles.inputWrapper}>
              <Feather
                name="phone"
                size={20}
                color="#888"
                style={styles.icon}
              />
              <TextInput
                placeholder="Telefone"
                placeholderTextColor="#AAAAAA"
                keyboardType="phone-pad"
                value={telefone}
                onChangeText={handleTelefone}
                maxLength={15}
                style={styles.input}
              />
            </View>

            {/* Senha com ícone olho/olho-riscado */}
            <View style={styles.inputWrapper}>
              <Feather name="lock" size={20} color="#888" style={styles.icon} />
              <TextInput
                placeholder="Senha"
                placeholderTextColor="#AAAAAA"
                secureTextEntry={!mostrarSenha}
                value={senha}
                onChangeText={setSenha}
                onFocus={() => setSenhaFocada(true)}
                style={styles.input}
              />
              <TouchableOpacity
                onPress={() => setMostrarSenha((prev) => !prev)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Feather
                  name={mostrarSenha ? "eye-off" : "eye"}
                  size={20}
                  color="#888"
                />
              </TouchableOpacity>
            </View>

            {/* Bloco "Sua senha deve conter:" — aparece ao focar ou digitar */}
            {(senhaFocada || senha.length > 0) && (
              <View style={styles.regrasCaixa}>
                <Text style={styles.regrasTitle}>Sua senha deve conter:</Text>
                {PASSWORD_RULES.map((regra) => {
                  const ok = regra.test(senha.trim());
                  return (
                    <View key={regra.label} style={styles.regraLinha}>
                      <Feather
                        name={ok ? "check-circle" : "circle"}
                        size={14}
                        color={ok ? "#4CAF50" : "#BBBBBB"}
                      />
                      <Text
                        style={[
                          styles.regraTexto,
                          ok ? styles.regraOk : styles.regraFalta,
                        ]}
                      >
                        {regra.label}
                      </Text>
                    </View>
                  );
                })}
              </View>
            )}

            {loading && (
              <ActivityIndicator
                size="large"
                color="#111"
                style={{ marginBottom: 12 }}
              />
            )}

            {!!mensagem && (
              <Text
                style={[
                  styles.mensagem,
                  sucesso ? styles.mensagemSucesso : styles.mensagemErro,
                ]}
              >
                {mensagem}
              </Text>
            )}

            <TouchableOpacity
              style={[styles.buttonPrimary, loading && { opacity: 0.5 }]}
              onPress={register}
              activeOpacity={0.85}
              disabled={loading}
            >
              <Text style={styles.buttonPrimaryText}>Cadastrar</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => navigation.navigate("LoginScreen")}
            >
              <Text style={styles.loginText}>Já tenho uma conta ›</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#111111" },
  heroShape: {
    height: 260,
    backgroundColor: "#111111",
    alignItems: "center",
    justifyContent: "center",
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 32,
    fontWeight: "800",
    letterSpacing: -0.5,
    marginBottom: 8,
  },
  subtitle: {
    color: "rgba(255,255,255,0.5)",
    fontSize: 14,
    textAlign: "center",
  },
  bottomSheet: {
    flex: 1,
    backgroundColor: "#F8F8F8",
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingTop: 32,
    paddingHorizontal: 28,
    minHeight: 500,
  },
  form: { width: "100%", paddingBottom: 40 },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#E8E8E8",
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 54,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  icon: { marginRight: 12 },
  input: { flex: 1, color: "#111111", fontSize: 15 },

  // Bloco de regras
  regrasCaixa: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: "#E8E8E8",
    padding: 14,
    marginBottom: 16,
    gap: 8,
  },
  regrasTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: "#555555",
    marginBottom: 4,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  regraLinha: { flexDirection: "row", alignItems: "center", gap: 8 },
  regraTexto: { fontSize: 13 },
  regraOk: { color: "#4CAF50", fontWeight: "600" },
  regraFalta: { color: "#AAAAAA" },

  mensagem: { fontSize: 13, textAlign: "center", marginBottom: 10 },
  mensagemErro: { color: "#FF6B6B" },
  mensagemSucesso: { color: "#4CAF50" },
  buttonPrimary: {
    width: "100%",
    height: 54,
    borderRadius: 16,
    backgroundColor: "#111111",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonPrimaryText: { color: "#FFFFFF", fontSize: 16, fontWeight: "700" },
  loginText: {
    color: "#888888",
    fontSize: 14,
    textAlign: "center",
    marginTop: 22,
  },
});
