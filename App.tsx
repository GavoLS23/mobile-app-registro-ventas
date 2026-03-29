import { ActivityIndicator, View, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { VentasProvider, useVentas } from './src/context/VentasContext';
import { AppTabs } from './src/navigation/AppTabs';
import { ToastHost } from './src/components/ToastHost';
import { VentaSuccessModal } from './src/components/VentaSuccessModal';
import { colors } from './src/theme';

function Root() {
  const { ready } = useVentas();
  if (!ready) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={colors.brownieRich} />
      </View>
    );
  }
  return (
    <>
      <NavigationContainer>
        <AppTabs />
      </NavigationContainer>
      <ToastHost />
      <VentaSuccessModal />
    </>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <VentasProvider>
        <StatusBar style="dark" />
        <Root />
      </VentasProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: colors.bgPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
