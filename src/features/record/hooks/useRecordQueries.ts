// 기록 조회·수정·삭제 훅 — /auth/me/sync를 단일 source of truth로 사용
// 단건 GET 없음 → sync 캐시 + 작성/수정 응답 캐시(['record-full', id])를 합쳐 표시
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { adaptSyncRecord, recordApi } from '../api/recordApi';
import type { MultipartUpdateInput } from '../types/record.types';
import type { RecordResult } from '../types/record.types';

export const SYNC_KEY = ['sync'] as const;
export const recordFullKey = (id: string) => ['record-full', id] as const;

// 내 기록·폴더 sync
export function useSync() {
  return useQuery({
    queryKey: SYNC_KEY,
    queryFn: () => recordApi.getSync(),
  });
}

// 내 기록 목록 — sync에서 파생
export function useMyRecords() {
  const { data, ...rest } = useSync();
  return {
    ...rest,
    data: data?.records.map(adaptSyncRecord),
  };
}

// 단건 기록 — 작성/수정 풀 캐시 우선, 없으면 sync에서 탐색
// 단건 GET 엔드포인트 없으므로 두 캐시를 합쳐 표시:
//   1순위: create/update 응답으로 setQueryData에 저장한 풀 데이터 (['record-full', id])
//   2순위: sync 캐시에서 해당 id 탐색 (rating/visitDate/tags 없을 수 있음)
export function useRecord(id: string | undefined) {
  const qc = useQueryClient();

  const syncQuery = useQuery({
    queryKey: SYNC_KEY,
    queryFn: () => recordApi.getSync(),
    enabled: Boolean(id),
    select: (data) => {
      const found = data.records.find((r) => String(r.recordId) === id);
      return found ? adaptSyncRecord(found) : undefined;
    },
  });

  // setQueryData 반응성 보완 — 캐시에서 직접 읽기
  const cachedFull = id ? qc.getQueryData<RecordResult>(recordFullKey(id)) : undefined;

  return {
    data: cachedFull ?? syncQuery.data,
    isPending: !cachedFull && syncQuery.isPending,
    isError: syncQuery.isError,
  };
}

// 기록 수정 — multipart PUT
export function useUpdateRecordMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: MultipartUpdateInput }) =>
      recordApi.updateRecord(id, input),
    onSuccess: (result, { id }) => {
      qc.setQueryData(recordFullKey(id), result);
      void qc.invalidateQueries({ queryKey: SYNC_KEY });
    },
  });
}

// 기록 삭제
export function useDeleteRecordMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => recordApi.deleteRecord(id),
    onSuccess: (_, id) => {
      qc.removeQueries({ queryKey: recordFullKey(id) });
      void qc.invalidateQueries({ queryKey: SYNC_KEY });
    },
  });
}
