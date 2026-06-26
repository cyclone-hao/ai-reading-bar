'use client';

import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';

interface ToastContextType {
  showToast: (message: string, duration?: number) => void;
}

const ToastContext = createContext<ToastContextType>({ showToast: () => {} });

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ message: string; visible: boolean }>({
    message: '',
    visible: false,
  });

  const showToast = useCallback((message: string, duration = 2500) => {
    setToast({ message, visible: true });
    setTimeout(() => setToast((prev) => ({ ...prev, visible: false })), duration);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {/* Toast UI */}
      <div
        className={`
          fixed bottom-[100px] left-1/2 -translate-x-1/2
          bg-white border-[1.5px] border-[rgba(255,139,107,.3)]
          rounded-[32px] py-3.5 px-10 text-[#4A3728] text-lg font-semibold
          z-[9999] whitespace-nowrap shadow-[0_8px_32px_rgba(180,140,100,.15)]
          transition-all duration-350 pointer-events-none
          ${toast.visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}
        `}
      >
        {toast.message}
      </div>
    </ToastContext.Provider>
  );
}
