import { useEffect, useState } from 'react';

import { fetchIsAdmin } from '@/lib/breads';

export const useIsAdmin = (): boolean => {
  const [admin, setAdmin] = useState(false);

  useEffect(() => {
    fetchIsAdmin()
      .then(setAdmin)
      .catch(() => setAdmin(false));
  }, []);

  return admin;
};
