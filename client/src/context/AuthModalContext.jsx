/*
 * AUTH MODAL CONTEXT
 * 
 * This manages the login/signup popup dialog.
 * It's separate from AuthContext because it only handles showing/hiding the modal.
 * 
 * Simple concept: Any component can call openAuthModal() to show login popup
 */

import { createContext, useContext, useState } from 'react';
import AuthDialog from '../components/AuthDialog';

// Create the context
const AuthModalContext = createContext();

// Provider component that wraps the app
export const AuthModalProvider = ({ children }) => {
  // STATE: Is modal open? What mode (login or signup)?
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState('login'); // 'login' or 'signup'
  const [onSuccessCallback, setOnSuccessCallback] = useState(null);

  // FUNCTION: Open the modal
  const openAuthModal = (options = {}) => {
    if (options.mode) {
      setMode(options.mode); // Can be 'login' or 'signup'
    }
    if (options.onSuccess) {
      setOnSuccessCallback(() => options.onSuccess); // Callback after successful login
    }
    setIsOpen(true);
  };

  // FUNCTION: Close the modal
  const closeAuthModal = () => {
    setIsOpen(false);
    setOnSuccessCallback(null);
  };

  // FUNCTION: Handle successful login/signup
  const handleSuccess = () => {
    if (onSuccessCallback) {
      onSuccessCallback(); // Run the callback if provided
    }
    closeAuthModal(); // Close modal
  };

  // PROVIDE: Give open/close functions to all components
  const value = {
    openAuthModal,
    closeAuthModal,
  };

  return (
    <AuthModalContext.Provider value={value}>
      {children}
      {/* The actual modal dialog - always rendered, shows/hides based on isOpen */}
      <AuthDialog 
        open={isOpen} 
        mode={mode} 
        onClose={closeAuthModal} 
        onSuccess={handleSuccess} 
      />
    </AuthModalContext.Provider>
  );
};

// HOOK: Easy way to open/close auth modal
// Usage: const { openAuthModal } = useAuthModal();
export const useAuthModal = () => {
  const context = useContext(AuthModalContext);
  if (!context) {
    throw new Error('useAuthModal must be used inside AuthModalProvider');
  }
  return context;
};
