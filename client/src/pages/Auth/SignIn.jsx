import { Link } from 'react-router-dom';
import SignInForm from '@/components/auth/SignInForm';
import { useLanguage } from '@/context/app/LanguageContext';
import BrandLogo from '@/components/common/BrandLogo';

export default function SignIn() {
  const { t } = useLanguage();

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8 bg-[#f4faf7]">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 sm:p-10 border border-[#dbebe3] shadow-lg">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-[#092b24] flex items-center justify-center mx-auto mb-4 shadow-md">
            <BrandLogo className="w-8 h-9" />
          </div>
          <h2 className="text-2xl font-extrabold text-[#0a4738]">
            {t('signInTitle')}
          </h2>
          <p className="text-xs text-[#516d63] mt-2">
            {t('signInDesc')}
          </p>
        </div>

        <SignInForm />

        <div className="mt-8 pt-6 border-t border-[#edf5f1] text-center text-xs text-[#516d63]">
          {t('noAccount')}{' '}
          <Link to="/register" className="font-bold text-[#0d6b52] hover:underline">
            {t('createAccount')}
          </Link>
        </div>
      </div>
    </div>
  );
}

