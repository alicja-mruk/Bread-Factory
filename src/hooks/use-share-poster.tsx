import { useCallback, useRef, useState, type ComponentRef } from 'react';
import { Platform, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';

import { POSTER_HEIGHT, POSTER_WIDTH, SharePoster } from '@/components/bread-detail/share-poster';
import { t } from '@/i18n';
import type { PosterContent } from '@/lib/share/web-poster';

const LOAD_TIMEOUT_MS = 10_000;
const OUTPUT_WIDTH = 1080;

export const useSharePoster = (content: PosterContent, photoUrl: string | undefined) => {
  const ref = useRef<ComponentRef<typeof View>>(null);
  const loaded = useRef<(() => void) | null>(null);
  const [active, setActive] = useState(false);

  const capture = useCallback(async (): Promise<string> => {
    setActive(true);
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      await new Promise<void>((resolve, reject) => {
        loaded.current = resolve;
        timer = setTimeout(() => reject(new Error(t('share.downloadFailed'))), LOAD_TIMEOUT_MS);
      });

      return await captureRef(ref, {
        format: 'jpg',
        quality: 0.92,
        result: 'base64',
        width: OUTPUT_WIDTH,
        height: Math.round((OUTPUT_WIDTH * POSTER_HEIGHT) / POSTER_WIDTH),
      });
    } finally {
      clearTimeout(timer);
      loaded.current = null;
      setActive(false);
    }
  }, []);

  const poster =
    active && photoUrl && Platform.OS !== 'web' ? (
      <View pointerEvents="none" style={{ position: 'absolute', left: -POSTER_WIDTH * 3, top: 0 }}>
        <SharePoster
          content={content}
          photoUrl={photoUrl}
          posterRef={ref}
          onLoad={() => loaded.current?.()}
        />
      </View>
    ) : null;

  return { capture, poster };
};
