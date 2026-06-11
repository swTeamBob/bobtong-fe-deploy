// 기록 작성 뮤테이션 훅 — multipart FormData로 BE 전송
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { SYNC_KEY, recordFullKey } from './useRecordQueries';
import { recordApi } from '../api/recordApi';
import { RecordError } from '../types/record.types';
import type { MultipartCreateInput, RecordResult } from '../types/record.types';

function getRecordDisplayMessage(error: unknown): string {
  if (error instanceof RecordError) {
    switch (error.code) {
      case 'NETWORK_ERROR':
        return '네트워크 연결을 확인해주세요';
      case 'SERVER_ERROR':
        return '서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요';
      case 'VALIDATION':
        return '입력값을 확인해주세요';
    }
  }
  return '일시적인 오류가 발생했습니다. 잠시 후 다시 시도해주세요';
}

export function useCreateRecordMutation() {
  const qc = useQueryClient();

  const mutation = useMutation<RecordResult, Error, MultipartCreateInput>({
    mutationFn: (input) => recordApi.create(input),
    onSuccess: (result) => {
      // 풀 데이터 캐시 저장 — useRecord가 sync 이전에도 상세 표시 가능
      qc.setQueryData(recordFullKey(result.id), result);
      void qc.invalidateQueries({ queryKey: SYNC_KEY });
    },
    onError: (error) => {
      console.error('Record create failed:', error instanceof Error ? error.message : error);
    },
  });

  return {
    ...mutation,
    displayError: mutation.isError ? getRecordDisplayMessage(mutation.error) : null,
  };
}
