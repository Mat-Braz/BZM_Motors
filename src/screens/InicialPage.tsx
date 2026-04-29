import { Feather, Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { onValue, ref } from "firebase/database";
import React, { useEffect, useState } from "react";
import {
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { RootStackParamList } from "../../app/(tabs)/index";
import BottomNav from "../../components/BottomNav";
import { auth, database } from "../../services/connectionFirebase";
import { Carro } from "../models/Carro";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function HomeScreen() {
  const brands = [
    { id: "1", icon: "hexagon" as const },
    { id: "2", icon: "hexagon" as const },
    { id: "3", icon: "hexagon" as const },
    { id: "4", icon: "hexagon" as const },
    { id: "5", icon: "hexagon" as const },
  ];

  const [nomeUsuario, setNomeUsuario] = useState("Usuário");
  const [carros, setCarros] = useState<Carro[]>([]);
  const navigation = useNavigation<NavigationProp>();

  useEffect(() => {
    const carrosRef = ref(database, "carros");
    const unsubscribe = onValue(carrosRef, (snapshot) => {
      const data = snapshot.val();
      const list: Carro[] = [];
      if (data && typeof data === "object") {
        for (const id in data) {
          const row = data[id];
          if (row && typeof row === "object") {
            list.push({
              id,
              marca: String(row.marca ?? ""),
              modelo: String(row.modelo ?? ""),
              ano:
                typeof row.ano === "number"
                  ? row.ano
                  : Number(row.ano) || 0,
              preco:
                typeof row.preco === "number"
                  ? row.preco
                  : Number(row.preco) || 0,
              imagem: String(row.imagem ?? ""),
            });
          }
        }
      }
      list.sort((a, b) => (b.id || "").localeCompare(a.id || ""));
      setCarros(list);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const userAtual = auth.currentUser;
    if (userAtual) {
      const userRef = ref(database, `users/${userAtual.uid}`);
      const unsubscribeDb = onValue(userRef, (snapshot) => {
        const data = snapshot.val();
        const nomeCompleto = data?.nome || "";
        setNomeUsuario(nomeCompleto.split(" ")[0] || "Usuário");
      });
      return () => unsubscribeDb();
    }

    const unsubscribeAuth = auth.onAuthStateChanged((user) => {
      if (!user) return;
      const userRef = ref(database, `users/${user.uid}`);
      const unsubscribeDb = onValue(userRef, (snapshot) => {
        const data = snapshot.val();
        const nomeCompleto = data?.nome || "";
        setNomeUsuario(nomeCompleto.split(" ")[0] || "Usuário");
      });
      return () => unsubscribeDb();
    });

    return () => unsubscribeAuth();
  }, []);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.screen}>
        {/* ===== CONTEÚDO ROLÁVEL ===== */}
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* HERO */}
          <View style={styles.hero}>
            <View style={styles.heroMiddle}>
              <View>
                <Text style={styles.hello}>Olá, {nomeUsuario}</Text>
                <Text style={styles.sub}>Procure seu carro aqui</Text>
              </View>
            </View>

            <View style={styles.searchRow}>
              <View style={styles.searchBox}>
                <Feather name="search" size={18} color="#888" />
                <TextInput
                  placeholder="Pesquise aqui"
                  placeholderTextColor="#AAAAAA"
                  style={styles.searchInput}
                />
              </View>
              <TouchableOpacity activeOpacity={0.8} style={styles.filterBtn}>
                <Ionicons name="options-outline" size={18} color="#111" />
              </TouchableOpacity>
            </View>
          </View>

          {/* BOTÃO CADASTRAR VEÍCULO */}
          <View style={styles.section}>
            <TouchableOpacity
              activeOpacity={0.85}
              style={styles.registerVehicleBtn}
              onPress={() => navigation.navigate("RegisterVehicle")}
            >
              <Ionicons name="car-outline" size={22} color="#FFFFFF" />
              <Text style={styles.registerVehicleBtnText}>
                Cadastrar veículo
              </Text>
            </TouchableOpacity>
          </View>

          {/* MARCAS */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Marcas</Text>
              <TouchableOpacity activeOpacity={0.7}>
                <Text style={styles.seeAll}>Ver todas</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.brandsRow}>
              {brands.map((b) => (
                <TouchableOpacity
                  key={b.id}
                  style={styles.brandBox}
                  activeOpacity={0.85}
                >
                  <Feather name={b.icon} size={22} color="#111" />
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* ANÚNCIOS RECENTES */}
          <View style={[styles.section, { marginTop: 26 }]}>
            <Text style={styles.sectionTitle}>Anúncios Recentes</Text>

            {carros.length === 0 ? (
              <View style={[styles.card, styles.emptyVehicleCard]}>
                <Ionicons name="car-outline" size={48} color="#AAAAAA" />
                <Text style={styles.emptyVehicleText}>
                  Nenhum veículo registrado no sistema
                </Text>
              </View>
            ) : (
              <View style={styles.vehicleCardsColumn}>
                {carros.map((car) => {
                  const title = [car.marca, car.modelo]
                    .filter(Boolean)
                    .join(" ")
                    .trim();
                  const priceLabel =
                    car.preco > 0
                      ? car.preco.toLocaleString("pt-BR", {
                          style: "currency",
                          currency: "BRL",
                        })
                      : "—";
                  return (
                    <View key={car.id} style={styles.card}>
                      <Text style={styles.cardTitle}>
                        {title || "Veículo"}
                      </Text>
                      <Text style={styles.cardSub}>
                        {car.ano > 0 ? String(car.ano) : "Ano não informado"}
                      </Text>

                      <View style={styles.chipsRow}>
                        <View style={styles.chip}>
                          <Text style={styles.chipText}>{priceLabel}</Text>
                        </View>
                        {car.marca ? (
                          <View style={styles.chip}>
                            <Text style={styles.chipText} numberOfLines={1}>
                              {car.marca}
                            </Text>
                          </View>
                        ) : null}
                      </View>

                      {car.imagem ? (
                        <Image
                          source={{ uri: car.imagem }}
                          style={styles.imageArea}
                          resizeMode="cover"
                        />
                      ) : (
                        <View style={styles.imageArea} />
                      )}
                    </View>
                  );
                })}
              </View>
            )}
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>

        {/* ===== MENU FIXO ===== */}
        <BottomNav />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#F4F4F4",
  },

  screen: {
    flex: 1,
  },

  scrollContent: {
    paddingBottom: 20,
  },

  // HERO — bloco preto superior
  hero: {
    backgroundColor: "#111111",
    paddingHorizontal: 20,
    paddingTop: 48,
    paddingBottom: 28,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },

  heroMiddle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  hello: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.3,
  },

  sub: {
    marginTop: 4,
    color: "rgba(255,255,255,0.55)",
    fontSize: 14,
  },

  searchRow: {
    marginTop: 20,
    flexDirection: "row",
    alignItems: "center",
  },

  searchBox: {
    flex: 1,
    height: 46,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  searchInput: {
    flex: 1,
    fontSize: 14,
    color: "#111",
  },

  filterBtn: {
    width: 46,
    height: 46,
    marginLeft: 12,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  // SEÇÕES
  section: {
    marginTop: 24,
    paddingHorizontal: 20,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#111",
  },

  seeAll: {
    fontSize: 12,
    color: "#888",
  },

  brandsRow: {
    marginTop: 14,
    flexDirection: "row",
    justifyContent: "space-between",
  },

  brandBox: {
    width: 54,
    height: 54,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },

  // BOTÃO CADASTRAR VEÍCULO
  registerVehicleBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: "#111111",
    borderRadius: 16,
    paddingVertical: 18,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },

  registerVehicleBtnText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },

  // CARD
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },

  cardTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#111",
  },

  cardSub: {
    marginTop: 4,
    fontSize: 12,
    color: "#888",
  },

  chipsRow: {
    marginTop: 12,
    flexDirection: "row",
    gap: 8,
  },

  chip: {
    height: 28,
    borderRadius: 999,
    backgroundColor: "#111111",
    paddingHorizontal: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  chipText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "700",
  },

  imageArea: {
    marginTop: 14,
    height: 130,
    borderRadius: 12,
    backgroundColor: "#E5E5E5",
    overflow: "hidden",
  },

  vehicleCardsColumn: {
    marginTop: 14,
    gap: 12,
  },

  emptyVehicleCard: {
    marginTop: 14,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 36,
    gap: 14,
  },

  emptyVehicleText: {
    fontSize: 14,
    color: "#888",
    textAlign: "center",
    fontWeight: "600",
    paddingHorizontal: 12,
  },
});
