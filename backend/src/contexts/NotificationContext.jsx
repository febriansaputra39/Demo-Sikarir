
import React, {
  createContext,
  useState,
  useCallback,
  useMemo,
  useEffect,
  useRef
} from 'react';

import {
  CheckCircle,
  AlertCircle,
  AlertTriangle,
  Info,
  X
} from 'lucide-react';

// ==========================================
// NOTIFICATION CONTEXT
// ==========================================

export const NotificationContext = createContext(null);

// ==========================================
// NOTIFICATION PROVIDER
// ==========================================

export function NotificationProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());

  // ========================================
  // REMOVE NOTIFICATION
  // ========================================

  const removeToast = useCallback((id) => {
    const existingTimer = timersRef.current.get(id);
    if (existingTimer) {
      clearTimeout(existingTimer);
      timersRef.current.delete(id);
    }

    setToasts((previousToasts) =>
      previousToasts.filter((toast) => toast.id !== id)
    );
  }, []);

  // ========================================
  // CREATE NOTIFICATION
  // ========================================

  const notify = useCallback(
    (message, type = 'info', duration = 4000) => {
      if (!message) return null;

      const id = `toast_${Date.now()}_${Math.random()
        .toString(36)
        .substring(2, 9)}`;

      const newToast = {
        id,
        message: String(message),
        type
      };

      setToasts((previousToasts) => [
        ...previousToasts,
        newToast
      ]);

      const timeoutMs = Number(duration) > 0 ? Number(duration) : 4000;
      const timer = setTimeout(() => {
        removeToast(id);
      }, timeoutMs);
      timersRef.current.set(id, timer);

      return id;
    },
    [removeToast]
  );

  // ========================================
  // CLEANUP TIMERS ON UNMOUNT
  // ========================================

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  // ========================================
  // NOTIFICATION ACTIONS
  // ========================================

  const success = useCallback(
    (message, duration) => notify(message, 'success', duration),
    [notify]
  );

  const error = useCallback(
    (message, duration) => notify(message, 'error', duration),
    [notify]
  );

  const warning = useCallback(
    (message, duration) => notify(message, 'warning', duration),
    [notify]
  );

  const info = useCallback(
    (message, duration) => notify(message, 'info', duration),
    [notify]
  );

  // ========================================
  // CONTEXT VALUE (STABLE REFERENCE)
  // ========================================

  const value = useMemo(
    () => ({
      notify,
      removeToast,
      success,
      error,
      warning,
      info
    }),
    [
      notify,
      removeToast,
      success,
      error,
      warning,
      info
    ]
  );

  // ========================================
  // NOTIFICATION ICON
  // ========================================

  const getToastIcon = (type) => {
    switch (type) {
      case 'success':
        return <CheckCircle size={20} color="#10b981" />;

      case 'error':
        return <AlertCircle size={20} color="#ef4444" />;

      case 'warning':
        return <AlertTriangle size={20} color="#f59e0b" />;

      default:
        return <Info size={20} color="#0ea5e9" />;
    }
  };

  // ========================================
  // RENDER PROVIDER
  // ========================================

  return (
    <NotificationContext.Provider value={value}>
      {children}

      <div
        className="toast-container"
        role="region"
        aria-live="polite"
        aria-label="Notifikasi sistem"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`toast-item toast-${toast.type}`}
            role="status"
          >
            <span className="toast-icon">
              {getToastIcon(toast.type)}
            </span>

            <div
              style={{
                flex: 1,
                fontWeight: 500
              }}
            >
              {toast.message}
            </div>

            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              aria-label="Tutup notifikasi"
              title="Tutup"
              style={{
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                color: '#94a3b8',
                padding: '2px',
                display: 'flex',
                alignItems: 'center'
              }}
            >
              <X size={16} />
            </button>
          </div>
        ))}
      </div>
    </NotificationContext.Provider>
  );
}

export default NotificationContext;
