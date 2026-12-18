import React, { useState } from 'react';
import { Lock, X } from 'lucide-react';
import { ADMIN_PIN, ADMIN_UNLOCK_STORAGE_KEY } from '../data/gallery';

interface PinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const PinModal: React.FC<PinModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.trim() === ADMIN_PIN) {
      try {
        localStorage.setItem(ADMIN_UNLOCK_STORAGE_KEY, 'true');
      } catch {
        // Ignore storage error in restricted contexts
      }
      setPin('');
      setError(false);
      onSuccess();
    } else {
      setError(true);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#3B1D27]/40 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pin-modal-title"
    >
      <div className="relative w-full max-w-sm rounded-[2rem] border border-[#F2D2DC] bg-white p-7 shadow-2xl animate-soft-scale">
        <button
          type="button"
          onClick={() => {
            setPin('');
            setError(false);
            onClose();
          }}
          aria-label="Cerrar"
          className="absolute right-4 top-4 rounded-full p-2 text-[#9E7C87] transition-colors hover:bg-[#FFF2F6] hover:text-[#4A2B36]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FCE6ED] text-[#B85A74]">
          <Lock className="h-5 w-5" />
        </div>

        <h2
          id="pin-modal-title"
          className="mt-4 text-center font-display text-2xl font-semibold text-[#4A2B36]"
        >
          Acceso Administrativo
        </h2>
        <p className="mt-1.5 text-center text-xs leading-relaxed text-[#76535F]">
          Ingresa el PIN de seguridad. Una vez validado, este dispositivo quedará autorizado
          automáticamente.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <input
              type="password"
              inputMode="numeric"
              autoFocus
              maxLength={10}
              value={pin}
              onChange={(e) => {
                setPin(e.target.value);
                if (error) setError(false);
              }}
              placeholder="PIN de seguridad"
              className="w-full rounded-xl border border-[#EBD0D9] bg-[#FFFDFE] px-4 py-3 text-center font-mono-code text-lg tracking-[0.25em] text-[#4A2B36] outline-none focus:border-[#D1738B] focus:ring-2 focus:ring-[#D1738B]/20"
            />
            {error && (
              <p className="mt-2 text-center text-xs font-medium text-rose-700">
                PIN incorrecto. Verifica e intenta nuevamente.
              </p>
            )}
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-[#D1738B] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#BD5C75]"
          >
            Entrar al panel
          </button>
        </form>
      </div>
    </div>
  );
};
