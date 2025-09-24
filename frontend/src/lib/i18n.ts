import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import LanguageDetector from 'i18next-browser-languagedetector'

// Import des fichiers de traduction
import fr from '../locales/fr.json'
import en from '../locales/en.json'

// Configuration des ressources de traduction
const resources = {
  fr: {
    translation: fr
  },
  en: {
    translation: en
  }
}

i18n
  // Détection automatique de la langue
  .use(LanguageDetector)
  // Initialisation de react-i18next
  .use(initReactI18next)
  // Configuration
  .init({
    resources,
    
    // Langue par défaut si aucune détectée
    fallbackLng: 'en',
    
    // Languages supportées
    supportedLngs: ['fr', 'en'],
    
    // Debug en développement
    debug: process.env.NODE_ENV === 'development',

    // Configuration de la détection
    detection: {
      // Ordre de détection : localStorage -> navigateur -> défaut
      order: ['localStorage', 'navigator', 'htmlTag'],
      
      // Clé pour le localStorage
      lookupLocalStorage: 'i18nextLng',
      
      // Cache la langue sélectionnée
      caches: ['localStorage'],
      
      // Pas de cookie
      excludeCacheFor: ['cimode']
    },

    interpolation: {
      // React fait déjà l'échappement
      escapeValue: false
    },

    // Namespace par défaut
    defaultNS: 'translation',
    
    // Options React
    react: {
      // Mise à jour des composants quand la langue change
      bindI18n: 'languageChanged',
      bindI18nStore: '',
      transEmptyNodeValue: '',
      transSupportBasicHtmlNodes: true,
      transKeepBasicHtmlNodesFor: ['br', 'strong', 'i']
    }
  })

export default i18n 