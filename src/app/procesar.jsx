import { useState } from 'react';
import { router } from 'expo-router';
import { Image as ExpoImage } from 'expo-image';
import { File } from 'expo-file-system';
import {
  FlipType,
  ImageManipulator,
  SaveFormat,
} from 'expo-image-manipulator';
import { StyleSheet, View } from 'react-native';

import { Button, ButtonRow, InfoRow, Screen, Section, StatusMessage, usePalette } from '../components/ui';
import { Radius } from '../constants/theme';
import { useMedia } from '../context/MediaContext';

const ANCHOS = [1600, 800, 400];
const FORMATOS = [
  { etiqueta: 'JPEG 0.8', formato: SaveFormat.JPEG, compress: 0.8 },
  { etiqueta: 'JPEG 0.4', formato: SaveFormat.JPEG, compress: 0.4 },
  { etiqueta: 'WebP 0.6', formato: SaveFormat.WEBP, compress: 0.6 },
];
const TIPOS = { jpeg: 'JPEG', png: 'PNG', webp: 'WebP' };

function tamanoEnKB(uri) {
  try {
    const archivo = new File(uri);
    return archivo.exists ? Math.round(archivo.size / 1024) : null;
  } catch {
    return null;
  }
}

export default function ProcesarScreen() {
  const { activeImage, results, setResults } = useMedia();
  const [ancho, setAncho] = useState(800);
  const [procesando, setProcesando] = useState(false);
  const [estado, setEstado] = useState(null);

  function avisar(tone, text) {
    setEstado({ tone, text });
  }

  /**
   * Cadena de transformaciones con la API contextual del SDK 58.
   * Se calculan las dimensiones en cada paso para validar el recorte.
   */
  async function procesarOpciones(opciones) {
    if (!activeImage) return null;
    const externo = Boolean(opciones.yaBloqueado);
    if (!externo && procesando) return null;
    if (!externo) setProcesando(true);
    try {
      const contexto = ImageManipulator.manipulate(activeImage.uri);
      let w = activeImage.width;
      let h = activeImage.height;

      if (opciones.ancho && opciones.ancho < w) {
        contexto.resize({ width: opciones.ancho });
        h = Math.round((h * opciones.ancho) / w);
        w = opciones.ancho;
      }
      if (opciones.recortar) {
        const lado = Math.min(w, h);
        const originX = Math.round((w - lado) / 2);
        const originY = Math.round((h - lado) / 2);
        if (originX < 0 || originY < 0 || originX + lado > w || originY + lado > h) {
          throw new Error('El rectángulo de recorte excede la imagen.');
        }
        contexto.crop({ originX, originY, width: lado, height: lado });
        w = lado;
        h = lado;
      }
      if (opciones.rotar) {
        contexto.rotate(90);
        [w, h] = [h, w];
      }
      if (opciones.espejo) contexto.flip(FlipType.Horizontal);

      const rendered = await contexto.renderAsync();
      const guardada = await rendered.saveAsync({
        format: opciones.formato,
        compress: opciones.compress,
      });
      const resultado = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        etiqueta: opciones.etiqueta,
        formato: TIPOS[opciones.formato] ?? opciones.formato,
        calidad: opciones.compress,
        width: guardada.width,
        height: guardada.height,
        kb: tamanoEnKB(guardada.uri),
        uri: guardada.uri,
      };
      setResults((previos) => [resultado, ...previos]);
      return resultado;
    } catch (error) {
      avisar('error', `No se pudo procesar la imagen: ${error.message}`);
      return null;
    } finally {
      if (!externo) setProcesando(false);
    }
  }

  async function convertir(formato, compress, etiqueta, opciones = {}) {
    const resultado = await procesarOpciones({
      ancho,
      formato,
      compress,
      etiqueta,
      ...opciones,
    });
    if (resultado) {
      avisar(
        'success',
        `${etiqueta}: ${resultado.width}×${resultado.height} px · ${resultado.kb ?? '?'} KB`,
      );
    }
  }

  async function laboratorio() {
    if (!activeImage || procesando) return;
    setProcesando(true);
    avisar('info', 'Generando 9 variantes de forma secuencial…');
    let correctas = 0;
    try {
      for (const anch of ANCHOS) {
        for (const op of FORMATOS) {
          const resultado = await procesarOpciones({
            ancho: anch,
            formato: op.formato,
            compress: op.compress,
            etiqueta: `${anch} px · ${op.etiqueta}`,
            yaBloqueado: true,
          });
          if (resultado) correctas += 1;
        }
      }
      avisar('success', `Laboratorio terminado: ${correctas} de 9 variantes generadas.`);
    } finally {
      setProcesando(false);
    }
  }

  if (!activeImage) {
    return (
      <Screen title="Procesamiento" subtitle="S2 · Necesitas una imagen de la S1">
        <StatusMessage tone="warning">
          Todavía no hay imagen de entrada. Elige una en la pantalla Imágenes.
        </StatusMessage>
        <Button label="Ir a Imágenes" onPress={() => router.push('/imagenes')} />
      </Screen>
    );
  }

  const originalKB =
    typeof activeImage.fileSize === 'number'
      ? Math.round(activeImage.fileSize / 1024)
      : null;

  return (
    <Screen
      title="Procesamiento"
      subtitle="S2 · Redimensionar, recortar, rotar y convertir (CA c, d, e)">
      {estado ? <StatusMessage tone={estado.tone}>{estado.text}</StatusMessage> : null}

      <Section
        title="Imagen de entrada"
        caption="Viene de la galería/cámara en S1; cada resultado se guarda en caché.">
        <InfoRow label="Original" value={`${activeImage.width}×${activeImage.height} px`} />
        <InfoRow label="Peso original" value={originalKB ? `${originalKB} KB` : 'desconocido'} />
        <ExpoImage source={{ uri: activeImage.uri }} style={styles.preview} contentFit="contain" />
      </Section>

      <Section title="Redimensionar y convertir" caption="Elige anchura y formato de salida.">
        <ButtonRow>
          {ANCHOS.map((anch) => (
            <Button
              key={anch}
              label={`${anch} px`}
              tone={ancho === anch ? 'primary' : 'secondary'}
              onPress={() => setAncho(anch)}
            />
          ))}
        </ButtonRow>
        <ButtonRow>
          <Button
            label="JPEG 0.8"
            disabled={procesando}
            onPress={() => convertir(SaveFormat.JPEG, 0.8, `${ancho} px · JPEG 0.8`)}
          />
          <Button
            label="JPEG 0.4"
            disabled={procesando}
            onPress={() => convertir(SaveFormat.JPEG, 0.4, `${ancho} px · JPEG 0.4`)}
          />
          <Button
            label="WebP 0.6"
            disabled={procesando}
            onPress={() => convertir(SaveFormat.WEBP, 0.6, `${ancho} px · WebP 0.6`)}
          />
          <Button
            label="PNG"
            disabled={procesando}
            onPress={() => convertir(SaveFormat.PNG, 1, `${ancho} px · PNG`)}
          />
        </ButtonRow>
      </Section>

      <Section title="Transformaciones" caption="Los botones se desactivan mientras se procesa.">
        <ButtonRow>
          <Button
            label="Recortar cuadrado"
            disabled={procesando}
            onPress={() =>
              convertir(SaveFormat.JPEG, 0.8, 'Recorte cuadrado', { recortar: true })
            }
          />
          <Button
            label="Rotar 90°"
            disabled={procesando}
            onPress={() => convertir(SaveFormat.JPEG, 0.8, 'Rotación 90°', { rotar: true })}
          />
          <Button
            label="Espejo"
            disabled={procesando}
            onPress={() => convertir(SaveFormat.JPEG, 0.8, 'Espejo horizontal', { espejo: true })}
          />
        </ButtonRow>
        <ButtonRow>
          <Button
            label="Cadena 800 + recorte + giro"
            disabled={procesando}
            onPress={async () => {
              const resultado = await procesarOpciones({
                ancho: 800,
                formato: SaveFormat.WEBP,
                compress: 0.6,
                etiqueta: 'Cadena: 800 px + recorte + giro',
                recortar: true,
                rotar: true,
              });
              if (resultado) avisar('success', 'Cadena de transformaciones completada.');
            }}
          />
        </ButtonRow>
      </Section>

      <Section title="Laboratorio de formatos" caption="3 anchos × 3 compresiones = 9 archivos.">
        <Button
          label={procesando ? 'Procesando…' : 'Generar las 9 variantes'}
          disabled={procesando}
          loading={procesando}
          onPress={laboratorio}
        />
      </Section>

      <Section
        title={`Resultados (${results.length})`}
        caption="Compara resolución y KB. La última imagen se anima en la pestaña Animaciones.">
        {results.length === 0 ? (
          <StatusMessage tone="info">Aún no hay resultados. Pulsa cualquier botón de arriba.</StatusMessage>
        ) : (
          results.map((resultado) => (
            <Resultado key={resultado.id} resultado={resultado} originalKB={originalKB} />
          ))
        )}
      </Section>
    </Screen>
  );
}

function Resultado({ resultado, originalKB }) {
  const { colors } = usePalette();
  const reduccion =
    originalKB && resultado.kb ? Math.round((1 - resultado.kb / originalKB) * 100) : null;

  return (
    <View style={[styles.resultCard, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}>
      <ExpoImage source={{ uri: resultado.uri }} style={styles.thumb} contentFit="contain" />
      <InfoRow label="Variante" value={resultado.etiqueta} />
      <InfoRow label="Formato" value={resultado.formato} />
      <InfoRow
        label="Calidad"
        value={resultado.calidad === 1 ? 'sin compresión' : String(resultado.calidad)}
      />
      <InfoRow label="Resolución" value={`${resultado.width}×${resultado.height} px`} />
      <InfoRow label="Tamaño" value={`${resultado.kb ?? '?'} KB`} />
      {reduccion !== null ? (
        <InfoRow
          label="Reducción"
          value={`${reduccion > 0 ? '' : '+'}${Math.abs(reduccion)}% ${reduccion > 0 ? 'menos' : 'más'}`}
        />
      ) : null}
      <StatusMessage tone="info">{`Archivo en caché: ${resultado.uri.split('/').pop()}`}</StatusMessage>
    </View>
  );
}

const styles = StyleSheet.create({
  preview: { width: '100%', height: 200, borderRadius: Radius.sm, backgroundColor: '#0001' },
  thumb: { width: '100%', height: 120, borderRadius: Radius.sm, backgroundColor: '#0001' },
  resultCard: { borderWidth: 1, borderRadius: Radius.sm, padding: 12, gap: 8 },
});
