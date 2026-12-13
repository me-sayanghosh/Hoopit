import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import SileoToast from '../components/SileoToast.jsx';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toast, setToast] = useState({
    isVisible: false,
    message: '',
    type: 'success',
    actionLabel: '',
    onAction: null,
    position: 'bottom-center',
  });

  const showToast = useCallback((message, type = 'success', options = {}) => {
    setToast({
      isVisible: true,
      message,
      type,
      actionLabel: options.actionLabel || '',
      onAction: options.onAction || null,
      position: options.position || 'bottom-center',
    });
  }, []);

  const hideToast = useCallback(() => {
    setToast((prev) => ({ ...prev, isVisible: false }));
  }, []);

  const value = useMemo(
    () => ({ showToast, hideToast }),
    [showToast, hideToast]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <SileoToast
        isVisible={toast.isVisible}
        message={toast.message}
        type={toast.type}
        actionLabel={toast.actionLabel}
        onAction={toast.onAction}
        position={toast.position}
        onClose={hideToast}
      />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
}
