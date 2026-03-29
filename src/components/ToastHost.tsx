import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useVentas } from '../context/VentasContext';
import { colors } from '../theme';

export function ToastHost() {
  const { toast } = useVentas();
  const insets = useSafeAreaInsets();
  if (!toast) return null;
  return (
    <View style={[styles.wrap, { bottom: 24 + insets.bottom }]} pointerEvents="none">
      <Text style={styles.text}>{toast}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 24,
    right: 24,
    alignItems: 'center',
  },
  text: {
    backgroundColor: colors.brownieDark,
    color: '#fff',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 50,
    overflow: 'hidden',
    fontSize: 14,
    fontWeight: '500',
  },
});
