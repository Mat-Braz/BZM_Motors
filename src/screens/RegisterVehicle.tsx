import { Feather, Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import BottomNav from "../../components/BottomNav";
import { carroService } from "../../services/carro_service";
import { Carro } from "../models/Carro";

const currentYear = new Date().getFullYear();

export default function RegisterVehicle() {
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [marca, setMarca] = useState("");
  const [modelo, setModelo] = useState("");
  const [ano, setAno] = useState("");
  const [preco, setPreco] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!marca.trim()) newErrors.marca = "Marca é obrigatória";
    if (!modelo.trim()) newErrors.modelo = "Modelo é obrigatório";

    if (!ano.trim()) {
      newErrors.ano = "Ano é obrigatório";
    } else if (!/^\d{4}$/.test(ano.trim())) {
      newErrors.ano = "Informe o ano com 4 dígitos";
    } else {
      const y = parseInt(ano, 10);
      if (y < 1900 || y > currentYear + 1) {
        newErrors.ano = `Ano deve estar entre 1900 e ${currentYear + 1}`;
      }
    }

    const precoNormalized = preco.trim().replace(",", ".");
    if (!preco.trim()) {
      newErrors.preco = "Preço é obrigatório";
    } else if (isNaN(Number(precoNormalized))) {
      newErrors.preco = "Preço deve ser numérico";
    } else if (Number(precoNormalized) <= 0) {
      newErrors.preco = "Preço deve ser maior que zero";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const clearFields = () => {
    setImageUri(null);
    setMarca("");
    setModelo("");
    setAno("");
    setPreco("");
    setErrors({});
  };

  const handleSave = async () => {
    if (!validate()) {
      Alert.alert(
        "Dados incompletos",
        "Preencha os campos obrigatórios corretamente. Os erros aparecem em vermelho abaixo de cada campo.",
      );
      return;
    }

    setSaving(true);
    try {
      const carro: Omit<Carro, "id"> = {
        // ← só isso muda
        marca: marca.trim(),
        modelo: modelo.trim(),
        ano: parseInt(ano, 10),
        preco: parseFloat(preco.trim().replace(",", ".")),
        ...(imageUri ? { imagem: imageUri } : {}),
      };

      await carroService.create(carro);
      Alert.alert("Sucesso", "Veículo cadastrado com sucesso");
      clearFields();
    } catch (error) {
      console.error("Erro ao cadastrar:", error);
      Alert.alert(
        "Erro",
        "Não foi possível cadastrar o veículo. Tente novamente.",
      );
    } finally {
      setSaving(false);
    }
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.5,
      base64: true,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAwareScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="always"
        enableOnAndroid={true}
        extraScrollHeight={24}
        extraHeight={0}
        enableAutomaticScroll={true}
        resetScrollToCoords={{ x: 0, y: 0 }}
      >
        {/* HERO preto superior */}
        <View style={styles.hero}>
          <Ionicons name="car-sport-outline" size={28} color="#FFFFFF" />
          <Text style={styles.headerTitle}>Cadastrar Veículo</Text>
          <Text style={styles.headerSub}>Preencha os dados do seu veículo</Text>
        </View>

        {/* FORMULÁRIO */}
        <View style={styles.form}>
          <Text style={styles.label}>Foto do Veículo</Text>
          <TouchableOpacity
            style={styles.imagePickerBtn}
            activeOpacity={0.8}
            onPress={pickImage}
          >
            {imageUri ? (
              <Image source={{ uri: imageUri }} style={styles.imagePreview} />
            ) : (
              <View style={styles.imagePlaceholder}>
                <Feather name="camera" size={32} color="#CCCCCC" />
                <Text style={styles.imagePlaceholderText}>
                  Toque para selecionar uma foto
                </Text>
              </View>
            )}
          </TouchableOpacity>

          <Text style={styles.label}>Marca</Text>
          <View style={styles.inputBox}>
            <Ionicons name="pricetag-outline" size={18} color="#888" />
            <TextInput
              placeholder="Ex: Chevrolet"
              placeholderTextColor="#AAAAAA"
              style={styles.input}
              value={marca}
              onChangeText={setMarca}
            />
          </View>
          {errors.marca ? (
            <Text style={styles.error}>{errors.marca}</Text>
          ) : null}

          <Text style={styles.label}>Modelo</Text>
          <View style={styles.inputBox}>
            <Ionicons name="car-outline" size={18} color="#888" />
            <TextInput
              placeholder="Ex: Astra 1.8 Sedan"
              placeholderTextColor="#AAAAAA"
              style={styles.input}
              value={modelo}
              onChangeText={setModelo}
            />
          </View>
          {errors.modelo ? (
            <Text style={styles.error}>{errors.modelo}</Text>
          ) : null}

          <Text style={styles.label}>Ano</Text>
          <View style={styles.inputBox}>
            <Ionicons name="calendar-outline" size={18} color="#888" />
            <TextInput
              placeholder="Ex: 2015"
              placeholderTextColor="#AAAAAA"
              style={styles.input}
              value={ano}
              onChangeText={setAno}
              keyboardType="number-pad"
              maxLength={4}
            />
          </View>
          {errors.ano ? <Text style={styles.error}>{errors.ano}</Text> : null}

          <Text style={styles.label}>Preço</Text>
          <View style={styles.inputBox}>
            <Text style={styles.currencySymbol}>R$</Text>
            <TextInput
              placeholder="0,00"
              placeholderTextColor="#AAAAAA"
              style={styles.input}
              value={preco}
              onChangeText={setPreco}
              keyboardType="numeric"
            />
          </View>
          {errors.preco ? (
            <Text style={styles.error}>{errors.preco}</Text>
          ) : null}

          <TouchableOpacity
            style={[styles.submitBtn, saving && styles.submitBtnDisabled]}
            activeOpacity={0.85}
            onPress={handleSave}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <View style={styles.submitBtnContent}>
                <Ionicons
                  name="checkmark-circle-outline"
                  size={20}
                  color="#fff"
                />
                <Text style={styles.submitText}>Cadastrar Veículo</Text>
              </View>
            )}
          </TouchableOpacity>

          <View style={{ height: 40 }} />
        </View>
      </KeyboardAwareScrollView>

      <BottomNav />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 120,
  },
  safe: {
    flex: 1,
    backgroundColor: "#111111",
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
  headerTitle: {
    marginTop: 10,
    color: "#FFFFFF",
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  headerSub: {
    marginTop: 6,
    color: "rgba(255,255,255,0.5)",
    fontSize: 13,
  },
  form: {
    backgroundColor: "#F4F4F4",
    paddingHorizontal: 20,
    paddingTop: 28,
  },
  label: {
    color: "#444444",
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 8,
    marginTop: 20,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: "#E8E8E8",
    paddingHorizontal: 14,
    height: 52,
    gap: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  input: {
    flex: 1,
    color: "#111111",
    fontSize: 14,
  },
  currencySymbol: {
    color: "#888888",
    fontSize: 14,
    fontWeight: "700",
  },
  imagePickerBtn: {
    borderRadius: 14,
    overflow: "hidden",
    borderWidth: 1.5,
    borderColor: "#E8E8E8",
    borderStyle: "dashed",
    backgroundColor: "#FFFFFF",
  },
  imagePlaceholder: {
    height: 160,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  imagePlaceholderText: {
    color: "#AAAAAA",
    fontSize: 13,
  },
  imagePreview: {
    width: "100%",
    height: 180,
  },
  error: {
    color: "#C62828",
    fontSize: 12,
    marginTop: 6,
  },
  submitBtnContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  submitBtn: {
    marginTop: 36,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: "#111111",
    borderRadius: 16,
    height: 54,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  submitBtnDisabled: {
    opacity: 0.7,
  },
  submitText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },
});
