import React from 'react';
import { AlertTriangle, AlertCircle, HelpCircle } from 'lucide-react';
import Modal from './Modal';
import Button from './Button';

export const ConfirmationModal = ({
  isOpen,
  onClose,
  onCancel,
  onConfirm,
  title = 'Confirm Action',
  message,
  children,
  confirmLabel,
  confirmText = confirmLabel || 'Confirm',
  cancelText = 'Cancel',
  variant = 'danger',
  loading = false,
}) => {
  const close = onClose || onCancel;
  const getIcon = () => {
    switch (variant) {
      case 'danger':
        return (
          <div className="p-3 bg-[#ffe4e6] text-[#be123c] rounded-2xl">
            <AlertTriangle className="w-6 h-6" />
          </div>
        );
      case 'warning':
        return (
          <div className="p-3 bg-[#fff5dd] text-[#a36b0d] rounded-2xl">
            <AlertCircle className="w-6 h-6" />
          </div>
        );
      default:
        return (
          <div className="p-3 bg-[#e3f5f0] text-[#087f6d] rounded-2xl">
            <HelpCircle className="w-6 h-6" />
          </div>
        );
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={close}
      maxWidth="max-w-md"
      footer={
        <>
          <Button variant="secondary" onClick={close} disabled={loading}>
            {cancelText}
          </Button>
          <Button
            variant={variant === 'danger' ? 'danger' : 'primary'}
            onClick={onConfirm}
            disabled={loading}
          >
            {confirmText}
          </Button>
        </>
      }
    >
      <div className="flex flex-col items-center text-center p-2">
        {getIcon()}
        <h4 className="text-lg font-bold text-[#092a32] mt-4 mb-1.5 tracking-tight">
          {title}
        </h4>
        <div className="text-xs text-[#628097] leading-relaxed max-w-sm">
          {message ?? children ?? 'Are you sure you want to proceed with this action? This operation cannot be undone.'}
        </div>
      </div>
    </Modal>
  );
};

export default ConfirmationModal;
