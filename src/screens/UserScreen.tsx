import { Feather, Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { signOut, updatePassword } from "firebase/auth";
import { onValue, ref, update } from "firebase/database";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  LayoutAnimation,
  Platform,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  UIManager,
  View,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { TextInputMask } from "react-native-masked-text";
import { RootStackParamList } from "../../app/(tabs)/index";
import BottomNav from "../../components/BottomNav";
import { auth, database } from "../../services/connectionFirebase";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

if (
  Platform.OS === "android" &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function UserScreen() {
  const navigation = useNavigation<NavigationProp>();

  // Estados do header (somente leitura)
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [telefone, setTelefone] = useState("");

  // Estados separados para edição (não afetam o header enquanto digita)
  const [nomeEdit, setNomeEdit] = useState("");
  const [telefoneEdit, setTelefoneEdit] = useState("");

  const [novaSenha, setNovaSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [mostrarNovaSenha, setMostrarNovaSenha] = useState(false);
  const [mostrarConfirmarSenha, setMostrarConfirmarSenha] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [alterandoSenha, setAlterandoSenha] = useState(false);
  const [saindo, setSaindo] = useState(false);
  const [mensagemPerfil, setMensagemPerfil] = useState("");
  const [sucessoPerfil, setSucessoPerfil] = useState(false);
  const [mensagemSenha, setMensagemSenha] = useState("");
  const [sucessoSenha, setSucessoSenha] = useState(false);
  const [perfilAberto, setPerfilAberto] = useState(false);
  const [senhaAberta, setSenhaAberta] = useState(false);

  const showAlert = (title: string, message: string, onOk?: () => void) => {
    if (Platform.OS === "web") {
      window.alert(`${title}\n\n${message}`);
      if (onOk) onOk();
    } else {
      Alert.alert(title, message, [{ text: "OK", onPress: onOk }]);
    }
  };

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) {
      setNome("Usuário não autenticado");
      setEmail("Faça login para visualizar o perfil");
      setTelefone("");
      setCarregando(false);
      return;
    }

    const userRef = ref(database, `users/${user.uid}`);
    const unsubscribe = onValue(
      userRef,
      (snapshot) => {
        const data = snapshot.val();
        if (data) {
          setNome(data.nome || "");
          setEmail(data.email || user.email || "");
          setTelefone(data.telefone || "");
          // Popula os campos de edição separadamente
          setNomeEdit(data.nome || "");
          setTelefoneEdit(data.telefone || "");
        } else {
          setNome(user.displayName || "");
          setEmail(user.email || "");
          setTelefone("");
          setNomeEdit(user.displayName || "");
          setTelefoneEdit("");
        }
        setCarregando(false);
      },
      () => {
        setMensagemPerfil("Não foi possível carregar os dados do perfil.");
        setCarregando(false);
      },
    );

    return () => unsubscribe();
  }, []);

  function togglePerfil() {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setPerfilAberto((prev) => !prev);
  }

  function toggleSenha() {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setSenhaAberta((prev) => !prev);
  }

  async function handleUpdate(): Promise<void> {
    if (!nomeEdit || !telefoneEdit) {
      showAlert("Atenção", "Preencha todos os campos!");
      return;
    }
    const user = auth.currentUser;
    if (!user) {
      showAlert("Erro", "Usuário não autenticado.");
      return;
    }
    try {
      setSalvando(true);
      setMensagemPerfil("");
      setSucessoPerfil(false);

      await update(ref(database, `users/${user.uid}`), {
        nome: nomeEdit,
        telefone: telefoneEdit,
        updatedAt: new Date().toISOString(),
      });

      // Só atualiza o header após salvar com sucesso
      setNome(nomeEdit);
      setTelefone(telefoneEdit);

      setSucessoPerfil(true);
      setMensagemPerfil("Perfil atualizado com sucesso!");
    } catch (error: any) {
      setSucessoPerfil(false);
      setMensagemPerfil(error.message || "Erro ao atualizar perfil.");
    } finally {
      setSalvando(false);
    }
  }

  async function handleChangePassword(): Promise<void> {
    if (!novaSenha || !confirmarSenha) {
      setMensagemSenha("Preencha todos os campos!");
      setSucessoSenha(false);
      return;
    }
    if (novaSenha.length < 6) {
      setMensagemSenha("A senha deve ter no mínimo 6 caracteres.");
      setSucessoSenha(false);
      return;
    }
    if (novaSenha !== confirmarSenha) {
      setMensagemSenha("As senhas não coincidem.");
      setSucessoSenha(false);
      return;
    }
    const user = auth.currentUser;
    if (!user) {
      setMensagemSenha("Usuário não autenticado.");
      setSucessoSenha(false);
      return;
    }
    try {
      setAlterandoSenha(true);
      setMensagemSenha("");
      setSucessoSenha(false);
      await updatePassword(user, novaSenha);
      setNovaSenha("");
      setConfirmarSenha("");
      setSucessoSenha(true);
      setMensagemSenha("Senha alterada com sucesso!");
    } catch (error: any) {
      setSucessoSenha(false);
      setMensagemSenha(
        error.code === "auth/requires-recent-login"
          ? "Por segurança, faça login novamente para alterar a senha."
          : error.message || "Erro ao alterar senha.",
      );
    } finally {
      setAlterandoSenha(false);
    }
  }

  async function handleLogout(): Promise<void> {
    try {
      setSaindo(true);
      await signOut(auth);
      navigation.navigate("HomeScreens");
    } catch {
      setMensagemPerfil("Não foi possível sair da conta.");
    } finally {
      setSaindo(false);
    }
  }

  if (carregando) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#F4F4F4" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#111111" />
          <Text style={styles.loadingText}>Carregando perfil...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#111111" />

      <KeyboardAwareScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        enableOnAndroid={true}
        extraScrollHeight={20}
        enableAutomaticScroll={true}
      >
        {/* HERO preto superior — usa nome/email/telefone (header) */}
        <View style={styles.hero}>
          <View style={styles.avatarOuter}>
            <View style={styles.avatarInner}>
              <Feather name="user" size={44} color="#FFFFFF" />
            </View>
          </View>
          <Text style={styles.userName}>{nome || "Usuário"}</Text>
          <Text style={styles.userEmail}>
            {email || "Sem e-mail cadastrado"}
          </Text>
          {!!telefone && <Text style={styles.userPhone}>{telefone}</Text>}
        </View>

        {/* CONTEÚDO */}
        <View style={styles.content}>
          {/* Alterar Perfil */}
          <View style={styles.menuCard}>
            <TouchableOpacity
              style={styles.menuHeader}
              activeOpacity={0.85}
              onPress={togglePerfil}
            >
              <View style={styles.menuLeft}>
                <View style={styles.sectionIconCircle}>
                  <Feather name="edit-2" size={16} color="#111111" />
                </View>
                <Text style={styles.menuTitle}>Alterar Perfil</Text>
              </View>
              <Feather
                name={perfilAberto ? "chevron-up" : "chevron-down"}
                size={20}
                color="#888888"
              />
            </TouchableOpacity>

            {perfilAberto && (
              <View style={styles.dropdownContent}>
                {/* Usa nomeEdit — não afeta o header */}
                <View style={styles.inputWrapper}>
                  <Feather
                    name="user"
                    size={18}
                    color="#888"
                    style={styles.icon}
                  />
                  <TextInput
                    placeholder="Nome"
                    placeholderTextColor="#AAAAAA"
                    value={nomeEdit}
                    onChangeText={setNomeEdit}
                    style={styles.input}
                  />
                </View>

                {/* Usa telefoneEdit — não afeta o header */}
                <View style={styles.inputWrapper}>
                  <Feather
                    name="phone"
                    size={18}
                    color="#888"
                    style={styles.icon}
                  />
                  <TextInputMask
                    type={"cel-phone"}
                    options={{
                      maskType: "BRL",
                      withDDD: true,
                      dddMask: "(99) ",
                    }}
                    placeholder="(11) 99999-9999"
                    placeholderTextColor="#AAAAAA"
                    value={telefoneEdit}
                    onChangeText={setTelefoneEdit}
                    keyboardType="phone-pad"
                    style={styles.input}
                  />
                </View>

                {!!mensagemPerfil && (
                  <Text
                    style={[
                      styles.messageText,
                      sucessoPerfil
                        ? styles.messageSuccess
                        : styles.messageError,
                    ]}
                  >
                    {mensagemPerfil}
                  </Text>
                )}

                <TouchableOpacity
                  style={[styles.button, salvando && { opacity: 0.6 }]}
                  activeOpacity={0.85}
                  onPress={handleUpdate}
                  disabled={salvando}
                >
                  {salvando ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <Text style={styles.buttonText}>Salvar Alterações</Text>
                  )}
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* Alterar Senha */}
          <View style={styles.menuCard}>
            <TouchableOpacity
              style={styles.menuHeader}
              activeOpacity={0.85}
              onPress={toggleSenha}
            >
              <View style={styles.menuLeft}>
                <View style={styles.sectionIconCircle}>
                  <Feather name="lock" size={16} color="#111111" />
                </View>
                <Text style={styles.menuTitle}>Alterar Senha</Text>
              </View>
              <Feather
                name={senhaAberta ? "chevron-up" : "chevron-down"}
                size={20}
                color="#888888"
              />
            </TouchableOpacity>

            {senhaAberta && (
              <View style={styles.dropdownContent}>
                <View style={styles.inputWrapper}>
                  <Feather
                    name="lock"
                    size={18}
                    color="#888"
                    style={styles.icon}
                  />
                  <TextInput
                    placeholder="Nova senha"
                    placeholderTextColor="#AAAAAA"
                    value={novaSenha}
                    onChangeText={setNovaSenha}
                    secureTextEntry={!mostrarNovaSenha}
                    style={styles.input}
                  />
                  <TouchableOpacity
                    onPress={() => setMostrarNovaSenha((prev) => !prev)}
                  >
                    <Feather
                      name={mostrarNovaSenha ? "eye-off" : "eye"}
                      size={18}
                      color="#888"
                    />
                  </TouchableOpacity>
                </View>

                <View style={styles.inputWrapper}>
                  <Feather
                    name="check-circle"
                    size={18}
                    color="#888"
                    style={styles.icon}
                  />
                  <TextInput
                    placeholder="Confirmar nova senha"
                    placeholderTextColor="#AAAAAA"
                    value={confirmarSenha}
                    onChangeText={setConfirmarSenha}
                    secureTextEntry={!mostrarConfirmarSenha}
                    style={styles.input}
                  />
                  <TouchableOpacity
                    onPress={() => setMostrarConfirmarSenha((prev) => !prev)}
                  >
                    <Feather
                      name={mostrarConfirmarSenha ? "eye-off" : "eye"}
                      size={18}
                      color="#888"
                    />
                  </TouchableOpacity>
                </View>

                {!!mensagemSenha && (
                  <Text
                    style={[
                      styles.messageText,
                      sucessoSenha
                        ? styles.messageSuccess
                        : styles.messageError,
                    ]}
                  >
                    {mensagemSenha}
                  </Text>
                )}

                <TouchableOpacity
                  style={[styles.button, alterandoSenha && { opacity: 0.6 }]}
                  activeOpacity={0.85}
                  onPress={handleChangePassword}
                  disabled={alterandoSenha}
                >
                  {alterandoSenha ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <Text style={styles.buttonText}>Alterar Senha</Text>
                  )}
                </TouchableOpacity>
              </View>
            )}
          </View>

          <TouchableOpacity
            style={styles.veiculosButton}
            activeOpacity={0.85}
            onPress={() => navigation.navigate("MyVehicles")}
          >
            <View style={styles.veiculosButtonLeft}>
              <Ionicons name="car-sport-outline" size={24} color="#FFFFFF" />
              <Text style={styles.veiculosButtonLabel}>
                Veículos cadastrados
              </Text>
            </View>
            <Feather
              name="chevron-right"
              size={22}
              color="rgba(255,255,255,0.6)"
            />
          </TouchableOpacity>

          {/* Logout */}
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleLogout}
            activeOpacity={0.85}
            disabled={saindo}
          >
            <Feather name="log-out" size={18} color="#FF6B6B" />
            <Text style={styles.logoutText}>
              {saindo ? "Saindo..." : "Sair da conta"}
            </Text>
          </TouchableOpacity>

          <View style={{ height: 40 }} />
        </View>
      </KeyboardAwareScrollView>

      <BottomNav />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F4F4",
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F4F4F4",
  },
  loadingText: {
    color: "#111111",
    marginTop: 14,
    fontSize: 15,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  hero: {
    backgroundColor: "#111111",
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 54,
    paddingBottom: 32,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  avatarOuter: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  avatarInner: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: "rgba(255,255,255,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  userName: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 4,
  },
  userEmail: {
    color: "rgba(255,255,255,0.55)",
    fontSize: 13,
    textAlign: "center",
    marginBottom: 2,
  },
  userPhone: {
    color: "rgba(255,255,255,0.4)",
    fontSize: 13,
    textAlign: "center",
  },
  content: {
    backgroundColor: "#F4F4F4",
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  menuCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    marginBottom: 14,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  menuHeader: {
    minHeight: 64,
    paddingHorizontal: 18,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  menuLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  menuTitle: {
    color: "#111111",
    fontSize: 16,
    fontWeight: "700",
  },
  sectionIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#F0F0F0",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  dropdownContent: {
    paddingHorizontal: 18,
    paddingBottom: 18,
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: "#F0F0F0",
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8F8F8",
    borderWidth: 1.5,
    borderColor: "#E8E8E8",
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 52,
    marginBottom: 12,
  },
  icon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    color: "#111111",
    fontSize: 14,
  },
  messageText: {
    fontSize: 13,
    textAlign: "center",
    marginBottom: 10,
  },
  messageError: { color: "#FF6B6B" },
  messageSuccess: { color: "#4CAF50" },
  veiculosButton: {
    minHeight: 54,
    borderRadius: 16,
    backgroundColor: "#111111",
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 3,
  },
  veiculosButtonLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  veiculosButtonLabel: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  button: {
    height: 50,
    borderRadius: 14,
    backgroundColor: "#111111",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 3,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
  logoutButton: {
    height: 54,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: "#FFE0E0",
    backgroundColor: "#FFF5F5",
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 10,
    marginTop: 4,
  },
  logoutText: {
    color: "#FF6B6B",
    fontSize: 15,
    fontWeight: "700",
  },
});
