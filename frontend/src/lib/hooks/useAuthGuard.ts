import { useSession, hasRole, isSuperuser } from '../auth';
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';

interface UseAuthGuardOptions {
  requiredRole?: 'user' | 'superuser';
  redirectTo?: string;
  onUnauthorized?: () => void;
}

export function useAuthGuard(options: UseAuthGuardOptions = {}) {
  const { data: session, isPending } = useSession();
  const navigate = useNavigate();
  const { requiredRole, redirectTo = '/auth', onUnauthorized } = options;

  const user = session?.user as any; // Type assertion pour éviter les erreurs de rôle
  const isAuthenticated = !!user;
  const isAuthorized = !requiredRole || (user && hasRole(user, requiredRole));

  useEffect(() => {
    if (!isPending) {
      if (!isAuthenticated) {
        navigate(redirectTo);
      } else if (!isAuthorized) {
        if (onUnauthorized) {
          onUnauthorized();
        } else {
          navigate('/'); // Redirection par défaut vers l'accueil
        }
      }
    }
  }, [isPending, isAuthenticated, isAuthorized, navigate, redirectTo, onUnauthorized]);

  return {
    user,
    isLoading: isPending,
    isAuthenticated,
    isAuthorized,
    isSuperuser: user ? isSuperuser(user) : false,
  };
}

// Hook spécialisé pour vérifier si l'utilisateur peut modifier une ressource
export function useResourcePermissions(resourceCreatorId?: string) {
  const { data: session } = useSession();
  const user = session?.user as any;
  const isSuper = user ? isSuperuser(user) : false;
  
  const isOwner = user && resourceCreatorId === user.id;
  
  return {
    canView: true, // Tout le monde peut voir (selon la visibilité)
    canEdit: isSuper || isOwner,
    canDelete: isSuper || isOwner,
    canManage: isSuper, // Seuls les superviseurs peuvent gérer
    isOwner,
    isSuperuser: isSuper,
  };
}

// Hook pour les actions nécessitant une confirmation
export function useSecureAction() {
  const { data: session } = useSession();
  const user = session?.user;

  const executeSecureAction = async (
    action: () => Promise<void> | void,
    confirmMessage?: string
  ) => {
    if (!user) {
      throw new Error('Authentification requise');
    }

    if (confirmMessage && !window.confirm(confirmMessage)) {
      return false;
    }

    try {
      await action();
      return true;
    } catch (error) {
      console.error('Erreur lors de l\'action sécurisée:', error);
      throw error;
    }
  };

  return { executeSecureAction, user };
} 