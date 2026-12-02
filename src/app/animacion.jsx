import { useEffect, useMemo, useRef, useState } from 'react';
import { Image as ExpoImage } from 'expo-image';
import { Animated, Easing, StyleSheet, Text } from 'react-native';

import { Button, ButtonRow, InfoRow, Screen, Section, StatusMessage, usePalette } from '../components/ui';
import { Radius } from '../constants/theme';
import { useMedia } from '../context/MediaContext';

export default function AnimacionScreen() {
  const { colors } = usePalette();
  const { activeImage, results } = useMedia();
  const imagen = results[0]?.uri ?? activeImage?.uri ?? null;

  const progreso = useMemo(() => new Animated.Value(0), []);
  const pulso = useMemo(() => new Animated.Value(1), []);
  const animacionEntrada = useRef(null);
  const bucle = useRef(null);
  const [estadoEntrada, setEstadoEntrada] = useState('sin iniciar');
  const [bucleActivo, setBucleActivo] = useState(false);

  // Interpolación: un solo valor controla cuatro propiedades.
  const opacidad = progreso.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });
  const translateY = progreso.interpolate({ inputRange: [0, 1], outputRange: [80, 0] });
  const escala = progreso.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] });
  const rotacion = progreso.interpolate({ inputRange: [0, 1], outputRange: ['-8deg', '0deg'] });

  function reproducirEntrada() {
    progreso.setValue(0);
    setEstadoEntrada('en curso');
    const animacion = Animated.timing(progreso, {
      toValue: 1,
      duration: 800,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    animacionEntrada.current = animacion;
    animacion.start(({ finished }) => {
      const texto = finished ? 'finalizada' : 'interrompida';
      setEstadoEntrada(texto);
      console.log(`[animación] entrada ${texto}`);
    });
  }

  function detenerEntrada() {
    animacionEntrada.current?.stop();
  }

  useEffect(() => {
    return () => {
      animacionEntrada.current?.stop();
      bucle.current?.stop();
      console.log('[animación] limpieza al desmontar la pantalla');
    };
  }, []);

  useEffect(() => {
    if (!bucleActivo) {
      bucle.current?.stop();
      bucle.current = null;
      pulso.setValue(1);
      return undefined;
    }
    const animacion = Animated.loop(
      Animated.sequence([
        Animated.timing(pulso, {
          toValue: 1.06,
          duration: 600,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulso, {
          toValue: 1,
          duration: 600,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );
    bucle.current = animacion;
    animacion.start();
    console.log('[animación] bucle iniciado');
    return () => {
      animacion.stop();
      console.log('[animación] bucle detenido y recursos liberados');
    };
  }, [bucleActivo, pulso]);

  return (
    <Screen
      title="Animaciones"
      subtitle="S4 · Inicio, finalización y limpieza de recursos (CA f)">
      <Section title="1 · Entrada interpolada" caption="Fade + subida + escala + giro en 800 ms.">
        <Animated.View
          style={[
            styles.tarjeta,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              opacity: opacidad,
              transform: [{ translateY }, { scale: escala }, { rotate: rotacion }],
            },
          ]}>
          {imagen ? (
            <ExpoImage source={{ uri: imagen }} style={styles.imagen} contentFit="contain" />
          ) : (
            <Text style={[styles.placeholder, { color: colors.textMuted }]}>
              Sin imagen: elige una en Imágenes o genera un resultado en Procesar.
            </Text>
          )}
          <Text style={[styles.etiqueta, { color: colors.text }]}>Imagen procesada</Text>
        </Animated.View>
        <InfoRow label="Estado" value={estadoEntrada} />
        <ButtonRow>
          <Button label="Reproducir entrada" onPress={reproducirEntrada} />
          <Button label="Detener" tone="secondary" onPress={detenerEntrada} />
        </ButtonRow>
        <StatusMessage tone="info">
          start(callback) avisa si terminó o se interrumpió; stop() corta la animación.
        </StatusMessage>
      </Section>

      <Section title="2 · Bucle con limpieza" caption="Escala 1 → 1,06 → 1 en bucle.">
        <Animated.View
          style={[
            styles.cuadrado,
            {
              backgroundColor: colors.primary,
              transform: [{ scale: pulso }],
            },
          ]}>
          <Text style={{ color: colors.primaryText, fontWeight: '800' }}>LATIDO</Text>
        </Animated.View>
        <InfoRow label="Estado" value={bucleActivo ? 'en curso' : 'detenido'} />
        <ButtonRow>
          <Button
            label={bucleActivo ? 'Detener bucle' : 'Iniciar bucle'}
            onPress={() => setBucleActivo((activo) => !activo)}
          />
        </ButtonRow>
        <StatusMessage tone="warning">
          El useEffect devuelve stop(): al cambiar de pestaña no queda ningún bucle vivo.
        </StatusMessage>
      </Section>

      <Section title="Interpolación" caption="Un valor, cuatro propiedades.">
        <InfoRow label="progreso" value="0 → 1" />
        <InfoRow label="opacity" value="0 → 1" />
        <InfoRow label="translateY" value="80 → 0" />
        <InfoRow label="scale / rotate" value="0,8 → 1 / −8° → 0°" />
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    borderWidth: 1,
    borderRadius: Radius.md,
    padding: 16,
    alignItems: 'center',
    gap: 8,
  },
  imagen: { width: '100%', height: 160, borderRadius: Radius.sm },
  placeholder: { fontSize: 13, textAlign: 'center', minHeight: 60 },
  etiqueta: { fontSize: 14, fontWeight: '700' },
  cuadrado: {
    alignSelf: 'center',
    width: 120,
    height: 120,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
