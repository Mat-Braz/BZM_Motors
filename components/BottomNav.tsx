import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { RootStackParamList } from "../app/(tabs)/index";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function BottomNav() {
  const navigation = useNavigation<NavigationProp>();

  return (
    <View style={styles.bottomWrap}>
      <View style={styles.bottomNav}>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => navigation.navigate("InicialPage")}
        >
          <Ionicons name="home" size={26} color="#FFFFFF" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem}>
          <Ionicons
            name="chatbubble-ellipses-outline"
            size={26}
            color="#FFFFFF"
          />
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem}>
          <Ionicons name="heart-outline" size={26} color="#FFFFFF" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => navigation.navigate("UserScreen")}
        >
          <Ionicons name="person-outline" size={26} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bottomWrap: {
    // ← sem position absolute
    paddingHorizontal: 24,
    paddingBottom: 22,
    paddingTop: 10,
    backgroundColor: "transparent",
  },

  bottomNav: {
    height: 66,
    borderRadius: 22,
    backgroundColor: "#0A0A0A",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingHorizontal: 12,
  },

  navItem: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
  },
});
