import { useCallback, useMemo, useState } from 'react';
import { ToastContext } from './contexts.js';
import SileoToast from '../components/SileoToast.jsx';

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
