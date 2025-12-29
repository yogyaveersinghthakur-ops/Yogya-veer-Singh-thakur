
import React from 'react';
import Button from './Button';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  confirmButtonText?: string;
  onConfirm?: () => void;
  showCancelButton?: boolean;
}

const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  confirmButtonText,
  onConfirm,
  showCancelButton = true,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75 p-4">
      <div className="bg-gray-800 rounded-lg shadow-xl max-w-md w-full p-6 relative">
        <h3 className="text-xl font-semibold text-gray-100 mb-4">{title}</h3>
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-200 focus:outline-none"
          aria-label="Close"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </button>
        <div className="text-gray-300 mb-6 text-sm">
          {children}
        </div>
        <div className="flex justify-end space-x-3">
          {showCancelButton && (
            <Button onClick={onClose} variant="secondary">
              Cancel
            </Button>
          )}
          {onConfirm && confirmButtonText && (
            <Button onClick={onConfirm} variant="primary">
              {confirmButtonText}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Modal;
