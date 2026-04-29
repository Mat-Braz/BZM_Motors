import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { onValue, ref, remove } from "firebase/database";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import BottomNav from "../../components/BottomNav";
import { database } from "../../services/connectionFirebase";
import { Carro } from "../models/Carro";

export default function MyVehicles() {
  const [carros, setCarros] = useState<Carro[]>([]);
  const navigation = useNavigation<any>();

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
              ano: typeof row.ano === "number" ? row.ano : Number(row.ano) || 0,
              preco:
                typeof row.preco === "number"
                  ? row.preco
                  : Number(row.preco) || 0,
              imagem: row.imagem ? String(row.imagem) : undefined,
            });
          }
        }
      }
      list.sort((a, b) => (b.id || "").localeCompare(a.id || ""));
      setCarros(list);
    });
    return () => unsubscribe();
  }, []);

  const handleDelete = (id: string, nome: string) => {
    Alert.alert("Excluir veículo", `Deseja realmente excluir o "${nome}"?`, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: async () => {
          try {
            // Remove do Firebase
            await remove(ref(database, `carros/${id}`));

            // Feedback opcional para o usuário
            Alert.alert("Sucesso", "Veículo removido com sucesso.");
          } catch (error) {
            console.error("Erro ao excluir:", error);
            Alert.alert("Erro", "Não foi possível excluir o veículo.");
          }
        },
      },
    ]);
  };

  const handleEdit = (carro: Carro) => {
    navigation.navigate("EditVehicle", { carro });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.screen}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* HERO */}
          <View style={styles.hero}>
            <Ionicons name="car-sport-outline" size={28} color="#FFFFFF" />
            <Text style={styles.heroTitle}>Meus Veículos</Text>
            <Text style={styles.heroSub}>
              {carros.length > 0
                ? `${carros.length} veículo${carros.length > 1 ? "s" : ""} cadastrado${carros.length > 1 ? "s" : ""}`
                : "Nenhum veículo cadastrado"}
            </Text>
          </View>

          {/* LISTA */}
          <View style={styles.section}>
            {carros.length === 0 ? (
              <View style={[styles.card, styles.emptyCard]}>
                <Ionicons name="car-outline" size={48} color="#AAAAAA" />
                <Text style={styles.emptyText}>
                  Nenhum veículo registrado no sistema
                </Text>
                <TouchableOpacity
                  style={styles.addBtn}
                  activeOpacity={0.85}
                  onPress={() => navigation.navigate("RegisterVehicle")}
                >
                  <Ionicons name="add-circle-outline" size={18} color="#FFF" />
                  <Text style={styles.addBtnText}>Cadastrar veículo</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.cardsColumn}>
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
                      {/* Imagem */}
                      {car.imagem ? (
                        <Image
                          source={{ uri: car.imagem }}
                          style={styles.imageArea}
                          resizeMode="cover"
                        />
                      ) : (
                        <View
                          style={[styles.imageArea, styles.imagePlaceholder]}
                        >
                          <Ionicons
                            name="car-outline"
                            size={36}
                            color="#CCCCCC"
                          />
                        </View>
                      )}

                      {/* Infos */}
                      <Text style={styles.cardTitle}>{title || "Veículo"}</Text>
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

                      {/* Botões */}
                      <View style={styles.actionsRow}>
                        <TouchableOpacity
                          style={[styles.actionBtn, styles.editBtn]}
                          activeOpacity={0.8}
                          onPress={() => handleEdit(car)}
                        >
                          <Ionicons
                            name="create-outline"
                            size={18}
                            color="#111"
                          />
                          <Text style={styles.editBtnText}>Editar</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={[styles.actionBtn, styles.deleteBtn]}
                          activeOpacity={0.8}
                          onPress={() =>
                            handleDelete(car.id!, title || "Veículo")
                          }
                        >
                          <Ionicons
                            name="trash-outline"
                            size={18}
                            color="#FFF"
                          />
                          <Text style={styles.deleteBtnText}>Excluir</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>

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

  // HERO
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
  heroTitle: {
    marginTop: 10,
    color: "#FFFFFF",
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  heroSub: {
    marginTop: 6,
    color: "rgba(255,255,255,0.5)",
    fontSize: 13,
  },

  // SEÇÃO
  section: {
    marginTop: 24,
    paddingHorizontal: 20,
  },
  cardsColumn: {
    gap: 16,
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
  imageArea: {
    width: "100%",
    height: 160,
    borderRadius: 12,
    marginBottom: 14,
    backgroundColor: "#E5E5E5",
    overflow: "hidden",
  },
  imagePlaceholder: {
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    fontSize: 16,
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

  // BOTÕES
  actionsRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 16,
  },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    height: 44,
    borderRadius: 12,
  },
  editBtn: {
    backgroundColor: "#F4F4F4",
    borderWidth: 1.5,
    borderColor: "#E0E0E0",
  },
  editBtnText: {
    color: "#111",
    fontSize: 14,
    fontWeight: "700",
  },
  deleteBtn: {
    backgroundColor: "#111111",
  },
  deleteBtnText: {
    color: "#FFF",
    fontSize: 14,
    fontWeight: "700",
  },

  // ESTADO VAZIO
  emptyCard: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 40,
    gap: 14,
  },
  emptyText: {
    fontSize: 14,
    color: "#888",
    textAlign: "center",
    fontWeight: "600",
    paddingHorizontal: 12,
  },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#111111",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 6,
  },
  addBtnText: {
    color: "#FFF",
    fontWeight: "700",
    fontSize: 14,
  },
});
