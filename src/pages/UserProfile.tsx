import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Mail, Phone, MapPin, Calendar, Package, Edit2, Save, X, CreditCard, Globe, Bitcoin, Banknote, ChevronDown, ChevronUp } from 'lucide-react';
import { getAuth } from 'firebase/auth';
import { getFirestore, doc, getDoc, updateDoc } from 'firebase/firestore';
import { getApp } from 'firebase/app';
import UserHeader from '../components/UserHeader';
import BrandLogo from '../components/BrandLogo';
import LanguageSelector, { LanguageSettingsRow } from '../components/LanguageSelector';
import PaymentMethodsDialog, { PaymentMethodType } from '../components/PaymentMethodsDialog';
import AddressAutocomplete from '../components/AddressAutocomplete';
import { useLanguage } from '../i18n';

export default function UserProfile() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [user, setUser] = useState<any>(null);
  const [showLanguageSelector, setShowLanguageSelector] = useState(false);
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);

  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [userData, setUserData] = useState<any>(null);
  const [showManualAddress, setShowManualAddress] = useState(true);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    street: '',
    streetNumber: '',
    floor: '',
    apartment: '',
    city: '',
    postalCode: '',
    country: '',
    paymentType: '',
    paypalEmail: '',
  });

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      // Inizializza Firebase se necessario
      let app;
      try {
        app = getApp();
      } catch (error) {
        const { initializeFirebase } = await import('../services/firebaseAuth');
        await initializeFirebase();
        app = getApp();
      }

      const auth = getAuth(app);
      const currentUser = auth.currentUser;

      if (!currentUser) {
        navigate('/login');
        return;
      }

      setUser(currentUser);

      const db = getFirestore(app);
      const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
      
      if (userDoc.exists()) {
        const data = userDoc.data();
        setUserData(data);
        
        // Gestisci address che può essere stringa o oggetto
        let streetValue = '';
        let streetNumberValue = '';
        let floorValue = '';
        let apartmentValue = '';
        let cityValue = '';
        let postalCodeValue = '';
        let countryValue = '';
        
        if (data.address) {
          if (typeof data.address === 'string') {
            streetValue = data.address;
          } else if (typeof data.address === 'object') {
            streetValue = data.address.street || '';
            streetNumberValue = data.address.streetNumber || '';
            floorValue = data.address.floor || '';
            apartmentValue = data.address.apartment || '';
            cityValue = data.address.city || '';
            postalCodeValue = data.address.postalCode || '';
            countryValue = data.address.country || '';
          }
        }
        
        // Gestisci paymentMethod
        let paymentTypeValue = '';
        let paypalEmailValue = '';
        if (data.paymentMethod && typeof data.paymentMethod === 'object') {
          paymentTypeValue = data.paymentMethod.type || '';
          paypalEmailValue = data.paymentMethod.paypalEmail || '';
        }
        
        setFormData({
          firstName: data.firstName || '',
          lastName: data.lastName || '',
          phone: data.phoneNumber || data.phone || '',
          street: streetValue || data.street || '',
          streetNumber: streetNumberValue || data.streetNumber || '',
          floor: floorValue || data.floor || '',
          apartment: apartmentValue || data.apartment || '',
          city: cityValue || data.city || '',
          postalCode: postalCodeValue || data.postalCode || '',
          country: countryValue || data.country || '',
          paymentType: paymentTypeValue,
          paypalEmail: paypalEmailValue,
        });
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!user) return;

    try {
      const app = getApp();
      const db = getFirestore(app);
      
      await updateDoc(doc(db, 'users', user.uid), {
        ...formData,
        displayName: `${formData.firstName} ${formData.lastName}`,
        updatedAt: new Date(),
      });

      setEditing(false);
      loadUserData();
      alert(t.success.profileUpdated);
    } catch (error) {
      console.error('Error updating profile:', error);
      alert(t.errors.somethingWentWrong);
    }
  };

  // Helper per formattare date in modo sicuro
  const formatDate = (dateValue: any) => {
    if (!dateValue) return 'N/A';
    
    try {
      // Se è un Timestamp Firestore
      if (dateValue.toDate && typeof dateValue.toDate === 'function') {
        return dateValue.toDate().toLocaleDateString('it-IT');
      }
      // Se è già una Date
      if (dateValue instanceof Date) {
        return dateValue.toLocaleDateString('it-IT');
      }
      // Se è una stringa o numero (timestamp)
      const date = new Date(dateValue);
      if (!isNaN(date.getTime())) {
        return date.toLocaleDateString('it-IT');
      }
    } catch (error) {
      console.error('Error formatting date:', error);
    }
    
    return 'N/A';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <div className="text-xl text-gray-600">{t.common.loading}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <button
                onClick={() => navigate('/app')}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </button>
              <BrandLogo size="lg" subtitle={t.common.profile} />
            </div>
            <UserHeader />
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Profile Header */}
        <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 mb-6 relative">
          {/* Pulsante Edit in alto a destra su mobile */}
          <div className="absolute top-3 right-3 sm:hidden">
            {!editing ? (
              <button
                onClick={() => setEditing(true)}
                className="p-2 bg-primary text-white rounded-full hover:bg-primary/90 transition-colors"
              >
                <Edit2 className="w-4 h-4" />
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={handleSave}
                  className="p-2 bg-green-600 text-white rounded-full hover:bg-green-700 transition-colors"
                >
                  <Save className="w-4 h-4" />
                </button>
                <button
                  onClick={() => { setEditing(false); loadUserData(); }}
                  className="p-2 bg-gray-200 text-gray-800 rounded-full hover:bg-gray-300 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            {/* Avatar e Info */}
            <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0">
              {user?.photoURL ? (
                <img 
                  src={user.photoURL} 
                  alt={formData.firstName || 'User'} 
                  className="w-14 h-14 sm:w-20 sm:h-20 rounded-full object-cover flex-shrink-0"
                />
              ) : (
                <div className="w-14 h-14 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center text-white text-xl sm:text-3xl font-bold flex-shrink-0">
                  {formData.firstName?.[0]}{formData.lastName?.[0]}
                </div>
              )}
              <div className="min-w-0 flex-1 pr-12 sm:pr-0">
                <h2 className="text-lg sm:text-2xl font-bold text-gray-900 truncate">
                  {formData.firstName} {formData.lastName}
                </h2>
                <p className="text-sm text-gray-600 truncate">{user?.email}</p>
                <span className="inline-block mt-1 px-2 py-0.5 bg-orange-100 text-orange-800 text-xs font-medium rounded-full">
                  👤 {t.profileFields.user}
                </span>
              </div>
            </div>
            
            {/* Pulsanti - solo desktop */}
            <div className="hidden sm:flex gap-2 flex-shrink-0">
              {!editing ? (
                <button
                  onClick={() => setEditing(true)}
                  className="flex items-center gap-2 px-3 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm"
                >
                  <Edit2 className="w-4 h-4" />
                  {t.profileFields.editProfile}
                </button>
              ) : (
                <>
                  <button
                    onClick={handleSave}
                    className="flex items-center gap-2 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                  >
                    <Save className="w-4 h-4" />
                    {t.profileFields.saveProfile}
                  </button>
                  <button
                    onClick={() => { setEditing(false); loadUserData(); }}
                    className="flex items-center gap-2 px-3 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors text-sm"
                  >
                    <X className="w-4 h-4" />
                    {t.profileFields.cancelEdit}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Profile Info */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">{t.profileFields.personalInfo}</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <User className="w-4 h-4 inline mr-1" />
                {t.settings.firstName}
              </label>
              {editing ? (
                <input
                  type="text"
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                />
              ) : (
                <p className="text-gray-900 px-4 py-2 bg-gray-50 rounded-lg">{formData.firstName || t.profileFields.notSpecified}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <User className="w-4 h-4 inline mr-1" />
                {t.settings.lastName}
              </label>
              {editing ? (
                <input
                  type="text"
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                />
              ) : (
                <p className="text-gray-900 px-4 py-2 bg-gray-50 rounded-lg">{formData.lastName || t.profileFields.notSpecified}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <Mail className="w-4 h-4 inline mr-1" />
                Email
              </label>
              <p className="text-gray-900 px-4 py-2 bg-gray-100 rounded-lg">{user?.email}</p>
              <p className="text-xs text-gray-500 mt-1">{t.profileFields.emailCannotBeChanged}</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <Phone className="w-4 h-4 inline mr-1" />
                {t.settings.phone}
              </label>
              {editing ? (
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                />
              ) : (
                <p className="text-gray-900 px-4 py-2 bg-gray-50 rounded-lg">{formData.phone || t.profileFields.notSpecified}</p>
              )}
            </div>
          </div>
        </div>

        {/* Address Info */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">
            <MapPin className="w-5 h-5 inline mr-2" />
            {t.common.address}
          </h3>
          
          <div className="grid grid-cols-1 gap-4">
            {/* Google Places Autocomplete - solo in modalità editing */}
            {editing && (
              <div className="mb-2">
                <AddressAutocomplete
                  placeholder={t.setup?.searchAddress || 'Search your address...'}
                  onAddressSelect={(address) => {
                    setFormData(prev => ({
                      ...prev,
                      street: address.street,
                      streetNumber: address.streetNumber,
                      city: address.city,
                      postalCode: address.postalCode,
                      country: address.country || prev.country
                    }));
                    setShowManualAddress(true);
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowManualAddress(!showManualAddress)}
                  className="flex items-center gap-2 text-sm text-primary hover:text-primary/80 transition-colors mt-2"
                >
                  {showManualAddress ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  {t.setup?.orEnterManually || 'Or enter manually'}
                </button>
              </div>
            )}

            {/* Campi manuali - sempre visibili in view mode, toggle in edit mode */}
            {(!editing || showManualAddress) && (
              <>
                <div className="grid grid-cols-3 gap-4">
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t.profileFields.street}</label>
                    {editing ? (
                      <input
                        type="text"
                        value={formData.street}
                        onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    ) : (
                      <p className="text-gray-900 px-4 py-2 bg-gray-50 rounded-lg">{formData.street || t.profileFields.notSpecified}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t.profileFields.streetNumber}</label>
                    {editing ? (
                      <input
                        type="text"
                        value={formData.streetNumber}
                        onChange={(e) => setFormData({ ...formData, streetNumber: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    ) : (
                      <p className="text-gray-900 px-4 py-2 bg-gray-50 rounded-lg">{formData.streetNumber || '-'}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t.profileFields.floor}</label>
                    {editing ? (
                      <input
                        type="text"
                        value={formData.floor}
                        onChange={(e) => setFormData({ ...formData, floor: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                        placeholder="Es: 2"
                      />
                    ) : (
                      <p className="text-gray-900 px-4 py-2 bg-gray-50 rounded-lg">{formData.floor || '-'}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t.profileFields.apartment}</label>
                    {editing ? (
                      <input
                        type="text"
                        value={formData.apartment}
                        onChange={(e) => setFormData({ ...formData, apartment: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                        placeholder="Es: A"
                      />
                    ) : (
                      <p className="text-gray-900 px-4 py-2 bg-gray-50 rounded-lg">{formData.apartment || '-'}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t.profileFields.city}</label>
                    {editing ? (
                      <input
                        type="text"
                        value={formData.city}
                        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    ) : (
                      <p className="text-gray-900 px-4 py-2 bg-gray-50 rounded-lg">{formData.city || t.profileFields.notSpecified}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t.setup?.postalCode || 'CAP'}</label>
                    {editing ? (
                      <input
                        type="text"
                        value={formData.postalCode}
                        onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    ) : (
                      <p className="text-gray-900 px-4 py-2 bg-gray-50 rounded-lg">{formData.postalCode || t.profileFields.notSpecified}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t.setup?.country || 'Paese'}</label>
                  {editing ? (
                    <input
                      type="text"
                      value={formData.country}
                      onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  ) : (
                    <p className="text-gray-900 px-4 py-2 bg-gray-50 rounded-lg">{formData.country || t.profileFields.notSpecified}</p>
                  )}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Account Info */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">
            <Calendar className="w-5 h-5 inline mr-2" />
            {t.profileFields?.accountInfo || 'Account Information'}
          </h3>
          
          <div className="space-y-3">
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-gray-600">{t.profileFields?.accountCreated || 'Account created'}</span>
              <span className="text-gray-900 font-medium">
                {formatDate(userData?.createdAt)}
              </span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-gray-600">{t.profileFields?.lastUpdated || 'Last updated'}</span>
              <span className="text-gray-900 font-medium">
                {formatDate(userData?.updatedAt)}
              </span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-gray-600">{t.profileFields?.totalOrders || 'Total orders'}</span>
              <span className="text-gray-900 font-medium flex items-center gap-1">
                <Package className="w-4 h-4" />
                {userData?.totalOrders || 0}
              </span>
            </div>
          </div>
        </div>

        {/* Payment Method */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">
            <CreditCard className="w-5 h-5 inline mr-2" />
            {t.payments.paymentMethods}
          </h3>
          
          <div className="space-y-3">
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-gray-600">{t.profileFields?.preferredMethod || 'Preferred method'}</span>
              <span className="text-gray-900 font-medium flex items-center gap-2">
                {formData.paymentType === 'card' && (
                  <>
                    <CreditCard className="w-4 h-4 text-orange-500" />
                    {t.payments?.creditCard || 'Credit Card'}
                  </>
                )}
                {formData.paymentType === 'paypal' && (
                  <>
                    <span className="text-blue-500">🅿️</span>
                    PayPal
                  </>
                )}
                {formData.paymentType === 'crypto' && (
                  <>
                    <Bitcoin className="w-4 h-4 text-yellow-500" />
                    {t.payments?.crypto || 'Crypto'}
                  </>
                )}
                {formData.paymentType === 'cash' && (
                  <>
                    <Banknote className="w-4 h-4 text-green-500" />
                    {t.payments?.cash || 'Cash'}
                  </>
                )}
                {!formData.paymentType && (
                  <span className="text-gray-400">{t.profileFields?.notSet || 'Not set'}</span>
                )}
              </span>
            </div>
            {formData.paymentType === 'paypal' && formData.paypalEmail && (
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-gray-600">Email PayPal</span>
                <span className="text-gray-900 font-medium">{formData.paypalEmail}</span>
              </div>
            )}
            <div className="pt-3">
              <button
                onClick={() => setShowPaymentDialog(true)}
                className="w-full px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors">
                {formData.paymentType ? (t.payments?.changePaymentMethod || 'Change payment method') : (t.payments?.addPaymentMethod || 'Add payment method')}
              </button>
            </div>
          </div>
        </div>

        {/* Language Settings */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">
            <Globe className="w-5 h-5 inline mr-2" />
            {t.settings.language}
          </h3>
          <LanguageSettingsRow onClick={() => setShowLanguageSelector(true)} />
        </div>
      </div>

      {/* Language Selector Dialog */}
      <LanguageSelector 
        isOpen={showLanguageSelector} 
        onClose={() => setShowLanguageSelector(false)} 
      />

      {/* Payment Methods Dialog */}
      <PaymentMethodsDialog
        isOpen={showPaymentDialog}
        onClose={() => setShowPaymentDialog(false)}
        currentMethod={formData.paymentType as PaymentMethodType || ''}
        paypalEmail={formData.paypalEmail}
        onSave={(method, email) => {
          setFormData({
            ...formData,
            paymentType: method,
            paypalEmail: email || '',
          });
        }}
      />
    </div>
  );
}
