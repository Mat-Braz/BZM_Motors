import BottomNav from "@/components/BottomNav";
import InicialPage from "@/src/screens/InicialPage";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import HomeScreens from "../../src/screens/HomeScreens";
import LoginScreen from "../../src/screens/LoginScreen";
import RegisterUser from "../../src/screens/RegisterUser";
import RegisterVehicle from "../../src/screens/RegisterVehicle";
import UserScreen from "../../src/screens/UserScreen";
import MyVehicles from "../../src/screens/MyVehicles";
import EditVehicle from "../../src/screens/EditVehicle";

export type RootStackParamList = {
  HomeScreens: undefined;
  RegisterUser: undefined;
  LoginScreen: undefined;
  UserScreen: undefined;
  InicialPage: undefined;
  BottomNav: undefined;
  RegisterVehicle: undefined;
  MyVehicles: undefined;
  EditVehicle: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootStack() {
  return (
    <Stack.Navigator
      initialRouteName="HomeScreens"
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="HomeScreens" component={HomeScreens} />
      <Stack.Screen name="RegisterUser" component={RegisterUser} />
      <Stack.Screen name="LoginScreen" component={LoginScreen} />
      <Stack.Screen name="UserScreen" component={UserScreen} />
      <Stack.Screen name="InicialPage" component={InicialPage} />
      <Stack.Screen name="BottomNav" component={BottomNav} />
      <Stack.Screen name="RegisterVehicle" component={RegisterVehicle} />
      <Stack.Screen name="MyVehicles" component={MyVehicles} />
      <Stack.Screen name="EditVehicle" component={EditVehicle} />
    </Stack.Navigator>
  );
}
