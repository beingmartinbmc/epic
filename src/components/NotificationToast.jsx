import React, { useState, useEffect, useCallback } from 'react';

const ICONS = {
  success: 'fas fa-check-circle',
  error: 'fas fa-exclamation-circle',
  warning: 'fas fa-exclamation-triangle',
  info: 'fas fa-info-circle'
};

const EXIT_MS = 280;

const NotificationToast = ({ message, type = 'info', duration = 4000, onClose }) => {
  const [isExiting, setIsExiting] = useState(false);

  const handleClose = useCallback(() => {
    setIsExiting(true);
    setTimeout(() => onClose?.(), EXIT_MS);
  }, [onClose]);

  useEffect(() => {
    const timer = setTimeout(handleClose, duration);
    return () => clearTimeout(timer);
  }, [duration, handleClose]);

  return (
    <div
      className={`notification-toast notification-toast--${type} ${isExiting ? 'exiting' : ''}`}
      role="status"
    >
      <i className={`notification-toast__icon ${ICONS[type] || ICONS.info}`} aria-hidden="true"></i>

      <div className="notification-toast__body">
        <p className="notification-toast__title">
          {type.charAt(0).toUpperCase() + type.slice(1)}
        </p>
        <p className="notification-toast__message">{message}</p>
      </div>

      <button type="button" className="notification-toast__close" onClick={handleClose} aria-label="Dismiss">
        <i className="fas fa-times" aria-hidden="true"></i>
      </button>

      <span
        className="notification-toast__progress"
        style={{ animationDuration: `${duration}ms` }}
        aria-hidden="true"
      />
    </div>
  );
};

export default NotificationToast;
