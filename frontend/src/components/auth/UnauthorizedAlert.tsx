import React from 'react';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, Lock, Crown } from 'lucide-react';
import { Button } from '../ui/button';
import { useNavigate } from 'react-router-dom';

interface UnauthorizedAlertProps {
  requiredRole?: 'user' | 'superuser';
  message?: string;
  showBackButton?: boolean;
}

export default function UnauthorizedAlert({ 
  requiredRole, 
  message, 
  showBackButton = true 
}: UnauthorizedAlertProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const getIcon = () => {
    if (requiredRole === 'superuser') {
      return <Crown className="w-16 h-16 text-purple-500" />;
    }
    return <Lock className="w-16 h-16 text-orange-500" />;
  };

  const getTitle = () => {
    if (requiredRole === 'superuser') {
      return t('auth.unauthorized.superuser.title', 'Accès superviseur requis');
    }
    return t('auth.unauthorized.title', 'Accès non autorisé');
  };

  const getDefaultMessage = () => {
    if (requiredRole === 'superuser') {
      return t(
        'auth.unauthorized.superuser.message', 
        'Cette section est réservée aux superviseurs. Contactez votre administrateur si vous pensez avoir besoin de ces permissions.'
      );
    }
    return t(
      'auth.unauthorized.message', 
      'Vous n\'avez pas les permissions nécessaires pour accéder à cette page.'
    );
  };

  return (
    <div className="min-h-[60vh] flex items-center justify-center p-6">
      <div className="max-w-md w-full text-center">
        <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-8">
          <div className="flex justify-center mb-6">
            {getIcon()}
          </div>
          
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            {getTitle()}
          </h2>
          
          <p className="text-gray-600 mb-6 leading-relaxed">
            {message || getDefaultMessage()}
          </p>
          
          <div className="flex flex-col space-y-3">
            {showBackButton && (
              <Button 
                onClick={() => navigate(-1)}
                variant="outline"
                className="w-full"
              >
                {t('common.goBack', 'Retour')}
              </Button>
            )}
            
            <Button 
              onClick={() => navigate('/')}
              className="w-full"
            >
              {t('common.goHome', 'Retour à l\'accueil')}
            </Button>
          </div>
        </div>
        
        <p className="text-sm text-gray-500 mt-6">
          {t('auth.unauthorized.help', 'Besoin d\'aide ? Contactez votre superviseur.')}
        </p>
      </div>
    </div>
  );
}

 