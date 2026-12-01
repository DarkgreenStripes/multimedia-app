import { useEffect, useMemo } from 'react';
import { Animated, Easing, StyleSheet } from 'react-native';

import { Colors } from '../constants/theme';

/** Bucle de dos animaciones entrelazadas: escala + opacidad. Se detiene al desactivar. */
export default function PulseDot({ active, size = 14 }) {
  const escala = useMemo(() => new Animated.Value(1), []);
  const opacidad = useMemo(() => new Animated.Value(1), []);

  useEffect(() => {
    if (!active) {
      escala.setValue(1);
      opacidad.setValue(1);
      return undefined;
    }
    const subir = [
      Animated.timing(escala, {
        toValue: 1.45,
        duration: 420,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(opacidad, {
        toValue: 0.4,
        duration: 420,
        useNativeDriver: true,
      }),
    ];
    const bajar = [
      Animated.timing(escala, {
        toValue: 1,
        duration: 420,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(opacidad, { toValue: 1, duration: 420, useNativeDriver: true }),
    ];
    const bucle = Animated.loop(Animated.sequence([...subir, ...bajar]));
    bucle.start();
    console.log('[animación] batec de grabación iniciado');
    return () => {
      bucle.stop(); // limpieza al desmontar o al dejar de grabar
      escala.setValue(1);
      opacidad.setValue(1);
      console.log('[animación] batec de grabación detenido');
    };
  }, [active, escala, opacidad]);

  return (
    <Animated.View
      accessibilityLabel={active ? 'Grabando' : 'Inactivo'}
      style={[
        styles.dot,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          transform: [{ scale: escala }],
          opacity: opacidad,
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({ dot: { backgroundColor: Colors.light.danger } });
