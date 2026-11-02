import { QueryClient, useMutation, useQueryClient, type QueryKey } from '@tanstack/react-query';

export const createQueryClient = () =>
  new QueryClient({ defaultOptions: { queries: { staleTime: 30_000, retry: 1 } } });

export const queryClient = createQueryClient();

export const queryKeys = {
  breads: ['breads'] as const,
  shared: ['breads', 'shared'] as const,
  others: ['breads', 'others'] as const,
  bread: (id: string) => ['bread', id] as const,
  isAdmin: ['is-admin'] as const,
  starters: ['starters'] as const,
  starter: (id: string) => ['starters', id] as const,
};

export const useInvalidating = <Args, Result>(
  mutationFn: (args: Args) => Promise<Result>,
  keys: QueryKey[],
) => {
  const client = useQueryClient();
  const { mutateAsync } = useMutation({
    mutationFn,
    onSuccess: () => Promise.all(keys.map((queryKey) => client.invalidateQueries({ queryKey }))),
  });

  return mutateAsync;
};
