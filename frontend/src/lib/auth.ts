import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  baseURL: "http://localhost:3001", // URL de votre backend
  basePath: "/api/auth", // Chemin vers les routes d'auth
});

export const {
  signIn,
  signUp,
  signOut,
  useSession,
  getSession,
} = authClient;

// Types pour les utilisateurs
export interface User {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'superuser';
  createdAt: string;
  emailVerified: boolean;
}

export interface Session {
  user: User;
  session: {
    id: string;
    expiresAt: string;
    token: string;
    ipAddress?: string;
    userAgent?: string;
  };
}

// Helper pour vérifier les rôles
export const hasRole = (user: unknown, requiredRole: 'user' | 'superuser'): boolean => {
  if (!user || typeof user !== 'object') return false;
  const role = (user as any).role as User['role'] | undefined;
  if (role !== 'user' && role !== 'superuser') return false;
  const roles = { user: 0, superuser: 1 } as const;
  return roles[role] >= roles[requiredRole];
};

// Helper pour vérifier si un utilisateur est superuser
export const isSuperuser = (user: unknown): boolean => {
  return !!user && typeof (user as any).role === 'string' && (user as any).role === 'superuser';
};

// Helper pour obtenir le nom d'affichage du rôle
export const getRoleDisplayName = (role: 'user' | 'superuser', language: 'fr' | 'en' = 'fr'): string => {
  const roleNames = {
    fr: {
      user: 'Utilisateur',
      superuser: 'Superviseur',
    },
    en: {
      user: 'User',
      superuser: 'Supervisor',
    },
  };
  
  return roleNames[language][role] || role;
}; 