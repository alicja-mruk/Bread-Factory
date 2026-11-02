import { useFocusEffect } from 'expo-router';
import { useCallback, useRef } from 'react';

export const useRefetchOnFocus = (refetch: () => unknown) => {
  const first = useRef(true);

  useFocusEffect(
    useCallback(() => {
      if (first.current) {
        first.current = false;

        return;
      }
      refetch();
    }, [refetch]),
  );
};
