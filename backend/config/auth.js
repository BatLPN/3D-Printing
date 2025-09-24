import { betterAuth } from "better-auth";
import { organization } from "better-auth/plugins";
import Database from "bun:sqlite";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, "../data/database.db");

export const auth = betterAuth({
  database: new Database(dbPath),
  baseURL: "http://localhost:3001", // URL de base explicite
  trustedOrigins: ["http://localhost:5173", "http://localhost:3000"],
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false, // Pour simplicité en développement
  },
  plugins: [
    organization({
      allowUserToCreateOrganization: false, // Seuls les superusers peuvent créer des orgs
      organizationLimit: 1, // Une seule organisation (le lab)
    }),
  ],
  user: {
    additionalFields: {
      role: {
        type: "string",
        defaultValue: "user",
        required: false,
      },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 jours
    updateAge: 60 * 60 * 24, // Renouveler chaque jour
  },
  advanced: {
    database: {
      generateId: (size) => {
        // Générer des IDs personnalisés si nécessaire
        return crypto.randomUUID();
      },
    },
  },
});

// Constantes pour les rôles
export const USER_ROLES = {
  USER: "user",
  SUPERUSER: "superuser"
};

// Helper pour vérifier les rôles
export const hasRole = (user, requiredRole) => {
  const roles = {
    user: 0,
    superuser: 1,
  };
  
  return roles[user.role] >= roles[requiredRole];
};

// Helper pour vérifier si un utilisateur est superuser
export const isSuperuser = (user) => {
  return user?.role === "superuser";
}; 