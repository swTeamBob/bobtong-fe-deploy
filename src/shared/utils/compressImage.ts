// 업로드 전 클라이언트 이미지 압축 유틸 — OCI 연동 시 이 압축 File을 업로드
import imageCompression from 'browser-image-compression';

export async function compressImage(file: File): Promise<File> {
  try {
    const compressed = await imageCompression(file, {
      maxSizeMB: 1,
      maxWidthOrHeight: 1920,
      useWebWorker: true,
      fileType: file.type, // 원본 타입(JPG/PNG) 유지
    });
    // 이름·타입을 원본과 동일하게 유지한 File로 래핑
    return new File([compressed], file.name, { type: file.type });
  } catch {
    // 압축 실패 시 원본 그대로 반환
    return file;
  }
}
