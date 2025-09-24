// Composant d'erreur réutilisable
import { AlertCircle, XCircle, Home, ArrowLeft } from 'lucide-react'
import { Button } from './ui/button'
import { Card, CardContent } from './ui/card'
import { useTranslation } from '@/lib/hooks/useTranslation'

interface ErrorCardProps {
  title?: string
  message: string
  onRetry?: () => void
  onHome?: () => void
  onBack?: () => void
  variant?: 'default' | 'destructive'
}

export function ErrorCard({ 
  title,
  message, 
  onRetry,
  onHome,
  onBack,
  variant = 'default'
}: ErrorCardProps) {
  const { tError, tApp } = useTranslation()
  const defaultTitle = title || tError('loading')
  const Icon = variant === 'destructive' ? XCircle : AlertCircle
  const borderClass = variant === 'destructive' ? 'border-destructive/50' : 'border-orange-200'
  const bgClass = variant === 'destructive' ? 'bg-red-50' : 'bg-orange-50'
  const iconClass = variant === 'destructive' ? 'text-destructive' : 'text-orange-600'
  const textClass = variant === 'destructive' ? 'text-destructive' : 'text-orange-800'

  return (
    <Card className={borderClass}>
      <CardContent className={`flex flex-col items-center justify-center py-12 text-center ${bgClass}`}>
        <Icon className={`h-12 w-12 ${iconClass} mx-auto mb-4`} />
        <h3 className={`text-lg font-semibold mb-2 ${textClass}`}>{defaultTitle}</h3>
        <p className="text-muted-foreground mb-4 max-w-sm">{message}</p>
        
        <div className="flex gap-3 flex-wrap justify-center">
          {onRetry && (
            <Button variant="outline" onClick={onRetry}>
              {tError('retry')}
            </Button>
          )}
          {onHome && (
            <Button variant="outline" onClick={onHome}>
              <Home className="h-4 w-4 mr-2" />
              {tApp('home')}
            </Button>
          )}
          {onBack && (
            <Button variant="outline" onClick={onBack}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              {tApp('back')}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

export function PageErrorCard(props: ErrorCardProps) {
  return (
    <div className="flex-1 w-full bg-background">
      <div className="w-full max-w-6xl mx-auto px-6 py-8">
        <ErrorCard {...props} />
      </div>
    </div>
  )
} 