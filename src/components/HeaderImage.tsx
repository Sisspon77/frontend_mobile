import React, { useEffect, useState } from 'react';
import { Image } from 'expo-image';
import { headerImageUrl } from '../utils/image';

interface Props {
  uri?: string | null;
  height: number;
}

/**
 * Image d'en-tête (artiste / album / playlist) :
 *  - pleine largeur, hauteur donnée (carrée dans nos pages, comme YouTube Music)
 *  - version carrée recadrée par Google ; si elle échoue, on retombe sur l'image d'origine
 *  - cadrage légèrement vers le haut pour ne jamais couper le visage
 */
export default function HeaderImage({ uri, height }: Props) {
  const sharp = headerImageUrl(uri);
  const [src, setSrc] = useState<string | undefined>(sharp);

  useEffect(() => { setSrc(sharp); }, [sharp]);

  return (
    <Image
      source={{ uri: src }}
      style={{ width: '100%', height }}
      contentFit="cover"
      contentPosition={{ top: '20%', left: '50%' }}
      transition={300}
      cachePolicy="memory-disk"
      onError={() => { if (uri && src !== uri) setSrc(uri); }}
    />
  );
}
