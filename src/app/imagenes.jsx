import { useEffect, useState } from 'react';
import { Alert, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { Image as ExpoImage } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { File, Paths } from 'expo-file-system';

import { Button, ButtonRow, InfoRow, Screen, Section, StatusMessage, usePalette } from '../components/ui';
import { Radius, Spacing } from '../constants/theme';
import { useMedia } from '../context/MediaContext';

const tamanoEnKB = (bytes) =>
  typeof bytes === 'number' ? `${Math.round(bytes / 1024)} KB` : 'desconocido';

function extensionDe(asset) {
  if (asset.fileName?.includes('.')) return asset.fileName.split('.').pop();
  if (asset.mimeType?.includes('png')) return 'png';
  if (asset.mimeType?.includes('webp')) return 'webp';
  return 'jpg';
}

export default function ImagenesScreen() {
  const { colors } = usePalette();
  const { images, setImages, activeImageIndex, setActiveImageIndex, activeImage } = useMedia();
  const [estado, setEstado] = useState(null);
  const [copiaUri, setCopiaUri] = useState(null);
  const [permisos, setPermisos] = useState({ camara: null, galeria: null });

  async function comprobarPermisos() {
    const [camara, galeria] = await Promise.all([
      ImagePicker.getCameraPermissionsAsync(),
      ImagePicker.getMediaLibraryPermissionsAsync(),
    ]);
    setPermisos({ camara: camara.granted, galeria: galeria.granted });
  }

  useEffect(() => {
    let activo = true;
    Promise.all([
      ImagePicker.getCameraPermissionsAsync(),
      ImagePicker.getMediaLibraryPermissionsAsync(),
    ]).then(([camara, galeria]) => {
      if (activo) setPermisos({ camara: camara.granted, galeria: galeria.granted });
    });
    return () => {
      activo = false;
    };
  }, []);

  function avisar(tone, text) {
    setEstado({ tone, text });
  }

  async function abrirGaleria() {
    avisar('info', 'Abriendo la galería…');
    try {
      const permiso = await ImagePicker.requestMediaLibraryPermissionsAsync();
      setPermisos((actual) => ({ ...actual, galeria: permiso.granted }));
      if (!permiso.granted) {
        const texto = permiso.canAskAgain
          ? 'Permiso de galería denegado. Se necesita para elegir fotos.'
          : 'Permiso denegado definitivamente. Actívalo en Ajustes del sistema.';
        avisar('error', texto);
        Alert.alert('Permiso denegado', texto);
        return;
      }

      const resultado = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 1,
        allowsMultipleSelection: true,
        selectionLimit: 3,
      });
      if (resultado.canceled) {
        avisar('info', 'No se seleccionó ninguna imagen.');
        return;
      }
      setImages(resultado.assets);
      setActiveImageIndex(0);
      setCopiaUri(null);
      avisar('success', `${resultado.assets.length} imagen(es) seleccionada(s).`);
    } catch (error) {
      avisar('error', `No se pudo abrir la galería: ${error.message}`);
    }
  }

  async function hacerFoto() {
    avisar('info', 'Abriendo la cámara…');
    try {
      const permiso = await ImagePicker.requestCameraPermissionsAsync();
      setPermisos((actual) => ({ ...actual, camara: permiso.granted }));
      if (!permiso.granted) {
        const texto = permiso.canAskAgain
          ? 'Permiso de cámara denegado. Sin él no se puede hacer la foto.'
          : 'Permiso de cámara desactivado en Ajustes del sistema.';
        avisar('error', texto);
        Alert.alert('Permiso denegado', texto);
        return;
      }

      const resultado = await ImagePicker.launchCameraAsync({ quality: 0.8 });
      if (resultado.canceled) {
        avisar('info', 'Foto cancelada: no se seleccionó ninguna imagen.');
        return;
      }
      setImages([resultado.assets[0]]);
      setActiveImageIndex(0);
      setCopiaUri(null);
      avisar('success', 'Foto capturada correctamente.');
    } catch (error) {
      // Sin cámara (por ejemplo, en alguns emuladores) o actividad destruida.
      avisar('error', `Error de cámara: ${error.message}`);
    }
  }

  async function guardarCopia() {
    if (!activeImage) return;
    try {
      const origen = new File(activeImage.uri);
      const destino = new File(
        Paths.document,
        `estudio-${Date.now()}.${extensionDe(activeImage)}`,
      );
      await origen.copy(destino);
      setCopiaUri(destino.uri);
      avisar('success', 'Copia guardada en Documentos: no depende de la caché.');
    } catch (error) {
      avisar('error', `No se pudo copiar el archivo: ${error.message}`);
    }
  }

  const iconoPermiso = (valor) =>
    valor === null ? '…' : valor ? '✅ concedido' : '❌ denegado';

  return (
    <Screen
      title="Imágenes"
      subtitle="S1 · Galería y cámara con permisos, fitxa técnica y copia persistente (CA b, e)">
      {estado ? <StatusMessage tone={estado.tone}>{estado.text}</StatusMessage> : null}

      <Section title="Permisos" caption="Se comprueban al entrar y tras cada solicitud.">
        <InfoRow label="Galería" value={iconoPermiso(permisos.galeria)} />
        <InfoRow label="Cámara" value={iconoPermiso(permisos.camara)} />
        <Button label="Volver a comprobar" tone="secondary" onPress={comprobarPermisos} />
        {permisos.camara === false || permisos.galeria === false ? (
          <Text
            onPress={() => Linking.openSettings()}
            style={[styles.link, { color: colors.primary }]}>
            Abrir ajustes del sistema →
          </Text>
        ) : null}
      </Section>

      <Section title="Capturar" caption="Máximo 3 imágenes desde la galería; una foto por captura.">
        <ButtonRow>
          <Button label="Elegir de la galería" onPress={abrirGaleria} />
          <Button label="Hacer una foto" onPress={hacerFoto} />
        </ButtonRow>
      </Section>

      {activeImage ? (
        <Section title="Imagen seleccionada" caption="Toca una miniatura para cambiar la activa.">
          <ExpoImage
            source={{ uri: activeImage.uri }}
            style={styles.preview}
            contentFit="contain"
          />
          {images.length > 1 ? (
            <View style={styles.thumbnails}>
              {images.map((asset, index) => (
                <Pressable
                  key={`${asset.uri}-${index}`}
                  onPress={() => setActiveImageIndex(index)}
                  style={[
                    styles.thumbnail,
                    index === activeImageIndex && {
                      borderColor: colors.primary,
                      borderWidth: 2,
                    },
                  ]}>
                  <ExpoImage source={{ uri: asset.uri }} style={styles.thumbImage} contentFit="cover" />
                </Pressable>
              ))}
            </View>
          ) : null}
          <InfoRow label="Anchura" value={`${activeImage.width} px`} />
          <InfoRow label="Altura" value={`${activeImage.height} px`} />
          <InfoRow
            label="Megapíxeles"
            value={`${((activeImage.width * activeImage.height) / 1_000_000).toFixed(1)} Mpx`}
          />
          <InfoRow label="Tipo MIME" value={activeImage.mimeType ?? 'desconocido'} />
          <InfoRow label="Peso del archivo" value={tamanoEnKB(activeImage.fileSize)} />
          <InfoRow label="URI" value={activeImage.uri} mono />
          <Button label="Guardar copia en Documentos" tone="secondary" onPress={guardarCopia} />
          {copiaUri ? <InfoRow label="Copia" value={copiaUri} mono /> : null}
        </Section>
      ) : (
        <StatusMessage tone="info">Todavía no hay ninguna imagen seleccionada.</StatusMessage>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  link: { fontSize: 13, fontWeight: '700' },
  preview: { width: '100%', height: 240, borderRadius: Radius.sm, backgroundColor: '#0001' },
  thumbnails: { flexDirection: 'row', gap: Spacing.sm },
  thumbnail: { width: 56, height: 56, borderRadius: Radius.sm, borderColor: 'transparent', borderWidth: 2 },
  thumbImage: { width: '100%', height: '100%', borderRadius: Radius.sm - 2 },
});
