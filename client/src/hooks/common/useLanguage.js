import { create } from 'zustand';

const translations = {
  en: {
    'nav.home': 'Home',
    'nav.about': 'About Us',
    'nav.departments': 'Departments',
    'nav.services': 'Services',
    'nav.careers': 'Careers',
    'nav.news': 'News & Media',
    'nav.documents': 'Documents',
    'nav.contact': 'Contact',
    'nav.login': 'Login',
    'nav.register': 'Register',
    'common.search': 'Search',
    'common.filter': 'Filter',
    'common.submit': 'Submit',
    'common.cancel': 'Cancel',
    'common.loading': 'Loading...',
    'common.viewAll': 'View All',
    'common.readMore': 'Read More',
    'common.apply': 'Apply Now',
    'common.back': 'Back',
    'footer.rights': 'All rights reserved.',
  },
  fr: {
    'nav.home': 'Accueil',
    'nav.about': 'À propos',
    'nav.departments': 'Départements',
    'nav.services': 'Services',
    'nav.careers': 'Carrières',
    'nav.news': 'Actualités',
    'nav.documents': 'Documents',
    'nav.contact': 'Contact',
    'nav.login': 'Connexion',
    'nav.register': "S'inscrire",
    'common.search': 'Rechercher',
    'common.filter': 'Filtrer',
    'common.submit': 'Soumettre',
    'common.cancel': 'Annuler',
    'common.loading': 'Chargement...',
    'common.viewAll': 'Voir tout',
    'common.readMore': 'Lire la suite',
    'common.apply': 'Postuler',
    'common.back': 'Retour',
    'footer.rights': 'Tous droits réservés.',
  },
};

const useLanguageStore = create((set, get) => ({
  language: 'en',
  setLanguage: (language) => set({ language }),
  t: (key) => {
    const { language } = get();
    return translations[language]?.[key] || translations.en[key] || key;
  },
}));

export function useLanguage() {
  const { language, setLanguage, t } = useLanguageStore();
  return { language, setLanguage, t };
}

export { useLanguageStore };
