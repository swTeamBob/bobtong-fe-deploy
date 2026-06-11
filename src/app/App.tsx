// 밥통 앱의 루트 컴포넌트
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import { RouterProvider } from 'react-router-dom';

import { queryClient } from '@/shared/lib/queryClient';

import { router } from './router';

// Devtools는 개발 환경에서만 렌더링됨
const ReactQueryDevtools = import.meta.env.DEV
  ? (await import('@tanstack/react-query-devtools')).ReactQueryDevtools
  : () => null;

const CACHE_24H = 24 * 60 * 60 * 1000;

// localStorage를 Promise 래퍼로 감싸 AsyncStorage 인터페이스에 맞춤
const asyncLocalStorage = {
  getItem: (key: string) => Promise.resolve(localStorage.getItem(key)),
  setItem: (key: string, value: string) => Promise.resolve(localStorage.setItem(key, value)),
  removeItem: (key: string) => Promise.resolve(localStorage.removeItem(key)),
};

const persister = createAsyncStoragePersister({
  storage: asyncLocalStorage,
  key: 'bobtong-query-cache',
});

// allowlist: records·folders·share 만 persist. auth 계열(토큰/사용자 정보) 제외.
const PERSIST_QUERY_KEYS = ['records', 'folders', 'share'];

export default function App() {
  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{
        persister,
        maxAge: CACHE_24H,
        dehydrateOptions: {
          shouldDehydrateQuery: (query) => {
            const key = query.queryKey[0];
            return typeof key === 'string' && PERSIST_QUERY_KEYS.includes(key);
          },
        },
      }}
    >
      <RouterProvider router={router} />
      <ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-right" />
    </PersistQueryClientProvider>
  );
}
