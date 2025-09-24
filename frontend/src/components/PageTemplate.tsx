import React from 'react'
import { Card, CardContent } from './ui/card'
import { Separator } from './ui/separator'
import { LanguageSelector } from './LanguageSelector'
import { GlobalSearch } from './GlobalSearch'
import { useSession } from '../lib/auth'
import { useTranslation } from '../lib/hooks/useTranslation'

interface PageTemplateProps {
  children?: React.ReactNode
  title?: string // Titre custom (sinon "Bonjour {user}")
  subtitle?: string // Caption custom
}

export const PageTemplate = React.memo(function PageTemplate({ children, title, subtitle }: PageTemplateProps) {
  const { data: session } = useSession()
  const { t } = useTranslation()

  return (
    <div className='w-full h-full pr-5 pt-5 min-h-full flex flex-col'>
        <Card className='w-full flex-1 rounded-b-none relative flex flex-col'>
        <CardContent className='flex flex-col flex-1'>

          {/* Header */}
          <div className="flex items-start justify-between mb-6">
            {/* Titre et caption à gauche */}
            <div className="flex flex-col items-start">
              <h1 className="text-3xl font-bold text-gray-900 m-0 p-0">
                {title || `${t('common.hello', 'Bonjour')} ${session?.user?.name || session?.user?.email || t('common.user', 'Utilisateur')}`}
              </h1>
              <p className="text-sm text-gray-500 m-0 p-0">
                {subtitle || t('common.welcomeMessage', 'Bienvenue sur votre espace de travail')}
              </p>
            </div>
            
            {/* Barre de recherche et langue à droite */}
            <div className="flex items-center justify-center h-full gap-3">
              <GlobalSearch className="w-64" />
              <div className="h-10">
                <LanguageSelector className='!h-full' />
              </div>
            </div>
          </div>
          
          {/* Separator */}
          <Separator className="mb-6" />
          
          {/* Contenu */}
          <div className="flex-1">
            {children}
          </div>
        </CardContent>
      </Card>
    </div>
  )
})

export default PageTemplate