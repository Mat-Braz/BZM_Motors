import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import React from "react";
import {
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { RootStackParamList } from "../../app/(tabs)/index";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function HomeScreens() {
  const navigation = useNavigation<NavigationProp>();

  return (
    <SafeAreaView style={styles.screen}>
      {/* Bloco preto superior */}
      <View style={styles.heroShape}>
        <Image
          style={styles.logoImg}
          source={require("../../assets/images/BZM_logo.png")}
        />
      </View>

      {/* Bloco branco inferior */}
      <View style={styles.bottomSheet}>
        <View style={styles.textArea}>
          <Text style={styles.titleText}>Bem-vindo</Text>
          <Text style={styles.sloganHome}>
            O carro dos seus sonhos está aqui
          </Text>
        </View>

        <View style={styles.container}>
          <TouchableOpacity
            style={styles.buttonPrimary}
            activeOpacity={0.85}
            onPress={() => navigation.navigate("LoginScreen")}
          >
            <Text style={styles.buttonPrimaryText}>Login</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.buttonSecondary}
            activeOpacity={0.85}
            onPress={() => navigation.navigate("RegisterUser")}
          >
            <Text style={styles.buttonSecondaryText}>Criar conta</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#111111", // fundo preto para não aparecer gap
  },

  heroShape: {
    flex: 0.7,
    backgroundColor: "#111111",
    alignItems: "center",
    justifyContent: "center",
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },

  logoImg: {
    width: 300,
    height: 400,
    resizeMode: "contain",
  },

  bottomSheet: {
    flex: 0.5,
    backgroundColor: "#F8F8F8",
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingTop: 36,
    paddingBottom: 48,
    paddingHorizontal: 28,
    alignItems: "center",
  },

  textArea: {
    alignItems: "center",
    marginBottom: 32,
  },

  titleText: {
    color: "#111111",
    fontSize: 32,
    fontWeight: "800",
    letterSpacing: -0.5,
  },

  sloganHome: {
    marginTop: 8,
    color: "#888888",
    fontSize: 14,
    textAlign: "center",
  },

  container: {
    width: "100%",
    alignItems: "center",
  },

  buttonPrimary: {
    width: "100%",
    height: 54,
    borderRadius: 16,
    backgroundColor: "#111111",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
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

  buttonSecondary: {
    width: "100%",
    height: 54,
    borderRadius: 16,
    backgroundColor: "#F8F8F8",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "#E0E0E0",
  },

  buttonSecondaryText: {
    color: "#111111",
    fontSize: 16,
    fontWeight: "700",
  },
});
