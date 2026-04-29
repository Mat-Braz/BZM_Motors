import { Feather } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { signInWithEmailAndPassword } from "firebase/auth";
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
import { auth } from "../../services/connectionFirebase";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function LoginUser() {
  const navigation = useNavigation<NavigationProp>();
  const [email, setEmail] = useState<string>("");
  const [senha, setSenha] = useState<string>("");
  const [mostrarSenha, setMostrarSenha] = useState<boolean>(false);
  const [mensagem, setMensagem] = useState<string>("");
  const [sucesso, setSucesso] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const handleLogin = async (): Promise<void> => {
    setMensagem("");
    setSucesso(false);

    if (!email.trim() || !senha.trim()) {
      setMensagem("Por favor, preencha todos os campos.");
      return;
    }
    if (!emailRegex.test(email.trim())) {
      setMensagem("Por favor, insira um e-mail válido.");
      return;
    }
    if (senha.length < 6) {
      setMensagem("A senha deve ter pelo menos 6 caracteres.");
      return;
    }

    setLoading(true);

    try {
      await signInWithEmailAndPassword(auth, email.trim(), senha);
      setSucesso(true);
      navigation.navigate("InicialPage");
    } catch (error: unknown) {
      setLoading(false);
      setSucesso(false);

      if (error instanceof Error && "code" in error) {
        const firebaseError = error as Error & { code: string };
        switch (firebaseError.code) {
          case "auth/user-not-found":
            setMensagem("Usuário não encontrado.");
            break;
          case "auth/wrong-password":
            setMensagem("Senha incorreta.");
            break;
          case "auth/invalid-email":
            setMensagem("E-mail inválido.");
            break;
          case "auth/invalid-credential":
            setMensagem("Credenciais inválidas. Verifique e-mail e senha.");
            break;
          case "auth/too-many-requests":
            setMensagem("Muitas tentativas. Tente novamente mais tarde.");
            break;
          case "auth/network-request-failed":
            setMensagem("Sem conexão com a internet.");
            break;
          case "auth/user-disabled":
            setMensagem("Esta conta foi desativada.");
            break;
          default:
            setMensagem("Erro ao fazer login. Tente novamente.");
        }
      } else {
        setMensagem("Erro inesperado. Tente novamente.");
      }
    }
  };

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
        {/* Bloco preto superior */}
        <View style={styles.heroShape}>
          <Text style={styles.title}>Bem-vindo</Text>
          <Text style={styles.subtitle}>Faça login para continuar</Text>
        </View>

        {/* Bloco branco inferior */}
        <View style={styles.bottomSheet}>
          <View style={styles.form}>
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

            {/* Senha com ícone olho/olho-riscado */}
            <View style={styles.inputWrapper}>
              <Feather name="lock" size={20} color="#888" style={styles.icon} />
              <TextInput
                placeholder="Senha"
                placeholderTextColor="#AAAAAA"
                secureTextEntry={!mostrarSenha}
                value={senha}
                onChangeText={setSenha}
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

            <TouchableOpacity activeOpacity={0.7}>
              <Text style={styles.esqueceuSenha}>Esqueceu a senha?</Text>
            </TouchableOpacity>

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
              activeOpacity={0.85}
              onPress={handleLogin}
              disabled={loading}
            >
              <Text style={styles.buttonPrimaryText}>Entrar</Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => navigation.navigate("RegisterUser")}
            >
              <Text style={styles.cadastroText}>Não tenho uma conta ›</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#111111",
  },
  heroShape: {
    height: 320,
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
    paddingTop: 36,
    paddingHorizontal: 28,
    minHeight: 420,
  },
  form: {
    width: "100%",
    paddingBottom: 40,
  },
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
  icon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    color: "#111111",
    fontSize: 15,
  },
  esqueceuSenha: {
    color: "#888888",
    fontSize: 13,
    textAlign: "right",
    marginBottom: 24,
    marginTop: -4,
  },
  mensagem: {
    fontSize: 13,
    textAlign: "center",
    marginBottom: 10,
  },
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
  buttonPrimaryText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  cadastroText: {
    color: "#888888",
    fontSize: 14,
    textAlign: "center",
    marginTop: 22,
  },
});
