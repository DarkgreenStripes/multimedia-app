import { useState } from 'react';
import { useEvent, useEventListener } from 'expo';
import { StyleSheet, View } from 'react-native';
import { useVideoPlayer, VideoView } from 'expo-video';

import { Button, ButtonRow, InfoRow, Screen, Section, StatusMessage, usePalette } from '../components/ui';
import { Radius } from '../constants/theme';

const LOCAL = require('../../assets/videos/flower.mp4');

const FUENTES = [
  { id: 'local', etiqueta: 'Local', detalle: 'flower.mp4 (CC0)', source: LOCAL },
  {
    id: 'remoto',
    etiqueta: 'Remoto',
    detalle: 'MP4 por HTTP',
    source: 'https://media.w3.org/2010/05/sintel/trailer.mp4',
  },
  {
    id: 'hls',
    etiqueta: 'HLS',
    detalle: 'master.m3u8 adaptativo',
    source:
      'https://devstreaming-cdn.apple.com/videos/streaming/examples/img_bipbop_adv_example_fmp4/master.m3u8',
  },
  {
    id: 'roto',
    etiqueta: 'Roto',
    detalle: 'URL inexistente (prueba de error)',
    source: 'https://example.com/este-video-no-existe.mp4',
  },
];

const ESTADOS = {
  idle: 'sin cargar',
  loading: 'cargando…',
  readyToPlay: 'listo',
  error: 'error',
};

function formatoTiempo(segundos) {
  if (!Number.isFinite(segundos)) return '0:00';
  const total = Math.max(0, Math.floor(segundos));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

export default function VideoScreen() {
  const { colors } = usePalette();
  const [fuenteId, setFuenteId] = useState('local');
  const [tiempo, setTiempo] = useState(0);
  const [actualizaciones, setActualizaciones] = useState(0);
  const [finales, setFinales] = useState(0);
  const [mensaje, setMensaje] = useState(null);
  const [cambiando, setCambiando] = useState(false);

  const player = useVideoPlayer(LOCAL, (p) => {
    p.timeUpdateEventInterval = 0.5;
  });
  const { isPlaying } = useEvent(player, 'playingChange', { isPlaying: player.playing });
  const { status, error } = useEvent(player, 'statusChange', {
    status: player.status,
    error: player.error,
  });

  useEventListener(player, 'timeUpdate', (evento) => {
    setTiempo(evento.currentTime);
    setActualizaciones((n) => n + 1);
  });
  useEventListener(player, 'playToEnd', () => setFinales((n) => n + 1));

  const fuente = FUENTES.find((item) => item.id === fuenteId) ?? FUENTES[0];
  const huboError = status === 'error' || Boolean(error);

  async function cambiarFuente(opcion) {
    setFuenteId(opcion.id);
    setTiempo(0);
    setMensaje(null);
    setCambiando(true);
    try {
      await player.replaceAsync(opcion.source);
      setMensaje({ tone: 'info', text: `Fuente cargada: ${opcion.etiqueta}.` });
    } catch (fallo) {
      setMensaje({ tone: 'error', text: `No se pudo cargar la fuente: ${fallo.message}` });
    } finally {
      setCambiando(false);
    }
  }

  function alternar() {
    if (isPlaying) {
      player.pause();
    } else {
      player.play();
    }
  }

  function reintentar() {
    setMensaje({ tone: 'info', text: 'Reintentando la fuente…' });
    cambiarFuente(fuente);
  }

  return (
    <Screen
      title="Vídeo"
      subtitle="S4 · Local, remoto y HLS con controles propios y errores (CA e, g)">
      {mensaje ? <StatusMessage tone={mensaje.tone}>{mensaje.text}</StatusMessage> : null}
      {huboError ? (
        <StatusMessage tone="error">
          {`Error de reproducción: ${error?.message ?? 'recurso no disponible o códec incompatible'}`}
        </StatusMessage>
      ) : null}

      <Section title="Fuente" caption="HLS = streaming adaptativo; RTP se trata en la teoría.">
        <ButtonRow>
          {FUENTES.map((opcion) => (
            <Button
              key={opcion.id}
              label={opcion.etiqueta}
              tone={fuenteId === opcion.id ? 'primary' : 'secondary'}
              disabled={cambiando}
              onPress={() => cambiarFuente(opcion)}
            />
          ))}
        </ButtonRow>
        <InfoRow label="Seleccionada" value={fuente.detalle} />
      </Section>

      <Section title="Reproductor" caption="Controles propios: sin nativeControls.">
        <View style={[styles.videoBox, { backgroundColor: colors.surfaceAlt }]}>
          <VideoView
            player={player}
            style={styles.video}
            nativeControls={false}
            contentFit="contain"
          />
        </View>
        <InfoRow label="Estado" value={ESTADOS[status] ?? String(status)} />
        <InfoRow label="Tiempo" value={`${formatoTiempo(tiempo)} / ${formatoTiempo(player.duration)}`} />
        <InfoRow label="Eventos timeUpdate" value={String(actualizaciones)} />
        <InfoRow label="Eventos playToEnd" value={String(finales)} />
        <ButtonRow>
          <Button label={isPlaying ? 'Pausa' : 'Reproducir'} onPress={alternar} />
          <Button label="−10 s" tone="secondary" onPress={() => player.seekBy(-10)} />
          <Button label="+10 s" tone="secondary" onPress={() => player.seekBy(10)} />
          <Button label="Reiniciar" tone="secondary" onPress={() => player.replay()} />
        </ButtonRow>
        {huboError ? <Button label="Reintentar" tone="danger" onPress={reintentar} /> : null}
      </Section>

      <Section title="Formatos y streaming" caption="Referencia rápida de la unidad.">
        <InfoRow label="MP4 (H.264 + AAC)" value="local y descarga · Android/iOS" />
        <InfoRow label="WebM (VP9)" value="web · Android; iOS no garantizado" />
        <InfoRow label="HLS (.m3u8)" value="streaming adaptativo · Android/iOS" />
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  videoBox: { borderRadius: Radius.sm, overflow: 'hidden' },
  video: { width: '100%', aspectRatio: 16 / 9 },
});
