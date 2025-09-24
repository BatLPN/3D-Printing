import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useSession, hasRole, isSuperuser } from '../../lib/auth';
import { LoadingSpinner } from '../LoadingSpinner';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: 'user' | 'superuser';
  requireAuth?: boolean;
}

export default function ProtectedRoute({ 
  children, 
  requiredRole, 
  requireAuth = true 
}: ProtectedRouteProps) {
  const { data: session, isPending } = useSession();
  const location = useLocation();

  // Affichage du loader pendant la vérification de session
  if (isPending) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  const user = session?.user as any; // Type assertion pour éviter les erreurs de rôle

  // Si l'authentification est requise mais l'utilisateur n'est pas connecté
  if (requireAuth && !user) {
    // Rediriger vers la page d'authentification avec l'URL de retour
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  // Si un rôle spécifique est requis
  if (requiredRole && user && !hasRole(user, requiredRole)) {
    // Rediriger vers l'accueil avec un message d'erreur
    return <Navigate to="/" replace />;
  }

  // Si toutes les conditions sont remplies, afficher le composant
  return <>{children}</>;
}

// Composant pour les routes nécessitant juste une authentification
export function AuthenticatedRoute({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute requireAuth={true}>
      {children}
    </ProtectedRoute>
  );
}

// Composant pour rediriger les utilisateurs connectés (page d'auth)
export function GuestRoute({ children }: { children: React.ReactNode }) {
  const { data: session, isPending } = useSession();

  if (isPending) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  // Si l'utilisateur est connecté, rediriger vers l'accueil
  if (session?.user) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
} 

// Composant pour restreindre l'accès aux superusers
export function SuperuserRoute({ children }: { children: React.ReactNode }) {
  const { data: session, isPending } = useSession();
  const location = useLocation();

  if (isPending) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  const user = session?.user as any;
  if (!user) {
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }
  if (!isSuperuser(user)) {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
}