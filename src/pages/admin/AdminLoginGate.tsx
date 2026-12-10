import React, { useState } from 'react';
import { Lock, LogOut, ShieldAlert } from 'lucide-react';
import { BrandLogo } from '../../components/common/BrandLogo';
import { Button } from '../../components/common/Button';
import {
  AdminSessionState,
  signInAdminWithGoogle,
  signOutAdmin,
} from '../../services/authService';

interface AdminLoginGateProps {
  session: AdminSessionState;
  children: React.ReactNode;
}

export const AdminLoginGate: React.FC<AdminLoginGateProps> = ({
  session,
  children,
}) => {
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const handleSignIn = async () => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInAdminWithGoogle();
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : 'Unable to complete administrator sign-in.'
      );
    } finally {
      setSigningIn(false);
    }
  };

  if (!session.authReady) {
    return (
      <div className="min-h-screen bg-[#17130F] text-[#F3EBDD] flex items-center justify-center p-6">
        <div className="text-center space-y-3">
          <BrandLogo />
          <p className="text-xs uppercase tracking-[0.2em] text-[#C4A46A]">
            Verifying administrator session...
          </p>
        </div>
      </div>
    );
  }

  if (!session.user) {
    return (
      <div className="min-h-screen bg-[#17130F] text-[#F3EBDD] flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-[#1D1712] border border-[#C4A46A]/30 p-8 sm:p-10 text-center">
          <div className="flex justify-center">
            <BrandLogo />
          </div>
          <div className="mt-6 mx-auto w-11 h-11 border border-[#C4A46A]/40 flex items-center justify-center text-[#C4A46A]">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="mt-5 font-display text-3xl text-[#F3EBDD]">
            Administrator Portal
          </h1>
          <p className="mt-2.5 text-sm text-[#F3EBDD]/75 leading-relaxed">
            Sign in with an authorized Maison de Curry administrator Google account. Public registration is disabled.
          </p>

          {authError && (
            <div
              role="alert"
              className="mt-5 p-3 bg-[#3B1D1D] border border-[#E5989B]/40 text-xs text-[#F3EBDD]"
            >
              {authError}
            </div>
          )}

          <div className="mt-7 space-y-3">
            <Button
              onClick={handleSignIn}
              variant="primary"
              className="w-full"
              disabled={signingIn}
            >
              {signingIn ? 'Signing in...' : 'Sign In with Google'}
            </Button>
            <Button to="/" variant="ghost" className="w-full">
              Return to Public Website
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (!session.isAuthorizedAdmin) {
    return (
      <div className="min-h-screen bg-[#17130F] text-[#F3EBDD] flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-[#1D1712] border border-[#E5989B]/35 p-8 sm:p-10 text-center">
          <div className="mx-auto w-11 h-11 border border-[#E5989B]/50 flex items-center justify-center text-[#E5989B]">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <h1 className="mt-5 font-display text-3xl text-[#F3EBDD]">
            Unauthorized Access
          </h1>
          <p className="mt-3 text-sm text-[#F3EBDD]/78 leading-relaxed">
            Signed in as <span className="text-[#C4A46A]">{session.user.email}</span>, which is not listed as an active administrator in Firestore.
          </p>
          <p className="mt-2 text-xs text-[#F3EBDD]/55">
            Contact the Maison de Curry owner to authorize your administrator UID ({session.user.uid}).
          </p>
          <div className="mt-7 flex flex-col gap-3">
            <Button onClick={signOutAdmin} variant="primary" className="w-full">
              <LogOut className="w-4 h-4" />
              Sign Out
            </Button>
            <Button to="/" variant="outline" className="w-full">
              Return to Public Website
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
