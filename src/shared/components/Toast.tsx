import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

interface ToastProps {
  message: string;
  type?: 'success' | 'error' | 'warning';
  duration?: number;
  onClose: () => void;
}

export const Toast = ({ message, type = 'error', duration = 3000, onClose }: ToastProps) => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);

  if (!visible) return null;

  // 디자인 토큰만 사용. warning 전용 토큰이 없어 노란 계열인 rating(골드) 토큰 재사용.
  const bgColor = {
    success: 'bg-success',
    error: 'bg-error',
    warning: 'bg-rating',
  }[type];

  return createPortal(
    <div
      className={`${bgColor} fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-lg px-4 py-3 text-sm font-medium text-white shadow-lg`}
    >
      {message}
    </div>,
    document.body,
  );
};
