import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import LoginForm from './components/auth/LoginForm';
import RegisterForm from './components/auth/RegisterForm';
import { useSession } from './lib/auth';

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const navigate = useNavigate();
  const { data: session } = useSession();

  // Si l'utilisateur est déjà connecté, rediriger vers l'accueil
  React.useEffect(() => {
    if (session?.user) {
      navigate('/');
    }
  }, [session, navigate]);

  const handleAuthSuccess = () => {
    // Redirection vers l'accueil après connexion/inscription réussie
    navigate('/');
  };

  return (
    <div className="min-h-screen min-w-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        {isLogin ? (
          <LoginForm
            onSuccess={handleAuthSuccess}
            onSwitchToRegister={() => setIsLogin(false)}
          />
        ) : (
          <RegisterForm
            onSuccess={handleAuthSuccess}
            onSwitchToLogin={() => setIsLogin(true)}
          />
        )}
      </div>
      
    </div>
  );
} 