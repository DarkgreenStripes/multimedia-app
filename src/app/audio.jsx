import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  getRecordingPermissionsAsync,
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';

import PulseDot from '../components/pulse-dot';
import { Button, ButtonRow, InfoRow, Screen, Section, StatusMessage, usePalette } from '../components/ui';
import { Radius } from '../constants/theme';
import { useMedia } from '../context/MediaContext';

// Guardar en Documentos evita que el sistema borre las notas al limpiar la caché.
const OPCIONES_GRABADORA = { ...RecordingPresets.HIGH_QUALITY, directory: 'document' };
const VELOCIDADES = [1, 1.5, 2];

export default function AudioScreen() {
  const { recordings, setRecordings } = useMedia();
  const grabadora = useAudioRecorder(OPCIONES_GRABADORA);
  const estadoGrabadora = useAudioRecorderState(grabadora, 250);
  const [permiso, setPermiso] = useState(null);
  const [estado, setEstado] = useState(null);

  useEffect(() => {
    let activo = true;
    getRecordingPermissionsAsync().then((resultado) => {
      if (activo) setPermiso(resultado.granted);
    });
    setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true }).catch(() => {});
    return () => {
      activo = false;
    };
  }, []);

  function avisar(tone, text) {
    setEstado({ tone, text });
  }

  async function solicitarPermiso() {
    try {
      const resultado = await requestRecordingPermissionsAsync();
      setPermiso(resultado.granted);
      avisar(
        resultado.granted ? 'success' : 'error',
        resultado.granted ? 'Permiso de micrófono concedido.' : 'Permiso de micrófono denegado.',
      );
    } catch (error) {
      avisar('error', `No se pudo pedir el permiso: ${error.message}`);
    }
  }

  async function iniciar() {
    try {
      const resultado = permiso ? { granted: true } : await requestRecordingPermissionsAsync();
      if (!permiso) setPermiso(resultado.granted);
      if (!resultado.granted) {
        avisar('error', 'Micrófono denegado: la grabación queda desactivada.');
        return;
      }
      await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true });
      await grabadora.prepareToRecordAsync();
      grabadora.record();
      avisar('info', 'Grabando… el punto rojo late mientras se captura audio.');
    } catch (error) {
      avisar('error', `No se pudo iniciar la grabación: ${error.message}`);
    }
  }

  async function detener() {
    const duracion = Math.max(1, Math.round(estadoGrabadora.durationMillis / 1000));
    try {
      await grabadora.stop();
      const uri = grabadora.uri;
      if (!uri) throw new Error('La grabación no devolvió ningún archivo.');
      const nota = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        uri,
        duracion,
        fecha: new Date().toLocaleTimeString('es-ES', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };
      setRecordings((previas) => [nota, ...previas]);
      avisar('success', `Nota guardada (${duracion} s) en Documentos.`);
    } catch (error) {
      avisar('error', `No se pudo detener la grabación: ${error.message}`);
    }
  }

  return (
    <Screen
      title="Audio"
      subtitle="S3 · Grabar, listar y reproducir notas de voz (CA b, e, g)">
      {estado ? <StatusMessage tone={estado.tone}>{estado.text}</StatusMessage> : null}

      <Section title="Micrófono" caption="Permiso, estado de grabación y contador de tiempo.">
        <InfoRow label="Permiso" value={permiso === null ? 'comprobando…' : permiso ? 'concedido' : 'denegado'} />
        <InfoRow
          label="Estado"
          value={estadoGrabadora.isRecording ? 'GRABANDO' : 'inactivo'}
        />
        <InfoRow
          label="Duración"
          value={`${Math.floor(estadoGrabadora.durationMillis / 1000)} s`}
        />
        <InfoRow label="Archivo" value="Documentos (persistente)" />
        {estadoGrabadora.isRecording ? (
          <View style={styles.recordingRow}>
            <PulseDot active />
            <StatusMessage tone="warning">Grabando nota de voz…</StatusMessage>
          </View>
        ) : null}
        <ButtonRow>
          <Button
            label="Solicitar permiso"
            tone="secondary"
            onPress={solicitarPermiso}
            disabled={estadoGrabadora.isRecording}
          />
          <Button
            label="Grabar nota"
            onPress={iniciar}
            disabled={permiso === false || estadoGrabadora.isRecording}
          />
          <Button
            label="Detener y guardar"
            tone="danger"
            onPress={detener}
            disabled={!estadoGrabadora.isRecording}
          />
        </ButtonRow>
        {permiso === false ? (
          <StatusMessage tone="error">
            Sin permiso de micrófono no se puede grabar. Actívalo en Ajustes del sistema.
          </StatusMessage>
        ) : null}
      </Section>

      <Section title={`Notas de voz (${recordings.length})`} caption="Cada fila tiene su propio reproductor.">
        {recordings.length === 0 ? (
          <StatusMessage tone="info">Todavía no hay notas. Pulsa «Grabar nota».</StatusMessage>
        ) : (
          recordings.map((nota) => (
            <NotePlayer
              key={nota.id}
              nota={nota}
              onEliminar={() =>
                setRecordings((previas) => previas.filter((item) => item.id !== nota.id))
              }
            />
          ))
        )}
      </Section>
    </Screen>
  );
}

function NotePlayer({ nota, onEliminar }) {
  const { colors } = usePalette();
  const reproductor = useAudioPlayer(nota.uri);
  const estado = useAudioPlayerStatus(reproductor);
  const [velocidad, setVelocidad] = useState(1);

  function alternar() {
    try {
      if (estado.playing) {
        reproductor.pause();
        return;
      }
      // El reproductor no vuelve al inicio solo al terminar.
      if (estado.didJustFinish || estado.currentTime >= estado.duration) {
        reproductor.seekTo(0);
      }
      reproductor.setPlaybackRate(velocidad);
      reproductor.play();
    } catch (error) {
      console.warn('[audio] error al reproducir', error.message);
    }
  }

  function reintentar() {
    try {
      reproductor.seekTo(0);
      reproductor.play();
    } catch (error) {
      console.warn('[audio] reintento fallido', error.message);
    }
  }

  return (
    <View style={[styles.nota, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}>
      <InfoRow label="Nota" value={`${nota.fecha} · ${nota.duracion} s`} />
      <InfoRow
        label="Tiempo"
        value={`${estado.currentTime.toFixed(1)} / ${estado.duration.toFixed(1)} s`}
      />
      <InfoRow
        label="Reproductor"
        value={
          estado.error
            ? 'error'
            : !estado.isLoaded
              ? 'cargando…'
              : estado.playing
                ? 'reproduciendo'
                : 'pausado'
        }
      />
      {estado.error ? (
        <>
          <StatusMessage tone="error">{`Error de reproducción: ${estado.error}`}</StatusMessage>
          <Button label="Reintentar" tone="secondary" onPress={reintentar} />
        </>
      ) : null}
      <ButtonRow>
        <Button label={estado.playing ? 'Pausa' : 'Reproducir'} onPress={alternar} />
        <Button label="Eliminar" tone="danger" onPress={onEliminar} />
      </ButtonRow>
      <ButtonRow>
        {VELOCIDADES.map((rate) => (
          <Button
            key={rate}
            label={`${rate}×`}
            tone={velocidad === rate ? 'primary' : 'secondary'}
            onPress={() => {
              setVelocidad(rate);
              reproductor.setPlaybackRate(rate);
            }}
          />
        ))}
      </ButtonRow>
    </View>
  );
}

const styles = StyleSheet.create({
  recordingRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  nota: { borderWidth: 1, borderRadius: Radius.sm, padding: 12, gap: 10 },
});
