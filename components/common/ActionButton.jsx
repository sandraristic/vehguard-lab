import { useRef, useState } from 'react';

import Button from '@mui/material/Button';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';

export function ActionButton({
  action,
  successMessage,
  disabled = false,
  startIcon,
  variant = 'outlined',
  children,
  ...props
}) {
  const actionLock = useRef(false);

  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState(null);

  const handleClose = () => {
    setNotification(null);
  };

  const handleClick = async () => {
    if (actionLock.current || disabled) {
      return;
    }

    actionLock.current = true;
    setIsLoading(true);

    try {
      // Allow the loading indicator to render before processing the action.
      await new Promise((resolve) => {
        requestAnimationFrame(() => setTimeout(resolve, 0));
      });

      await action();

      if (successMessage) {
        setNotification({
          message: successMessage,
          severity: 'success',
        });
      }
    } catch (error) {
      setNotification({
        message: error instanceof Error ? error.message : 'Action failed.',
        severity: 'error',
      });
    } finally {
      actionLock.current = false;
      setIsLoading(false);
    }
  };

  return (
    <>
      <Button
        {...props}
        variant={variant}
        startIcon={isLoading ? <CircularProgress size={18} color="inherit" /> : startIcon}
        aria-busy={isLoading}
        disabled={disabled || isLoading}
        onClick={handleClick}
      >
        {children}
      </Button>

      <Snackbar open={Boolean(notification)} autoHideDuration={5000} onClose={handleClose}>
        <Alert severity={notification?.severity || 'success'} onClose={handleClose}>
          {notification?.message}
        </Alert>
      </Snackbar>
    </>
  );
}
