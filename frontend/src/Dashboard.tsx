import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Calendar, FolderOpen, Check } from 'lucide-react'
import { PageLoadingSpinner } from '@/components/LoadingSpinner'
import { PageErrorCard } from '@/components/ErrorCard'
import { useApi } from '@/lib/hooks/useApi'
import { getProjects } from '@/lib/api'
import { formatDateShort } from '@/lib/formatters'
import { useTranslation } from '@/lib/hooks/useTranslation'
import { getProjectStatus } from '@/lib/projectUtils'
import { usePageTitle } from '@/hooks/usePageTitle'
import type { Project } from '@/lib/types'

function Dashboard() {
  const navigate = useNavigate()
  const { data: projects, loading, error, refetch } = useApi<Project[]>(getProjects)
  const { tProject, tPiece, t } = useTranslation()

  // Set page title - pas besoin de titre personnalisé pour Dashboard (utilise le titre par défaut)
  usePageTitle()


  if (loading) {
    return <PageLoadingSpinner text={`${tProject('loading')}...`} />
  }

  if (error) {
    return (
      <PageErrorCard 
        message={error}
        onRetry={refetch}
        onHome={() => navigate('/home')}
      />
    )
  }

  // Limiter aux 4 projets les plus récents
  const recentProjects = projects ? projects.slice(0, 4) : []

  return (
    <>
      {/* Titre et liste des projets récents */}
      {!projects || projects.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <div className="mx-auto h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-4">
              <Calendar className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">{tProject('noPersonalProjects', 'Aucun projet personnel')}</h3>
            <p className="text-muted-foreground mb-4 max-w-sm">
              {tProject('noProjectsDescription', 'Vous n\'avez créé aucun projet encore. Commencez par créer votre premier projet d\'impression 3D.')}
            </p>
            <Button onClick={() => navigate('/create')} className="gap-2">
              <Calendar className="h-4 w-4" />
              {tProject('createFirstProject', 'Créer mon premier projet')}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div>
          {/* Section Overview */}
          <div className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">
              {t('dashboard.overview', 'Aperçu')}
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Total des projets */}
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-gray-100 rounded-full border border-gray-200 flex items-center justify-center">
                      <FolderOpen className="h-8 w-8 text-gray-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-lg font-thin text-gray-600">
                        {t('dashboard.totalProjects', 'Projets créés')}
                      </p>
                      <p className="text-4xl font-bold text-gray-900">
                        {projects.length}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Projets en cours */}
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-gray-100 rounded-full border border-gray-200 flex items-center justify-center">
                      <Calendar className="h-8 w-8 text-gray-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-lg font-thin text-gray-600">
                        {t('dashboard.inProgressProjects', 'Projets en cours')}
                      </p>
                      <p className="text-4xl font-bold text-gray-900">
                        {projects.filter(project => {
                          const status = getProjectStatus(project, {
                            pending: t('status.pending', 'En attente'),
                            inProgress: t('status.inProgress', 'En cours'),
                            completed: t('status.completed', 'Terminé')
                          })
                          return status.status === 'inProgress'
                        }).length}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Projets terminés */}
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-gray-100 rounded-full border border-gray-200 flex items-center justify-center">
                      <Check className="h-8 w-8 text-gray-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-lg font-thin text-gray-600">
                        {t('dashboard.completedProjects', 'Projets terminés')}
                      </p>
                      <p className="text-4xl font-bold text-gray-900">
                        {projects.filter(project => {
                          const status = getProjectStatus(project, {
                            pending: t('status.pending', 'En attente'),
                            inProgress: t('status.inProgress', 'En cours'),
                            completed: t('status.completed', 'Terminé')
                          })
                          return status.status === 'completed'
                        }).length}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Titre des projets récents */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-semibold text-gray-900">
                {t('dashboard.recentProjects', 'Projets récents')}
              </h2>
              <p className="text-sm text-gray-500">
                {t('dashboard.recentProjectsSubtitle', 'Vos 4 derniers projets créés')}
              </p>
            </div>
            <Button 
              variant="default" 
              onClick={() => navigate('/projects')}
              className="bg-gray-50 text-gray-900 hover:bg-gray-100 border border-gray-200 cursor-pointer"
            >
              {t('dashboard.viewAllProjects', 'Voir tous les projets')}
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {recentProjects.map((project) => {
            const projectStatus = getProjectStatus(project, {
              pending: t('status.pending', 'En attente'),
              inProgress: t('status.inProgress', 'En cours'),
              completed: t('status.completed', 'Terminé')
            })
            
            return (
              <Card 
                key={project.id_project} 
                className="group hover:shadow-lg transition-all duration-200 cursor-pointer border hover:border-primary/20"
                onClick={() => navigate(`/project/${project.unique_id}`)}
              >
                <div className="flex">
                  {/* Image carrée à gauche */}
                  <div className="w-24 h-24 ml-6 bg-gray-200 flex items-center justify-center rounded-md">
                    <FolderOpen className="h-8 w-8 text-gray-400" />
                  </div>
                  
                  {/* Contenu à droite */}
                  <div className="flex-1 flex flex-col">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-xl line-clamp-2 group-hover:text-primary transition-colors mb-2">
                            {project.project_name}
                          </CardTitle>
                          <CardDescription className="flex items-center gap-1 text-sm">
                            <Calendar className="h-4 w-4 flex-shrink-0" />
                            <span>{tProject('created')} {formatDateShort(project.created_at)}</span>
                          </CardDescription>
                        </div>
                        <div className="flex flex-row gap-2 items-end">
                          <Badge variant={projectStatus.variant} className={`text-xs flex items-center justify-center ${projectStatus.className}`}>
                            {projectStatus.label}
                          </Badge>
                          <Badge variant="secondary" className="text-xs flex items-center justify-center bg-gray-100 text-gray-600 border-gray-200">
                            {project.unique_id}
                          </Badge>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>ID: {project.unique_id}</span>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-8 px-3 text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={(e) => {
                            e.stopPropagation()
                            navigate(`/project/${project.unique_id}`)
                          }}
                        >
                          {tPiece('viewDetails')}
                        </Button>
                      </div>
                    </CardContent>
                  </div>
                </div>
              </Card>
            )
            })}
          </div>
        </div>
      )}
    </>
  )
}

export default Dashboard;