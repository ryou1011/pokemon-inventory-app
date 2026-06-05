import 'react-native-gesture-handler';
import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';

import { AuthProvider, useAuth } from './src/context/AuthContext';
import { colors } from './src/theme';

// Auth screens
import SignInScreen from './src/screens/auth/SignInScreen';
import OnboardingScreen from './src/screens/auth/OnboardingScreen';
import CreateWorkspaceScreen from './src/screens/auth/CreateWorkspaceScreen';
import JoinWorkspaceScreen from './src/screens/auth/JoinWorkspaceScreen';

// Tab screens
import HomeScreen from './src/screens/HomeScreen';
import InventoryScreen from './src/screens/InventoryScreen';
import PnLScreen from './src/screens/PnLScreen';

// Stack screens
import CardDetailScreen from './src/screens/CardDetailScreen';
import TransactionDetailScreen from './src/screens/TransactionDetailScreen';
import SettingsScreen from './src/screens/SettingsScreen';

// Transaction flow
import TransactionTypeScreen from './src/screens/transaction/TransactionTypeScreen';
import PhotoScreen from './src/screens/transaction/PhotoScreen';
import CardEntryScreen from './src/screens/transaction/CardEntryScreen';
import InventoryPickerScreen from './src/screens/transaction/InventoryPickerScreen';
import ReviewScreen from './src/screens/transaction/ReviewScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const linking = {
  prefixes: [Linking.createURL('/'), 'cardtracker://'],
  config: {
    screens: {
      JoinWorkspace: 'join/:inviteCode',
    },
  },
};

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          const icons = { Home: 'home-outline', Inventory: 'albums-outline', PnL: 'bar-chart-outline' };
          return <Ionicons name={icons[route.name]} size={size} color={color} />;
        },
        tabBarActiveTintColor: colors.activeTab,
        tabBarInactiveTintColor: colors.inactiveTab,
        headerShown: false,
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Inventory" component={InventoryScreen} />
      <Tab.Screen name="PnL" component={PnLScreen} options={{ tabBarLabel: 'P&L' }} />
    </Tab.Navigator>
  );
}

function AppNavigator() {
  const { session, workspace, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={colors.primaryButton} />
      </View>
    );
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!session ? (
        <>
          <Stack.Screen name="SignIn" component={SignInScreen} />
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
          <Stack.Screen name="CreateWorkspace" component={CreateWorkspaceScreen} />
          <Stack.Screen name="JoinWorkspace" component={JoinWorkspaceScreen} />
        </>
      ) : !workspace ? (
        <>
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
          <Stack.Screen name="CreateWorkspace" component={CreateWorkspaceScreen} />
          <Stack.Screen name="JoinWorkspace" component={JoinWorkspaceScreen} />
        </>
      ) : (
        <>
          <Stack.Screen name="MainTabs" component={MainTabs} />
          <Stack.Screen name="Settings" component={SettingsScreen} options={{ presentation: 'modal', headerShown: true, title: 'Settings' }} />
          <Stack.Screen name="CardDetail" component={CardDetailScreen} options={{ headerShown: true, title: 'Card Detail' }} />
          <Stack.Screen name="TransactionDetail" component={TransactionDetailScreen} options={{ headerShown: true, title: 'Transaction' }} />
          <Stack.Screen name="TransactionType" component={TransactionTypeScreen} options={{ headerShown: true, title: 'Log Transaction' }} />
          <Stack.Screen name="Photo" component={PhotoScreen} options={{ headerShown: true, title: 'Add Photo' }} />
          <Stack.Screen name="CardEntry" component={CardEntryScreen} options={{ headerShown: true, title: 'Cards' }} />
          <Stack.Screen name="InventoryPicker" component={InventoryPickerScreen} options={{ headerShown: true, title: 'Select Cards' }} />
          <Stack.Screen name="Review" component={ReviewScreen} options={{ headerShown: true, title: 'Review' }} />
        </>
      )}
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AuthProvider>
        <NavigationContainer linking={linking}>
          <AppNavigator />
        </NavigationContainer>
      </AuthProvider>
    </GestureHandlerRootView>
  );
}
