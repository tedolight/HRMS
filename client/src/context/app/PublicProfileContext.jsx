import { createContext, useContext, useEffect, useState } from 'react';
import { BACKEND_URL } from '@/services/adminSync';

const defaults = {
  companyName: null,
  logoUrl: null,
  officeAddress: '',
  publicEmail: '',
  publicHelpline: '',
};
const PublicProfileContext = createContext(defaults);

export function PublicProfileProvider({ children }) {
  const [profile, setProfile] = useState(defaults);

  useEffect(() => {
    let request;
    const refresh = async () => {
      request?.abort();
      request = new AbortController();
      const { signal } = request;
      try {
        const response = await fetch(`${BACKEND_URL}/portal/profile`, { signal, cache: 'no-store' });
        if (!response.ok) return;
        const { data } = await response.json();
        if (!signal.aborted && data) setProfile({ ...defaults, ...data });
      } catch {
        // Keep the last loaded profile when the API is unavailable.
      }
    };
    refresh();
    window.addEventListener('focus', refresh);
    return () => {
      request?.abort();
      window.removeEventListener('focus', refresh);
    };
  }, []);

  return <PublicProfileContext.Provider value={profile}>{children}</PublicProfileContext.Provider>;
}

export function usePublicProfile() {
  const profile = useContext(PublicProfileContext);
  return {
    ...profile,
    emailHref: profile.publicEmail ? `mailto:${encodeURIComponent(profile.publicEmail).replace('%40', '@')}` : '',
    helplineHref: profile.publicHelpline ? `tel:${profile.publicHelpline.replace(/[^+\d]/g, '')}` : '',
  };
}
