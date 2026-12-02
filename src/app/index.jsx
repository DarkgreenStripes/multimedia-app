import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Screen, usePalette } from '../components/ui';
import { Radius, Spacing } from '../constants/theme';

// En cada sesión se añade una entrada nueva (S2, S3, S4...).
const MODULOS = [
  {
    href: '/imagenes',
    emoji: '🖼️',
    titulo: 'Imágenes',
    descripcion: 'Galería, cámara, permisos y ficha técnica',
    sesion: 'S1',
  },
  {
    href: '/procesar',
    emoji: '🧰',
    titulo: 'Procesamiento',
    descripcion: 'Redimensionar, recortar y convertir formatos',
    sesion: 'S2',
  },
  {
    href: '/audio',
    emoji: '🎙️',
    titulo: 'Audio',
    descripcion: 'Grabar, listar y reproducir notas de voz',
    sesion: 'S3',
  },
  {
    href: '/video',
    emoji: '🎬',
    titulo: 'Vídeo',
    descripcion: 'Local, remoto, HLS y controles propios',
    sesion: 'S4',
  },
  {
    href: '/animacion',
    emoji: '✨',
    titulo: 'Animaciones',
    descripcion: 'Entrada con interpolación y bucle con limpieza',
    sesion: 'S4',
  },
];

export default function HomeScreen() {
  const { colors } = usePalette();

  return (
    <Screen
      title="Estudio Multimedia"
      subtitle="Práctica final UT3 · RA3 · React Native + Expo SDK 58">
      <View
        style={[
          styles.hero,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}>
        <Text style={[styles.heroText, { color: colors.text }]}>
          Integra imágenes, audio, vídeo y animaciones en una sola app.
        </Text>
        <Text style={[styles.heroNote, { color: colors.textMuted }]}>
          Módulo 0489 · DAM 2º · Entorno probado: Expo Go en emulador Android
        </Text>
      </View>

      {MODULOS.map((modulo) => {
        const content = (
          <View style={styles.row}>
            <Text style={styles.emoji}>{modulo.emoji}</Text>
            <View style={styles.rowText}>
              <Text style={[styles.rowTitle, { color: colors.text }]}>{modulo.titulo}</Text>
              <Text style={[styles.rowDesc, { color: colors.textMuted }]}>
                {modulo.descripcion}
              </Text>
            </View>
            <Text style={[styles.badge, { color: colors.primary }]}>{modulo.sesion}</Text>
          </View>
        );
        return modulo.href ? (
          <Link key={modulo.titulo} href={modulo.href} asChild>
            <Pressable
              style={({ pressed }) => [
                styles.card,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  opacity: pressed ? 0.7 : 1,
                },
              ]}>
              {content}
            </Pressable>
          </Link>
        ) : (
          <View
            key={modulo.titulo}
            style={[
              styles.card,
              styles.disabled,
              { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
            ]}>
            {content}
          </View>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { borderWidth: 1, borderRadius: Radius.md, padding: Spacing.lg, gap: Spacing.sm },
  heroText: { fontSize: 17, fontWeight: '700', lineHeight: 23 },
  heroNote: { fontSize: 12, lineHeight: 17 },
  card: { borderWidth: 1, borderRadius: Radius.md, padding: Spacing.md },
  disabled: { opacity: 0.65 },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  emoji: { fontSize: 26 },
  rowText: { flex: 1, gap: 2 },
  rowTitle: { fontSize: 15, fontWeight: '700' },
  rowDesc: { fontSize: 12, lineHeight: 16 },
  badge: { fontSize: 11, fontWeight: '800' },
});
