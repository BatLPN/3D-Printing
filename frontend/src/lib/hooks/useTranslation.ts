import { useTranslation as useI18nTranslation } from 'react-i18next'

/**
 * Hook personnalisé pour les traductions
 * Facilite l'utilisation de i18next avec des fonctions utilitaires
 */
export const useTranslation = () => {
  const { t, i18n } = useI18nTranslation()

  /**
   * Fonction de traduction avec support des clés imbriquées
   * @param key - Clé de traduction (ex: 'project.title')
   * @param options - Options de traduction (interpolation, etc.)
   * @returns string - Toujours une chaîne de caractères
   */
  const translate = (key: string, options?: any): string => {
    const result = t(key, options)
    return typeof result === 'string' ? result : String(result)
  }

  /**
   * Changer la langue de l'application
   * @param lng - Code de la langue ('fr', 'en')
   */
  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng)
  }

  /**
   * Obtenir la langue actuelle
   */
  const currentLanguage = i18n.language

  /**
   * Vérifier si une langue est supportée
   * @param lng - Code de la langue
   */
  const isLanguageSupported = (lng: string) => {
    return ['fr', 'en'].includes(lng)
  }

  /**
   * Obtenir la liste des langues supportées
   */
  const supportedLanguages = [
    { code: 'fr', name: translate('language.french'), flag: '🇫🇷' },
    { code: 'en', name: translate('language.english'), flag: '🇬🇧' }
  ]

  /**
   * Fonctions courtes pour les traductions fréquentes - retournent toujours des strings
   */
  const tApp = (key: string, options?: any): string => translate(`app.${key}`, options)
  const tNav = (key: string, options?: any): string => translate(`navigation.${key}`, options)
  const tProject = (key: string, options?: any): string => translate(`project.${key}`, options)
  const tPiece = (key: string, options?: any): string => translate(`piece.${key}`, options)
  const tStatus = (key: string, options?: any): string => translate(`status.${key}`, options)
  const tPrinting = (key: string, options?: any): string => translate(`printing.${key}`, options)
  const tForm = (key: string, options?: any): string => translate(`form.${key}`, options)
  const tError = (key: string, options?: any): string => translate(`error.${key}`, options)
  const tUpload = (key: string, options?: any): string => translate(`upload.${key}`, options)
  const tMachine = (key: string, options?: any): string => translate(`machine.${key}`, options)

  return {
    t: translate,
    tApp,
    tNav,
    tProject,
    tPiece,
    tStatus,
    tPrinting,
    tForm,
    tError,
    tUpload,
    tMachine,
    changeLanguage,
    currentLanguage,
    isLanguageSupported,
    supportedLanguages,
    i18n
  }
}

export default useTranslation