import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

import { AuthProvider, useAuth } from './context/AuthContext';

// Schermate Auth
import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';

// Schermate App
import MapScreen from './screens/MapScreen';
import BenchListScreen from './screens/BenchListScreen';
import BenchDetailScreen from './screens/BenchDetailScreen';
import AddBenchScreen from './screens/AddBenchScreen';
import ProfileScreen from './screens/ProfileScreen';

// Colori tema
export const COLORS = {
  primary: '#4CAF50',
  primaryDark: '#388E3C',
  accent: '#FF9800',
  background: '#F5F5F5',
  white: '#FFFFFF',
  text: '#212121',
  textLight: '#757575',
  border: '#E0E0E0',
  error: '#F44336',
  success: '#4CAF50',
};

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Tab Navigator (app principale)
function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (route.name === 'Map') {
            iconName = focused ? 'map' : 'map-outline';
          } else if (route.name === 'List') {
            iconName = focused ? 'list' : 'list-outline';
          } else if (route.name === 'Add') {
            iconName = focused ? 'add-circle' : 'add-circle-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          }
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textLight,
        tabBarStyle: {
          backgroundColor: COLORS.white,
          borderTopColor: COLORS.border,
          paddingBottom: 5,
          height: 60,
        },
        headerShown: false,
      })}
    >
      <Tab.Screen name="Map" component={MapScreen} options={{ title: 'Mappa' }} />
      <Tab.Screen name="List" component={BenchListScreen} options={{ title: 'Panchine' }} />
      <Tab.Screen name="Add" component={AddBenchScreen} options={{ title: 'Aggiungi' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profilo' }} />
    </Tab.Navigator>
  );
}

// Stack Navigator principale
function AppNavigator() {
  const { user, loading } = useAuth();

  if (loading) return null; // Splash screen o loading

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {user ? (
        <>
          <Stack.Screen name="Main" component={MainTabs} />
          <Stack.Screen
            name="BenchDetail"
            component={BenchDetailScreen}
            options={{ headerShown: true, title: 'Dettaglio panchina', headerTintColor: COLORS.primary }}
          />
        </>
      ) : (
        <>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
        </>
      )}
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer>
        <StatusBar style="auto" />
        <AppNavigator />
      </NavigationContainer>
    </AuthProvider>
  );
}
