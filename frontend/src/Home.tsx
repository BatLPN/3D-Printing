import { useNavigate } from 'react-router-dom'
import { Button } from './components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from './components/ui/card'
import { Badge } from './components/ui/badge'
import { ChevronRight, ArrowRight, Calendar, Users, Shield, Search, Layers, QrCode } from 'lucide-react'
import { useTranslation } from './lib/hooks/useTranslation'
import { LanguageSelector } from './components/LanguageSelector'
import { formatDateShort } from './lib/formatters'

function LandingHeader() {
  const navigate = useNavigate()
  const { t } = useTranslation()

  return (
    <>
      {/* Sélecteur de langue absolu en haut à droite */}
      <div className="absolute top-6 right-6 z-50">
        <LanguageSelector className='!h-full' />
      </div>

      <header className="sticky top-0 z-40 py-4">
        <div className="max-w-4xl mx-auto px-6">
          <div className="bg-white/90 backdrop-blur-md border border-gray-200 rounded-4xl shadow-sm px-6 py-3">
            <div className="flex items-center justify-between">
              {/* Logo/Nom du projet et Navigation */}
              <div className="flex items-center space-x-8">
                <h2 className="text-4xl font-bold text-primary">
                PrintID
                </h2>
                
                {/* Navigation */}
                <nav className="hidden md:flex items-center space-x-6">
                  <a href="#projets" className="text-sm font-medium text-gray-600 hover:text-primary transition-colors">
                    {t('nav.projects', 'Projets')}
                  </a>
                  <a href="#fonctionnalites" className="text-sm font-medium text-gray-600 hover:text-primary transition-colors">
                    {t('nav.features', 'Fonctionnalités')}
                  </a>
                  <a href="#about" className="text-sm font-medium text-gray-600 hover:text-primary transition-colors">
                    {t('nav.about', 'À propos')}
                  </a>
                </nav>
              </div>

              {/* Actions à droite */}
              <div className="flex items-center">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => navigate('/auth')}
                  className="text-sm font-medium cursor-pointer bg-gray-200 rounded-xl"
                >
                  {t('auth.signIn', 'Se connecter')}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </header>
    </>
  )
}

function HeroSection() {
  const navigate = useNavigate()
  const { t } = useTranslation()

  return (
    <section className="w-full py-24 lg:py-40">
      <div className="w-full max-w-7xl mx-auto px-6 text-center">
        <div className="max-w-5xl mx-auto space-y-12">
          {/* Phrase principale */}
          <h1 className="text-7xl font-black text-gray-900 leading-[1.1] tracking-tight">
            {t('home.main1')}
            <span className="text-primary">{t('home.main2')}</span>
          </h1>

          {/* Phrase d'accroche */}
          <p className="text-2xl text-gray-600 font-light leading-relaxed max-w-4xl mx-auto">
            {t('landing.subtitle', 'Gérez vos projets, collaborez avec votre équipe et tracez vos impressions 3D au laboratoire AddLab de DHBW Mannheim.')}
          </p>

          {/* Call to Action */}
          <div className="flex flex-col sm:flex-row gap-6 justify-center items-center pt-12">
            <Button
              size="lg"
              className='rounded-2xl text-lg font-bold py-7 cursor-pointer'
              onClick={() => navigate('/auth')}
            >
              {t('landing.cta.primary', 'Découvrir la plateforme')}
            </Button>
            <Button
              variant="secondary"
              size="lg"
              className='rounded-2xl text-lg font-bold py-7 cursor-pointer'
              onClick={() => document.getElementById('projets')?.scrollIntoView({ behavior: 'smooth' })}
            >
              {t('landing.cta.secondary', 'Voir les projets')}
              <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
              </div>
    </section>
  )
}

function PublicProjectsSection() {
  const navigate = useNavigate()
  const { t } = useTranslation()

  // Projets factices pour le carrousel
  const projects = [
    { id_project: 1, project_name: 'Prototype Robot Autonome', unique_id: 'PR-001', created_at: '2024-01-15' },
    { id_project: 2, project_name: 'Pièce Automobile Sport', unique_id: 'PR-002', created_at: '2024-01-20' },
    { id_project: 3, project_name: 'Support Téléphone Design', unique_id: 'PR-003', created_at: '2024-01-25' },
    { id_project: 4, project_name: 'Boîtier Électronique IoT', unique_id: 'PR-004', created_at: '2024-02-01' },
    { id_project: 5, project_name: 'Figurine Personnalisée', unique_id: 'PR-005', created_at: '2024-02-05' },
    { id_project: 6, project_name: 'Outil Médical Innovant', unique_id: 'PR-006', created_at: '2024-02-10' },
    { id_project: 7, project_name: 'Drone Miniature Pro', unique_id: 'PR-007', created_at: '2024-02-15' },
    { id_project: 8, project_name: 'Vase Décoratif Moderne', unique_id: 'PR-008', created_at: '2024-02-20' },
  ]

  const ProjectCard = ({ project }: { project: any }) => (
    <div className="project-card">
      <Card
        className="group hover:shadow-xl transition-all duration-500 cursor-pointer border hover:border-primary/30 bg-white/90 backdrop-blur-sm w-[300px] flex-shrink-0"
        onClick={() => navigate('/auth')}
      >
        <CardHeader className="pb-4">
          <CardTitle className="text-lg group-hover:text-primary transition-colors line-clamp-2 font-semibold">
            {project.project_name}
          </CardTitle>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Calendar className="h-4 w-4" />
            <span>{formatDateShort(project.created_at)}</span>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="flex items-center justify-between">
            <Badge variant="secondary" className="text-xs font-mono bg-primary/10 text-primary">
              {project.unique_id}
            </Badge>
            <Button
              variant="ghost"
              size="sm"
              className="text-primary opacity-0 group-hover:opacity-100 transition-opacity text-xs"
            >
              {t('common.viewDetails', 'Voir détails')}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )

  return (
    <section id="projets" className="w-full py-20">
      <div className="w-full max-w-6xl mx-auto px-6 mb-12">
        <div className="text-center">
          <h2 className="text-5xl font-bold text-gray-900 mb-4">
            {t('landing.projects.title', 'Projets de la communauté')}
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            {t('landing.projects.subtitle', 'Découvrez les créations réalisées par les étudiants et superviseurs du laboratoire AddLab.')}
          </p>
        </div>
      </div>

      {/* Carrousel horizontal à défilement continu en quinquonce */}
      <div className="relative w-full overflow-hidden">
        {/* Première rangée */}
        <div className="relative overflow-hidden mb-8 w-full">
          <div className="carousel-container">
            <div className="carousel-track">
              {/* Triple la liste pour assurer une continuité parfaite */}
              {[...projects, ...projects, ...projects].map((project, index) => (
                <ProjectCard key={`row1-${index}`} project={project} />
              ))}
            </div>
          </div>
          
          {/* Gradients de masquage étendus pour la première rangée */}
          <div className="absolute top-0 left-0 w-32 h-full bg-gradient-to-r from-gray-50 via-gray-50/80 to-transparent pointer-events-none z-10"></div>
          <div className="absolute top-0 right-0 w-32 h-full bg-gradient-to-l from-gray-50 via-gray-50/80 to-transparent pointer-events-none z-10"></div>
        </div>

        {/* Deuxième rangée décalée en quinquonce */}
        <div className="relative overflow-hidden w-full">
          <div className="carousel-container carousel-container-offset">
            <div className="carousel-track carousel-track-offset">
              {/* Triple la liste pour assurer une continuité parfaite */}
              {[...projects, ...projects, ...projects].map((project, index) => (
                <ProjectCard key={`row2-${index}`} project={project} />
              ))}
            </div>
          </div>
          
          {/* Gradients de masquage étendus pour la deuxième rangée */}
          <div className="absolute top-0 left-0 w-32 h-full bg-gradient-to-r from-gray-50 via-gray-50/80 to-transparent pointer-events-none z-10"></div>
          <div className="absolute top-0 right-0 w-32 h-full bg-gradient-to-l from-gray-50 via-gray-50/80 to-transparent pointer-events-none z-10"></div>
        </div>
      </div>

      {/* Call to action */}
      <div className="text-center mt-16">
        <Button
          variant="default"
          size="lg"
          onClick={() => navigate('/auth')}
          className='rounded-2xl font-bold'
        >
          {t('landing.projects.viewAll', 'Voir tous les projets')}
        </Button>
      </div>
    </section>
  )
}

function FeaturesSection() {
  const { t } = useTranslation()

  const features = [
    {
      icon: <Layers className="h-8 w-8 text-blue-600" />,
      title: t('features.projectManagement', 'Gestion de Projets'),
      description: t('features.projectManagement.desc', 'Créez et organisez vos projets d\'impression 3D avec validation automatique selon la complexité.'),
    },
    {
      icon: <Users className="h-8 w-8 text-green-600" />,
      title: t('features.collaboration', 'Collaboration'),
      description: t('features.collaboration.desc', 'Travaillez en équipe avec superviseurs et étudiants, gérez les permissions et les rôles.'),
    },
    {
      icon: <Shield className="h-8 w-8 text-purple-600" />,
      title: t('features.privacy', 'Confidentialité'),
      description: t('features.privacy.desc', 'Contrôlez la visibilité de vos projets avec 3 niveaux : Privé, Semi-public, Public.'),
    },
    {
      icon: <Search className="h-8 w-8 text-orange-600" />,
      title: t('features.search', 'Recherche Avancée'),
      description: t('features.search.desc', 'Trouvez rapidement vos projets grâce au moteur de recherche intégré.'),
    },
    {
      icon: <QrCode className="h-8 w-8 text-red-600" />,
      title: t('features.traceability', 'Traçabilité'),
      description: t('features.traceability.desc', 'Identifiants uniques et QR codes pour une traçabilité physique complète des pièces.'),
    },
  ]

  return (
    <section id="fonctionnalites" className="w-full py-20">
      <div className="w-full max-w-6xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            {t('landing.features.title', 'Fonctionnalités avancées')}
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            {t('landing.features.subtitle', 'Une plateforme complète pour gérer tous les aspects de vos projets d\'impression 3D.')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <Card key={index} className="group hover:shadow-lg transition-all duration-300 border-0 shadow-sm">
              <CardContent className="p-8 text-center">
                <div className="flex justify-center mb-6">
                  <div className="p-3 rounded-full bg-gray-50 group-hover:bg-primary/10 transition-colors">
                    {feature.icon}
                  </div>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

function AboutSection() {
  const navigate = useNavigate()
  const { t } = useTranslation()

  return (
    <section id="about" className="w-full py-20">
      <div className="w-full max-w-6xl mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
              {t('landing.about.title', 'Révolutionnez votre workflow d\'impression 3D')}
            </h2>
            <p className="text-lg text-gray-600 leading-relaxed">
              {t('landing.about.description', 'Rejoignez la communauté AddLab et découvrez une nouvelle façon de gérer vos projets d\'impression 3D. Simple, efficace et collaboratif.')}
            </p>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-primary rounded-full"></div>
                <span className="text-gray-700">{t('landing.about.feature1', 'Gestion centralisée de tous vos fichiers')}</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-primary rounded-full"></div>
                <span className="text-gray-700">{t('landing.about.feature2', 'Collaboration en temps réel avec votre équipe')}</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-primary rounded-full"></div>
                <span className="text-gray-700">{t('landing.about.feature3', 'Traçabilité complète de la conception à l\'impression')}</span>
              </div>
            </div>
            <div className="pt-4">
              <Button
                size="lg"
                onClick={() => navigate('/auth')}
                className="bg-primary text-white px-8 py-4 text-lg font-semibold"
              >
                {t('landing.about.cta', 'Créer mon compte gratuitement')}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
          </div>
          
          <div className="lg:order-first">
            <div className="relative">
              <div className="bg-white rounded-2xl shadow-xl p-8 border">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                      <Layers className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">{t('home.title1')}</h4>
                      <p className="text-sm text-gray-600">{t('home.subtitle1')}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                      <Users className="h-6 w-6 text-green-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">{t('home.title2')}</h4>
                      <p className="text-sm text-gray-600">{t('home.subtitle2')}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                      <QrCode className="h-6 w-6 text-purple-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">{t('home.title3')}</h4>
                      <p className="text-sm text-gray-600">{t('home.subtitle3')}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Footer() {
  const { t } = useTranslation()

  return (
    <footer className="w-full bg-gray-900 text-white py-12 relative">
      <div className="w-full max-w-6xl mx-auto px-6">
        <div className="grid md:grid-cols-3 gap-8">
          <div className="space-y-4">
            <h3 className="text-xl font-bold">PrintID</h3>
            <p className="text-gray-400">
              {t('footer.description', 'Plateforme de gestion d\'impression 3D pour DHBW Mannheim')}
            </p>
          </div>
          
          <div className="space-y-4">
            <h4 className="font-semibold">{t('footer.links', 'Liens')}</h4>
            <div className="space-y-2">
              <a href="#projets" className="block text-gray-400 hover:text-white transition-colors">
                {t('nav.projects', 'Projets')}
              </a>
              <a href="#fonctionnalites" className="block text-gray-400 hover:text-white transition-colors">
                {t('nav.features', 'Fonctionnalités')}
              </a>
              <a href="#about" className="block text-gray-400 hover:text-white transition-colors">
                {t('nav.about', 'À propos')}
              </a>
            </div>
          </div>
          
          <div className="space-y-4">
            <h4 className="font-semibold">{t('footer.contact', 'Contact')}</h4>
            <p className="text-gray-400">DHBW Mannheim</p>
            <p className="text-gray-400">AddLab Laboratory</p>
          </div>
        </div>
        
        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
          <p>{t('footer.copyright', '© 2024 AddLab - DHBW Mannheim. Tous droits réservés.')}</p>
        </div>
      </div>
    </footer>
  )
}

export default function Home() {
  return (
    <div className="min-w-screen min-h-screen bg-dotted-gray">
      <LandingHeader />
      <HeroSection />
      <PublicProjectsSection />
      <FeaturesSection />
      <AboutSection />
      <Footer />
        </div>
    )
}
