import { auth } from '../config/auth.js';
import Database from 'bun:sqlite';
import path from 'path';
import { fileURLToPath } from 'url';
import readline from 'readline';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, '../data/database.db');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const question = (query) => {
  return new Promise((resolve) => {
    rl.question(query, resolve);
  });
};

async function createFirstSuperuser() {
  try {
    console.log('🚀 Initialisation du premier compte superuser...\n');

    const email = await question('Email du superuser: ');
    const name = await question('Nom du superuser: ');
    const password = await question('Mot de passe: ');

    if (!email || !name || !password) {
      console.error('❌ Tous les champs sont requis');
      process.exit(1);
    }

    // Créer l'utilisateur via Better Auth
    console.log('\n📝 Création du compte...');
    
    const result = await auth.api.signUpEmail({
      body: {
        email,
        password,
        name,
      },
    });

    if (!result.user) {
      console.error('❌ Erreur lors de la création du compte');
      console.error(result.error);
      process.exit(1);
    }

    // Promouvoir en superuser
    console.log('👑 Attribution du rôle superuser...');
    const db = new Database(dbPath);
    
    const stmt = db.prepare(`
      UPDATE user 
      SET role = 'superuser' 
      WHERE id = ?
    `);
    
    const updateResult = stmt.run(result.user.id);
    
    if (updateResult.changes === 0) {
      console.error('❌ Erreur lors de la mise à jour du rôle');
      process.exit(1);
    }

    db.close();

    console.log('\n✅ Premier superuser créé avec succès !');
    console.log(`📧 Email: ${email}`);
    console.log(`👤 Nom: ${name}`);
    console.log(`🔑 ID: ${result.user.id}`);
    console.log('\n🎯 Vous pouvez maintenant vous connecter avec ces identifiants.');

  } catch (error) {
    console.error('❌ Erreur:', error.message);
    process.exit(1);
  } finally {
    rl.close();
  }
}

// Vérifier s'il y a déjà des superusers
async function checkExistingSuperusers() {
  try {
    const db = new Database(dbPath);
    const stmt = db.prepare(`
      SELECT COUNT(*) as count 
      FROM user 
      WHERE role = 'superuser'
    `);
    
    const result = stmt.get();
    db.close();
    
    return result.count > 0;
  } catch (error) {
    // Si la table n'existe pas encore, c'est normal
    return false;
  }
}

async function main() {
  console.log('🔐 Script d\'initialisation Better Auth\n');
  
  const hasSuperusers = await checkExistingSuperusers();
  
  if (hasSuperusers) {
    console.log('ℹ️  Il existe déjà des comptes superuser.');
    const confirm = await question('Voulez-vous créer un autre superuser ? (y/N): ');
    
    if (confirm.toLowerCase() !== 'y' && confirm.toLowerCase() !== 'yes') {
      console.log('👋 Opération annulée.');
      rl.close();
      return;
    }
  }
  
  await createFirstSuperuser();
}

main().catch(console.error); 