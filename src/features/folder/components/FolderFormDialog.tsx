// 폴더 생성·이름변경 공용 다이얼로그 — RHF + Zod
import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { Button } from '@/shared/components/ui/button';
import { Alert, AlertDescription } from '@/shared/components/ui/alert';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/shared/components/ui/form';
import { Input } from '@/shared/components/ui/input';

const folderNameSchema = z.object({
  name: z.string().min(1, '폴더 이름을 입력해주세요').max(100, '폴더 이름은 100자 이하여야 합니다'),
});

type FormValues = z.infer<typeof folderNameSchema>;

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: 'create' | 'edit';
  initialName?: string;
  isPending: boolean;
  onSubmit: (name: string) => void;
  serverError?: string;
}

export function FolderFormDialog({
  open,
  onOpenChange,
  mode,
  initialName = '',
  isPending,
  onSubmit,
  serverError,
}: Props) {
  const form = useForm<FormValues>({
    resolver: zodResolver(folderNameSchema),
    defaultValues: { name: initialName },
  });

  // 다이얼로그가 열릴 때마다 초기값 반영
  useEffect(() => {
    if (open) form.reset({ name: initialName });
  }, [open, initialName, form]);

  const handleSubmit = (values: FormValues) => {
    onSubmit(values.name);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>{mode === 'create' ? '새 폴더 만들기' : '폴더 이름 변경'}</DialogTitle>
        </DialogHeader>

        {serverError && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{serverError}</AlertDescription>
          </Alert>
        )}

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="flex flex-col gap-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>폴더 이름</FormLabel>
                  <FormControl>
                    <Input placeholder="이름을 입력하세요" autoFocus {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                취소
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? (
                  <>
                    <Loader2 className="animate-spin" />
                    저장 중...
                  </>
                ) : mode === 'create' ? (
                  '만들기'
                ) : (
                  '저장'
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
