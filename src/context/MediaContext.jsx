import { createContext, useContext, useMemo, useState } from 'react';

const MediaContext = createContext(null);

/**
 * Estado compartido entre pantallas: la imagen elegida en S1 es la entrada
 * del laboratorio de formatos de S2. Fuera de src/app para no crear rutas.
 */
export function MediaProvider({ children }) {
  const [images, setImages] = useState([]);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [results, setResults] = useState([]);
  const [recordings, setRecordings] = useState([]);

  const value = useMemo(
    () => ({
      images,
      setImages,
      activeImageIndex,
      setActiveImageIndex,
      activeImage: images[activeImageIndex] ?? null,
      results,
      setResults,
      recordings,
      setRecordings,
    }),
    [images, activeImageIndex, results, recordings],
  );

  return <MediaContext.Provider value={value}>{children}</MediaContext.Provider>;
}

export function useMedia() {
  const context = useContext(MediaContext);
  if (!context) {
    throw new Error('useMedia debe usarse dentro de <MediaProvider>');
  }
  return context;
}
