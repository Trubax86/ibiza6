import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, MapPin, Globe, Building, Phone, Mail, User, CheckCircle, Power } from 'lucide-react';
import UserHeader from '../components/UserHeader';
import StripeConnectPanel from '../components/StripeConnectPanel';
import LanguageSelector, { LanguageSettingsRow } from '../components/LanguageSelector';
import { useLanguage } from '../i18n';
import { getApp } from 'firebase/app';
import { getFirestore, doc, getDoc, updateDoc } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

interface SuperUserData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  companyName: string;
  zoneName: string; // Città/Isola di copertura (es. "Ibiza")
  country: string;  // Paese (es. "Spagna")
  address: string;
}

export default function SuperUserSettings() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [showLanguageSelector, setShowLanguageSelector] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const [isSetupComplete, setIsSetupComplete] = useState(false);
  const [walletBalance, setWalletBalance] = useState(0);

  const loadWalletBalance = async () => {
    try {
      const app = getApp();
      const auth = getAuth(app);
      const db = getFirestore(app);
      const currentUser = auth.currentUser;
      if (currentUser) {
        const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
        const data = userDoc.data();
        setWalletBalance(data?.walletBalance || 0);
      }
    } catch (error) {
      console.error('Error loading wallet:', error);
    }
  };
  const [formData, setFormData] = useState<SuperUserData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    companyName: '',
    zoneName: '',
    country: '',
    address: '',
  });

  useEffect(() => {
    loadUserData();
    loadWalletBalance();
  }, []);

  const loadUserData = async () => {
    try {
      let app;
      try {
        app = getApp();
      } catch {
        const { initializeFirebase } = await import('../services/firebaseAuth');
        await initializeFirebase();
        app = getApp();
      }

      const auth = getAuth(app);
      const user = auth.currentUser;

      if (!user) {
        navigate('/auth');
        return;
      }

      const db = getFirestore(app);
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      const userData = userDoc.data();

      if (userData) {
        setFormData({
          firstName: userData.firstName || '',
          lastName: userData.lastName || '',
          email: userData.email || user.email || '',
          phone: userData.phone || userData.phoneNumber || '',
          companyName: userData.companyName || 'Ibiza At Your Service',
          zoneName: userData.zoneName || userData.zone || '',
          country: userData.country || 'Spagna',
          address: userData.address || '',
        });
        setIsActive(userData.isActive === true);
        setIsSetupComplete(userData.isSetupComplete === true);
      }

      setLoading(false);
    } catch (error) {
      console.error('Error loading user data:', error);
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);

    try {
      const app = getApp();
      const auth = getAuth(app);
      const user = auth.currentUser;

      if (!user) return;

      const db = getFirestore(app);
      await updateDoc(doc(db, 'users', user.uid), {
        firstName: formData.firstName,
        lastName: formData.lastName,
        phone: formData.phone,
        companyName: formData.companyName,
        zoneName: formData.zoneName,
        zone: formData.zoneName, // Per compatibilità
        country: formData.country,
        address: formData.address,
        updatedAt: new Date().toISOString(),
      });

      setSaving(false);
      setShowSuccessDialog(true);
    } catch (error) {
      console.error('Error saving:', error);
      alert('Errore durante il salvataggio');
      setSaving(false);
    }
  };

  const handleActivateAccount = async () => {
    try {
      const app = getApp();
      const auth = getAuth(app);
      const user = auth.currentUser;

      if (!user) return;

      const db = getFirestore(app);
      await updateDoc(doc(db, 'users', user.uid), {
        isActive: true,
        isSetupComplete: true,
        activatedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });

      setIsActive(true);
      setIsSetupComplete(true);
      setShowSuccessDialog(true);
    } catch (error) {
      console.error('Error activating account:', error);
      alert('Errore durante l\'attivazione');
    }
  };
  
  const handleGoToDashboard = () => {
    setShowSuccessDialog(false);
    navigate('/superuser');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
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
                onClick={() => navigate('/superuser')}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </button>
              <img src="/icon.png" alt="Ibiza" className="w-10 h-10" />
              <div>
                <h1 className="text-2xl font-bold text-purple-600">Ibiza SuperUser</h1>
                <p className="text-xs text-gray-500">{t.nav.configurePlatform}</p>
              </div>
            </div>
            <UserHeader />
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Profile Section */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <User className="w-5 h-5 text-purple-600" />
            {t.settings.superuserProfile}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{t.settings.firstName}</label>
              <input
                type="text"
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder={t.settings.yourFirstName}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{t.settings.lastName}</label>
              <input
                type="text"
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder={t.settings.yourLastName}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Mail className="w-4 h-4 inline mr-1" />
                Email
              </label>
              <input
                type="email"
                value={formData.email}
                disabled
                className="w-full px-4 py-3 border border-gray-200 rounded-lg bg-gray-50 text-gray-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Phone className="w-4 h-4 inline mr-1" />
                {t.settings.phone}
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="+34 600 000 000"
              />
            </div>
          </div>
        </div>

        {/* Company Section */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <Building className="w-5 h-5 text-purple-600" />
            {t.settings.platformData}
          </h2>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{t.settings.platformName}</label>
              <input
                type="text"
                value={formData.companyName}
                onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="Ibiza At Your Service"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{t.settings.headquartersAddress}</label>
              <input
                type="text"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="Via Example 123, Ibiza"
              />
            </div>
          </div>
        </div>

        {/* Coverage Section */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <Globe className="w-5 h-5 text-purple-600" />
            {t.settings.coverageArea}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <MapPin className="w-4 h-4 inline mr-1" />
                {t.settings.cityIslandRegion}
              </label>
              <input
                type="text"
                value={formData.zoneName}
                onChange={(e) => setFormData({ ...formData, zoneName: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="es. Ibiza, Milano, Barcellona..."
              />
              <p className="text-xs text-gray-500 mt-1">
                {t.settings.coverageMapHint}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Globe className="w-4 h-4 inline mr-1" />
                {t.settings.country}
              </label>
              <select
                value={formData.country}
                onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="Spagna">🇪🇸 Spagna</option>
                <option value="Italia">🇮🇹 Italia</option>
                <option value="Francia">🇫🇷 Francia</option>
                <option value="Germania">🇩🇪 Germania</option>
                <option value="Portogallo">🇵🇹 Portogallo</option>
                <option value="Regno Unito">🇬🇧 Regno Unito</option>
                <option value="Grecia">🇬🇷 Grecia</option>
                <option value="Croazia">🇭🇷 Croazia</option>
              </select>
            </div>
          </div>

          <div className="mt-6 p-4 bg-purple-50 rounded-lg">
            <p className="text-sm text-purple-800">
              <strong>💡 Suggerimento:</strong> Per Ibiza, inserisci "Ibiza" come città e "Spagna" come paese. 
              La mappa mostrerà automaticamente l'intera isola con il raggio di copertura appropriato.
            </p>
          </div>
        </div>

        {/* Payment Methods Section */}
        <div className="mb-6">
          <StripeConnectPanel 
            userRole="superuser" 
            walletBalance={walletBalance}
            onBalanceUpdate={loadWalletBalance}
          />
        </div>

        {/* Language Section */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <Globe className="w-5 h-5 text-purple-600" />
            {t.settings.language}
          </h2>
          <LanguageSettingsRow onClick={() => setShowLanguageSelector(true)} />
        </div>

        {/* Account Activation Section */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <Power className="w-5 h-5 text-purple-600" />
            {t.settings.accountStatus}
          </h2>

          <div className="flex items-center justify-between p-4 rounded-lg border-2 border-dashed border-gray-200">
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                isActive && isSetupComplete ? 'bg-green-100' : 'bg-yellow-100'
              }`}>
                {isActive && isSetupComplete ? (
                  <CheckCircle className="w-6 h-6 text-green-600" />
                ) : (
                  <Power className="w-6 h-6 text-yellow-600" />
                )}
              </div>
              <div>
                <p className="font-semibold text-gray-900">
                  {isActive && isSetupComplete ? t.settings.accountActive : t.settings.accountInactive}
                </p>
                <p className="text-sm text-gray-500">
                  {isActive && isSetupComplete 
                    ? t.settings.setupComplete
                    : t.settings.setupIncomplete
                  }
                </p>
              </div>
            </div>
            
            {!(isActive && isSetupComplete) && (
              <button
                onClick={handleActivateAccount}
                className="flex items-center gap-2 bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors"
              >
                <CheckCircle className="w-5 h-5" />
                {t.settings.activateAccount}
              </button>
            )}
          </div>

          {isActive && isSetupComplete && (
            <div className="mt-4 p-4 bg-green-50 rounded-lg">
              <p className="text-sm text-green-800">
                <strong>✅ Tutto configurato!</strong> Puoi gestire la piattaforma dalla dashboard.
              </p>
            </div>
          )}
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 bg-purple-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-purple-700 disabled:opacity-50 transition-colors"
          >
            <Save className="w-5 h-5" />
            {saving ? t.settings.saving : t.settings.saveChanges}
          </button>
        </div>
      </div>

      {/* Success Dialog */}
      {showSuccessDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 max-w-md mx-4 shadow-2xl transform animate-bounce-in">
            <div className="text-center">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-10 h-10 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                {t.success.saved} 🎉
              </h2>
              <p className="text-gray-600 mb-6">
                {t.success.settingsSaved}
                {isActive && isSetupComplete && ` ${t.success.profileUpdated}`}
              </p>
              <button
                onClick={handleGoToDashboard}
                className="w-full bg-purple-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-purple-700 transition-colors flex items-center justify-center gap-2"
              >
                <span>{t.nav.dashboard}</span>
                <span>→</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Language Selector Dialog */}
      <LanguageSelector 
        isOpen={showLanguageSelector} 
        onClose={() => setShowLanguageSelector(false)} 
      />
    </div>
  );
}
