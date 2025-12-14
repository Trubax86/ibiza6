/**
 * Payment Methods Dialog - Gestione metodi di pagamento nel profilo utente
 */

import { useState, useEffect } from 'react';
import { X, CreditCard, Bitcoin, Banknote, Check } from 'lucide-react';
import { getApp } from 'firebase/app';
import { getFirestore, doc, updateDoc } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { useLanguage } from '../i18n/LanguageContext';

export type PaymentMethodType = 'card' | 'paypal' | 'crypto' | 'cash';

interface PaymentMethodsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  currentMethod: PaymentMethodType | '';
  paypalEmail?: string;
  onSave: (method: PaymentMethodType, paypalEmail?: string) => void;
}

export default function PaymentMethodsDialog({
  isOpen,
  onClose,
  currentMethod,
  paypalEmail: initialPaypalEmail = '',
  onSave,
}: PaymentMethodsDialogProps) {
  const { t } = useLanguage();
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethodType | ''>(currentMethod);
  const [paypalEmail, setPaypalEmail] = useState(initialPaypalEmail);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setSelectedMethod(currentMethod);
    setPaypalEmail(initialPaypalEmail);
  }, [currentMethod, initialPaypalEmail, isOpen]);

  const handleSave = async () => {
    if (!selectedMethod) {
      setError('Seleziona un metodo di pagamento');
      return;
    }

    if (selectedMethod === 'paypal' && !paypalEmail) {
      setError('Inserisci la tua email PayPal');
      return;
    }

    if (selectedMethod === 'paypal') {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(paypalEmail)) {
        setError('Email PayPal non valida');
        return;
      }
    }

    setSaving(true);
    setError('');

    try {
      const app = getApp();
      const auth = getAuth(app);
      const db = getFirestore(app);

      if (!auth.currentUser) {
        setError('Utente non autenticato');
        setSaving(false);
        return;
      }

      await updateDoc(doc(db, 'users', auth.currentUser.uid), {
        paymentMethod: {
          type: selectedMethod,
          paypalEmail: selectedMethod === 'paypal' ? paypalEmail : '',
        },
        updatedAt: new Date(),
      });

      onSave(selectedMethod, selectedMethod === 'paypal' ? paypalEmail : undefined);
      onClose();
    } catch (err) {
      console.error('Error saving payment method:', err);
      setError('Errore nel salvataggio');
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  const methods = [
    {
      id: 'card' as PaymentMethodType,
      name: t.payments.creditCard,
      description: 'Visa, Mastercard, American Express',
      icon: CreditCard,
      color: 'orange',
    },
    {
      id: 'paypal' as PaymentMethodType,
      name: 'PayPal',
      description: 'Pagamento sicuro e veloce',
      icon: () => (
        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
          <path d="M7.076 21.337H2.47a.641.641 0 0 1-.633-.74L4.944 3.72a.77.77 0 0 1 .757-.629h6.724c2.332 0 4.058.625 5.13 1.86.972 1.12 1.258 2.574.85 4.32-.014.06-.03.12-.044.18-.014.06-.03.12-.046.177l-.002.008c-.68 2.88-2.592 4.72-5.396 5.19-.386.065-.8.097-1.236.097H9.13a.77.77 0 0 0-.758.63l-.93 5.784a.641.641 0 0 1-.633.54h-.733v-.54z"/>
        </svg>
      ),
      color: 'blue',
    },
    {
      id: 'crypto' as PaymentMethodType,
      name: t.payments.crypto,
      description: 'Bitcoin, Ethereum, USDT',
      icon: Bitcoin,
      color: 'yellow',
    },
    {
      id: 'cash' as PaymentMethodType,
      name: t.payments.cashOnDelivery,
      description: 'Paga al rider alla consegna',
      icon: Banknote,
      color: 'green',
    },
  ];

  const getColorClasses = (color: string, isSelected: boolean) => {
    const colors: Record<string, { border: string; bg: string; text: string }> = {
      orange: { border: 'border-orange-500', bg: 'bg-orange-50', text: 'text-orange-600' },
      blue: { border: 'border-blue-500', bg: 'bg-blue-50', text: 'text-blue-600' },
      yellow: { border: 'border-yellow-500', bg: 'bg-yellow-50', text: 'text-yellow-600' },
      green: { border: 'border-green-500', bg: 'bg-green-50', text: 'text-green-600' },
    };
    return isSelected ? colors[color] : { border: 'border-gray-200', bg: 'bg-white', text: 'text-gray-500' };
  };

  return (
    <div 
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-6 text-white rounded-t-2xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <CreditCard className="w-8 h-8" />
              <div>
                <h2 className="text-xl font-bold">{t.payments.paymentMethods}</h2>
                <p className="text-orange-100 text-sm">{t.payments.selectPreferredMethod}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-full transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="space-y-3">
            {methods.map((method) => {
              const isSelected = selectedMethod === method.id;
              const colors = getColorClasses(method.color, isSelected);
              const Icon = method.icon;

              return (
                <button
                  key={method.id}
                  type="button"
                  onClick={() => {
                    setSelectedMethod(method.id);
                    setError('');
                  }}
                  className={`w-full p-4 rounded-xl border-2 transition-all flex items-center gap-4 ${colors.border} ${colors.bg}`}
                >
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center ${isSelected ? colors.bg : 'bg-gray-100'}`}>
                    <Icon className={`w-6 h-6 ${colors.text}`} />
                  </div>
                  <div className="flex-1 text-left">
                    <p className={`font-semibold ${isSelected ? colors.text : 'text-gray-800'}`}>
                      {method.name}
                    </p>
                    <p className="text-sm text-gray-500">{method.description}</p>
                  </div>
                  {isSelected && (
                    <div className={`w-6 h-6 rounded-full ${colors.text.replace('text-', 'bg-')} flex items-center justify-center`}>
                      <Check className="w-4 h-4 text-white" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* PayPal Email Input */}
          {selectedMethod === 'paypal' && (
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email PayPal
              </label>
              <input
                type="email"
                value={paypalEmail}
                onChange={(e) => setPaypalEmail(e.target.value)}
                placeholder="email@esempio.com"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          )}

          {/* Cash Info */}
          {selectedMethod === 'cash' && (
            <div className="mt-4 p-4 bg-green-50 rounded-lg border border-green-200">
              <p className="text-sm text-green-800">
                <strong>💵 Pagamento in Contanti</strong><br />
                Pagherai direttamente al rider alla consegna. Assicurati di avere l'importo esatto o indica le banconote che userai per ricevere il resto.
              </p>
            </div>
          )}

          {error && (
            <div className="mt-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm">
              {error}
            </div>
          )}

          {/* Save Button */}
          <button
            onClick={handleSave}
            disabled={saving || !selectedMethod}
            className={`w-full mt-6 py-4 rounded-xl font-bold text-lg transition-colors ${
              selectedMethod
                ? 'bg-orange-600 text-white hover:bg-orange-700'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            {saving ? t.common.loading : t.common.save}
          </button>
        </div>
      </div>
    </div>
  );
}
