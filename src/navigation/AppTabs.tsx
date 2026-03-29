import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { ComponentProps } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { ResumenScreen } from '../screens/ResumenScreen';
import { VentaScreen } from '../screens/VentaScreen';
import { ProduccionScreen } from '../screens/ProduccionScreen';
import { HistorialScreen } from '../screens/HistorialScreen';
import { AjustesScreen } from '../screens/AjustesScreen';
import { colors } from '../theme';

const Tab = createBottomTabNavigator();

type IonName = ComponentProps<typeof Ionicons>['name'];

function tabIcon(name: IonName) {
  return function TabBarIcon({ color, size }: { color: string; size: number }) {
    return <Ionicons name={name} size={size} color={color} />;
  };
}

const FAB_SIZE = 56;

function VentaTabIcon({ focused }: { focused: boolean }) {
  return (
    <View style={styles.ventaWrap}>
      <View style={[styles.ventaFab, focused && styles.ventaFabFocused]}>
        <Ionicons name="cart" size={28} color="#fff" />
      </View>
    </View>
  );
}

export function AppTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: colors.brownieRich,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.bgCard,
          borderTopColor: colors.borderLight,
          borderTopWidth: 1,
          height: 68,
          paddingBottom: 10,
          paddingTop: 8,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600', marginTop: 2 },
        tabBarIconStyle: { marginTop: 2 },
        headerShown: false,
      }}
    >
      <Tab.Screen
        name="Resumen"
        component={ResumenScreen}
        options={{
          tabBarLabel: 'Resumen',
          tabBarIcon: tabIcon('stats-chart'),
        }}
      />
      <Tab.Screen
        name="Produccion"
        component={ProduccionScreen}
        options={{
          tabBarLabel: 'Producción',
          tabBarIcon: tabIcon('cube'),
        }}
      />
      <Tab.Screen
        name="Venta"
        component={VentaScreen}
        options={{
          tabBarLabel: 'Venta',
          tabBarIcon: ({ focused }) => <VentaTabIcon focused={focused} />,
          tabBarLabelStyle: { fontSize: 11, fontWeight: '700', marginTop: 12 },
        }}
      />
      <Tab.Screen
        name="Historial"
        component={HistorialScreen}
        options={{
          tabBarLabel: 'Historial',
          tabBarIcon: tabIcon('list'),
        }}
      />
      <Tab.Screen
        name="Ajustes"
        component={AjustesScreen}
        options={{
          tabBarLabel: 'Ajustes',
          tabBarIcon: tabIcon('settings-outline'),
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  ventaWrap: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: -26,
    paddingBottom: 2,
  },
  ventaFab: {
    width: FAB_SIZE,
    height: FAB_SIZE,
    borderRadius: FAB_SIZE / 2,
    backgroundColor: colors.brownieMid,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: colors.bgCard,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.28,
        shadowRadius: 10,
      },
      android: { elevation: 12 },
    }),
  },
  ventaFabFocused: {
    backgroundColor: colors.comboGreen,
    borderColor: colors.bgCard,
  },
  ventaLabel: {
    marginTop: 4,
    fontSize: 11,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  ventaLabelFocused: {
    color: colors.comboGreen,
  },
});
