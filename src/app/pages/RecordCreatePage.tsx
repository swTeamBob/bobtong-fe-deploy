// 기록 작성·수정 공용 폼 페이지
// create 모드: /records/new  edit 모드: /records/:recordId/edit
//
// 학습 포인트:
//   - 기록 생성 시 folderId 필수 → recordApi.ensureDefaultFolder로 "미분류" 자동 보장
//   - multipart FormData 조립은 recordApi.create/updateRecord 내부에서 처리
//   - 작성/수정 응답(풀 데이터)을 ['record-full', id] 캐시에 저장 → 상세에서 바로 표시
import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, Loader2, Utensils } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useLocation, useNavigate, useParams } from 'react-router-dom';

import { RestaurantSearchField } from '@/features/record/components/RestaurantSearchField';
import type { SelectedRestaurant } from '@/features/record/components/RestaurantSearchField';
import { RECOMMENDED_TAGS } from '@/features/record/constants/recommendedTags';
import { useCreateRecordMutation } from '@/features/record/hooks/useCreateRecordMutation';
import { useRecord, useUpdateRecordMutation } from '@/features/record/hooks/useRecordQueries';
import { recordApi } from '@/features/record/api/recordApi';
import { recordSchema, todayStr } from '@/features/record/schemas/recordSchema';
import type { RecordFormValues } from '@/features/record/schemas/recordSchema';
import type { RecordResult } from '@/features/record/types/record.types';
import { PhotoUploadInput } from '@/features/record/components/PhotoUploadInput';
import { StarRatingInput } from '@/features/record/components/StarRatingInput';
import { TagInput } from '@/features/record/components/TagInput';
import {
  useFolders,
  useCreateFolder,
  useAddRecordToFolder,
} from '@/features/folder/hooks/useFolderQueries';
import { FolderFormDialog } from '@/features/folder/components/FolderFormDialog';
import { useAuthStore } from '@/features/auth/store/authStore';
import { BackHeader } from '@/shared/components';
import { Toast } from '@/shared/components/Toast';
import { useOnlineStatus } from '@/shared/hooks/useOnlineStatus';
import { useToast } from '@/shared/hooks/useToast';
import { Alert, AlertDescription } from '@/shared/components/ui/alert';
import { Button } from '@/shared/components/ui/button';
import { Card, CardContent } from '@/shared/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/shared/components/ui/form';
import { Input } from '@/shared/components/ui/input';
import { Textarea } from '@/shared/components/ui/textarea';

interface LocationState {
  folderId?: string;
  folderName?: string;
  // 지도 핀(BottomSheet) → 기록 작성으로 넘어올 때 전달되는 선택 식당 (map store Restaurant의 일부)
  restaurant?: {
    id: string;
    name: string;
    address?: string;
  };
}

// ── 내부 폼 컴포넌트 ───────────────────────────────────────────────────────────

interface RecordFormBodyProps {
  isEdit: boolean;
  editRecord?: RecordResult;
  recordId?: string;
}

function RecordFormBody({ isEdit, editRecord, recordId }: RecordFormBodyProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const isOnline = useOnlineStatus();
  const { toast, showToast, hideToast } = useToast();
  const locationState = (location.state as LocationState | null) ?? {};
  const userId = useAuthStore((s) => s.user?.userId ?? '');

  // 지도 핀에서 넘어온 식당을 폼의 SelectedRestaurant 형식으로 어댑팅 (작성 모드만).
  // map Restaurant엔 지점명이 없고 address가 도로명주소 역할. restaurantId는 FE 검증/표시용
  // (생성 payload는 name/roadAddress를 사용).
  const initialRestaurant: SelectedRestaurant | null =
    !isEdit && locationState.restaurant
      ? {
          restaurantId: locationState.restaurant.id,
          restaurantName: locationState.restaurant.name,
          name: locationState.restaurant.name,
          branchName: '',
          roadAddress: locationState.restaurant.address ?? '',
        }
      : null;

  const [photoFiles, setPhotoFiles] = useState<File[]>([]);
  const [existingPhotoUrls, setExistingPhotoUrls] = useState<string[]>(
    () => editRecord?.photoUrls ?? [],
  );
  const [selectedRestaurant, setSelectedRestaurant] = useState<SelectedRestaurant | null>(
    initialRestaurant,
  );
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(
    locationState.folderId ?? null,
  );
  const [isEnsuring, setIsEnsuring] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [newFolderOpen, setNewFolderOpen] = useState(false);
  // 수정 모드: 이 기록을 추가로 담을 폴더 (select 임시 선택값)
  const [folderToAdd, setFolderToAdd] = useState('');

  const { data: folders } = useFolders();
  const createFolder = useCreateFolder();
  const addRecordToFolder = useAddRecordToFolder();
  const createMutation = useCreateRecordMutation();
  const updateMutation = useUpdateRecordMutation();

  const form = useForm<RecordFormValues>({
    resolver: zodResolver(recordSchema),
    mode: 'onTouched',
    defaultValues: editRecord
      ? {
          restaurantId: editRecord.restaurantId,
          restaurantName: editRecord.restaurantName,
          rating: editRecord.rating ?? 0,
          visitDate: editRecord.visitDate ?? '',
          photoUrls: editRecord.photoUrls,
          personalReview: editRecord.personalReview ?? '',
          tags: editRecord.tags ?? [],
        }
      : {
          restaurantId: initialRestaurant?.restaurantId ?? '',
          restaurantName: initialRestaurant?.restaurantName ?? '',
          rating: 0,
          // 방문일은 비워두지 않고 오늘 날짜를 기본값으로 (대부분 당일 작성)
          visitDate: todayStr(),
          photoUrls: [],
          personalReview: '',
          tags: [],
        },
  });

  const isPending = isEdit ? updateMutation.isPending : createMutation.isPending || isEnsuring;

  // "미분류" 폴더는 하단 "미분류 (기본)" 빈 옵션이 대표하므로 드롭다운 목록에선 제외(중복 방지).
  const defaultFolderId = folders?.find((f) => f.folderName === '미분류')?.folderId ?? null;

  // 수정 모드 폴더 표시 — sync의 folder.recordIds로 현재 담긴 폴더를 역산.
  // remove 엔드포인트가 없어 "담기"만 가능(누적). 이미 담긴 폴더는 추가 목록에서 제외.
  const currentFolders =
    isEdit && recordId ? (folders ?? []).filter((f) => f.recordIds.includes(recordId)) : [];
  const addableFolders =
    isEdit && recordId ? (folders ?? []).filter((f) => !f.recordIds.includes(recordId)) : [];

  // yyyy-mm-dd → date-time (BE가 LocalDateTime 파싱). 빈 값은 그대로 통과
  const toIso = (date: string) => (date ? `${date}T00:00:00` : date);

  const onSubmit = async (values: RecordFormValues) => {
    if (!isOnline) {
      showToast('오프라인 상태에선 저장할 수 없어요', 'warning');
      return;
    }
    setServerError(null);

    if (isEdit) {
      updateMutation.mutate(
        {
          id: recordId!,
          input: {
            rating: values.rating,
            visitDate: toIso(values.visitDate),
            personalReview: values.personalReview,
            tags: values.tags,
            photoFiles,
          },
        },
        { onSuccess: () => navigate(`/records/${recordId}`, { replace: true }) },
      );
      return;
    }

    // create: folderId 보장 (없으면 "미분류" 자동 생성)
    setIsEnsuring(true);
    let folderId: number;
    try {
      folderId = selectedFolderId
        ? Number(selectedFolderId)
        : await recordApi.ensureDefaultFolder(folders ?? []);
    } catch {
      setServerError('폴더를 준비하는 중 오류가 발생했습니다. 다시 시도해주세요.');
      setIsEnsuring(false);
      return;
    }
    setIsEnsuring(false);

    const name = selectedRestaurant?.name ?? values.restaurantName;
    const branchName = selectedRestaurant?.branchName ?? '';
    const roadAddress = selectedRestaurant?.roadAddress ?? '';

    createMutation.mutate(
      {
        userId,
        name,
        branchName,
        roadAddress,
        folderId,
        rating: values.rating,
        visitDate: toIso(values.visitDate),
        personalReview: values.personalReview,
        tags: values.tags,
        photoFiles,
      },
      {
        onSuccess: (result) => {
          form.reset();
          setPhotoFiles([]);
          navigate(`/records/${result.id}`, { replace: true });
        },
        onError: (err) => {
          setServerError(
            err instanceof Error ? err.message : '저장에 실패했습니다. 다시 시도해주세요.',
          );
        },
      },
    );
  };

  const backLabel = isEdit
    ? '상세'
    : locationState.folderId
      ? (locationState.folderName ?? '폴더')
      : '메인';
  const backTo = isEdit
    ? `/records/${recordId}`
    : locationState.folderId
      ? `/folders/${locationState.folderId}`
      : '/main';

  return (
    <div className="bg-surface min-h-screen px-4 py-8">
      <div className="mx-auto w-full max-w-150">
        <div className="mb-3">
          <BackHeader label={backLabel} to={backTo} />
        </div>

        <Card className="w-full py-0">
          <CardContent className="flex flex-col gap-6 px-6 py-8 sm:px-9 sm:py-10">
            {/* 로고 + 타이틀 */}
            <div className="flex flex-col items-center gap-3 text-center">
              <div className="bg-primary flex h-12 w-12 items-center justify-center rounded-xl">
                <Utensils className="h-6 w-6 text-white" />
              </div>
              <div className="flex flex-col gap-1">
                <p className="text-foreground text-[20px] leading-snug font-medium">
                  {isEdit ? '기록 수정' : '식당 기록 작성'}
                </p>
                <p className="text-muted-foreground text-[13px]">
                  {isEdit ? '기록 내용을 수정하세요' : '다녀온 식당의 기록을 남겨보세요'}
                </p>
              </div>
            </div>

            {/* 에러 Alert */}
            {(serverError ?? createMutation.displayError) && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription className="text-destructive">
                  {serverError ?? createMutation.displayError}
                </AlertDescription>
              </Alert>
            )}
            {isEdit && updateMutation.isError && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription className="text-destructive">
                  수정에 실패했습니다. 다시 시도해주세요.
                </AlertDescription>
              </Alert>
            )}

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-5">
                {/* 식당 검색 */}
                <FormField
                  control={form.control}
                  name="restaurantId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>식당 선택</FormLabel>
                      <FormControl>
                        <RestaurantSearchField
                          value={
                            field.value
                              ? {
                                  restaurantId: field.value,
                                  restaurantName: form.getValues('restaurantName'),
                                  name:
                                    selectedRestaurant?.name ?? form.getValues('restaurantName'),
                                  branchName: selectedRestaurant?.branchName ?? '',
                                  roadAddress: selectedRestaurant?.roadAddress ?? '',
                                  isManual: selectedRestaurant?.isManual,
                                }
                              : null
                          }
                          onChange={(selected) => {
                            field.onChange(selected?.restaurantId ?? '');
                            form.setValue('restaurantName', selected?.restaurantName ?? '');
                            setSelectedRestaurant(selected);
                            setServerError(null);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* 별점 */}
                <FormField
                  control={form.control}
                  name="rating"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>별점</FormLabel>
                      <FormControl>
                        <StarRatingInput value={field.value} onChange={field.onChange} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* 방문일 */}
                <FormField
                  control={form.control}
                  name="visitDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>방문일</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* 사진 */}
                <FormField
                  control={form.control}
                  name="photoUrls"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>사진 (선택, 최대 3장)</FormLabel>
                      <FormControl>
                        <>
                          {isEdit && existingPhotoUrls.length > 0 && (
                            <div className="mb-2 flex flex-wrap gap-2">
                              {existingPhotoUrls.map((url, i) => (
                                <div key={i} className="relative">
                                  <img
                                    src={url}
                                    alt={`기존 사진 ${i + 1}`}
                                    className="h-16 w-16 rounded-lg object-cover"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const next = existingPhotoUrls.filter((_, j) => j !== i);
                                      setExistingPhotoUrls(next);
                                      field.onChange(next);
                                    }}
                                    className="bg-destructive absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full text-[10px] leading-none text-white"
                                  >
                                    ×
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                          <PhotoUploadInput
                            value={photoFiles}
                            onChange={(files) => {
                              setPhotoFiles(files);
                              field.onChange(files.map((f) => f.name));
                            }}
                          />
                        </>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* 한줄평 */}
                <FormField
                  control={form.control}
                  name="personalReview"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>한줄평 (선택)</FormLabel>
                      <FormControl>
                        <Textarea placeholder="식당에 대한 짧은 감상을 남겨보세요" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* 태그 */}
                <FormField
                  control={form.control}
                  name="tags"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>태그 (선택)</FormLabel>
                      <FormControl>
                        <>
                          <div className="mb-2 flex flex-wrap gap-1.5">
                            {RECOMMENDED_TAGS.map((tag) => {
                              const selected = field.value.includes(tag);
                              return (
                                <button
                                  key={tag}
                                  type="button"
                                  onClick={() => {
                                    const next = selected
                                      ? field.value.filter((t) => t !== tag)
                                      : field.value.length < 10
                                        ? [...field.value, tag]
                                        : field.value;
                                    field.onChange(next);
                                  }}
                                  className={`rounded-full border px-2.5 py-0.5 text-xs transition-colors ${
                                    selected
                                      ? 'bg-primary border-primary text-white'
                                      : 'border-border text-foreground hover:border-primary'
                                  }`}
                                >
                                  {tag}
                                </button>
                              );
                            })}
                          </div>
                          <TagInput value={field.value} onChange={field.onChange} />
                        </>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* 폴더 관리 (edit 모드) — 현재 담긴 폴더 표시 + 다른 폴더에 담기 */}
                {isEdit && (
                  <div className="grid gap-1.5">
                    <label className="text-foreground text-sm font-medium">폴더</label>
                    {currentFolders.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {currentFolders.map((f) => (
                          <span
                            key={f.folderId}
                            className="bg-muted text-foreground rounded-full px-2.5 py-0.5 text-xs"
                          >
                            {f.folderName}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted-foreground text-xs">담긴 폴더가 없습니다.</p>
                    )}
                    {/* 여러 폴더에 연달아 담을 수 있도록 컨트롤은 항상 유지(담을 폴더가 없으면 비활성) */}
                    <div className="flex gap-2">
                      <select
                        value={folderToAdd}
                        onChange={(e) => setFolderToAdd(e.target.value)}
                        disabled={addableFolders.length === 0}
                        className="border-input text-foreground focus-visible:border-ring h-8 w-full rounded-lg border bg-transparent px-2.5 text-sm focus:outline-none disabled:opacity-50"
                      >
                        <option value="">
                          {addableFolders.length > 0 ? '폴더에 담기...' : '담을 수 있는 폴더가 없어요'}
                        </option>
                        {addableFolders.map((f) => (
                          <option key={f.folderId} value={f.folderId}>
                            {f.folderName}
                          </option>
                        ))}
                      </select>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={!folderToAdd || addRecordToFolder.isPending}
                        onClick={() =>
                          addRecordToFolder.mutate(
                            { folderId: folderToAdd, recordId: recordId! },
                            { onSuccess: () => setFolderToAdd('') },
                          )
                        }
                      >
                        담기
                      </Button>
                    </div>
                  </div>
                )}

                {/* 저장 폴더 선택 (create 모드만) */}
                {!isEdit && (
                  <div className="grid gap-1.5">
                    <label className="text-foreground text-sm font-medium">저장 폴더</label>
                    <div className="flex gap-2">
                      <select
                        // 사전 선택된 폴더가 미분류면 "미분류 (기본)" 빈 옵션으로 표시
                        value={
                          selectedFolderId && selectedFolderId !== defaultFolderId
                            ? selectedFolderId
                            : ''
                        }
                        onChange={(e) => setSelectedFolderId(e.target.value || null)}
                        className="border-input text-foreground focus-visible:border-ring h-8 w-full rounded-lg border bg-transparent px-2.5 text-sm focus:outline-none"
                      >
                        <option value="">미분류 (기본)</option>
                        {(folders ?? [])
                          .filter((f) => f.folderName !== '미분류')
                          .map((f) => (
                            <option key={f.folderId} value={f.folderId}>
                              {f.folderName}
                            </option>
                          ))}
                      </select>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={createFolder.isPending}
                        onClick={() => {
                          createFolder.reset();
                          setNewFolderOpen(true);
                        }}
                      >
                        + 새 폴더
                      </Button>
                    </div>
                  </div>
                )}

                {!isOnline && (
                  <p className="text-muted-foreground text-center text-xs">
                    오프라인 상태에선 저장할 수 없어요
                  </p>
                )}

                <Button type="submit" className="w-full" disabled={isPending || !isOnline}>
                  {isPending ? (
                    <>
                      <Loader2 className="animate-spin" />
                      {isEdit ? '수정 중...' : '저장 중...'}
                    </>
                  ) : isEdit ? (
                    '수정 저장'
                  ) : (
                    '기록 저장'
                  )}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>

      {/* 새 폴더 만들기 — prompt() 대신 앱 내 다이얼로그 재사용(임베디드 브라우저에서도 동작) */}
      <FolderFormDialog
        open={newFolderOpen}
        onOpenChange={setNewFolderOpen}
        mode="create"
        isPending={createFolder.isPending}
        serverError={createFolder.error instanceof Error ? createFolder.error.message : undefined}
        onSubmit={(name) =>
          createFolder.mutate(name, {
            onSuccess: (created) => {
              setSelectedFolderId(created.folderId);
              setNewFolderOpen(false);
            },
          })
        }
      />

      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}
    </div>
  );
}

// ── 외부 페이지 컴포넌트 ──────────────────────────────────────────────────────

export default function RecordCreatePage() {
  const { recordId } = useParams<{ recordId?: string }>();
  const isEdit = Boolean(recordId);
  const { data: editRecord, isPending: isEditPending } = useRecord(recordId);

  if (isEdit && isEditPending) {
    return (
      <div className="bg-surface flex min-h-screen items-center justify-center">
        <Loader2 className="text-muted-foreground h-6 w-6 animate-spin" />
      </div>
    );
  }

  return (
    <RecordFormBody
      key={recordId ?? 'new'}
      isEdit={isEdit}
      editRecord={editRecord}
      recordId={recordId}
    />
  );
}
