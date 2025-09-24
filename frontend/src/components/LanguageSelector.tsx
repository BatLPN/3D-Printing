import React from 'react'
import { useTranslation } from '@/lib/hooks/useTranslation'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from '@/components/ui/select'

interface LanguageSelectorProps {
  className?: string
}

export const LanguageSelector = React.memo(function LanguageSelector({ className = '' }: LanguageSelectorProps) {
  const { changeLanguage, currentLanguage, supportedLanguages } = useTranslation()

  const getCurrentLanguage = () => {
    return supportedLanguages.find(lang => lang.code === currentLanguage) || supportedLanguages[0]
  }

  const handleLanguageChange = (languageCode: string) => {
    changeLanguage(languageCode)
  }

  return (
      <Select value={currentLanguage} onValueChange={handleLanguageChange}>
        <SelectTrigger className={`border-gray-300 bg-white/90 backdrop-blur-sm hover:bg-white transition-all duration-200 [&>svg]:hidden ${className}`}>
        <span className="text-lg">{getCurrentLanguage().flag}</span>
      </SelectTrigger>
      <SelectContent align="end">
        {supportedLanguages.map((language) => (
          <SelectItem key={language.code} value={language.code}>
            <div className="flex items-center gap-2">
              <span>{language.flag}</span>
              <span>{language.name}</span>
            </div>
          </SelectItem>
        ))}
      </SelectContent>
      </Select>
  )
})

export default LanguageSelector 