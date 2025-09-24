import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Calendar, FolderOpen, Plus } from 'lucide-react'
import { PageLoadingSpinner } from '@/components/LoadingSpinner'
import { PageErrorCard } from '@/components/ErrorCard'
import { useApi } from '@/lib/hooks/useApi'
import { getProjects } from '@/lib/api'
import { formatDateShort } from '@/lib/formatters'
import { useTranslation } from '@/lib/hooks/useTranslation'
import { getProjectStatus } from '@/lib/projectUtils'
import { usePageTitle } from '@/hooks/usePageTitle'
import type { Project } from '@/lib/types'

function Projects() {
  const navigate = useNavigate()
  const { data: projects, loading, error, refetch } = useApi<Project[]>(getProjects)
  const { tProject, tPiece, t } = useTranslation()

  // Set page title
  usePageTitle(
    tProject('projects'),
    tProject('subtitle')
  )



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

  return (
    <div className="flex flex-col h-full">
        {/* Bouton "Créer un projet" en sticky */}
        <Button
          onClick={() => navigate('/create')}
          className="fixed bottom-6 right-10 z-50 h-14 px-6 gap-2 shadow-lg bg-primary hover:bg-primary/90 text-white font-semibold rounded-full"
          size="lg"
        >
          <Plus className="h-5 w-5" />
          {tProject('create', 'Créer un projet')}
        </Button>

        {/* Liste des projets */}
        {!projects || projects.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <div className="mx-auto h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-4">
                <FolderOpen className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold mb-2">{tProject('noPersonalProjects')}</h3>
              <p className="text-muted-foreground mb-4 max-w-sm">
                {tProject('noProjectsDescription', 'Vous n\'avez créé aucun projet encore. Commencez par créer votre premier projet d\'impression 3D.')}
              </p>
              <Button onClick={() => navigate('/create')} className="gap-2">
                <Plus className="h-4 w-4" />
                {tProject('createFirstProject')}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {projects.map((project) => {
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
                            <Badge variant={projectStatus.variant} className={`text-xs flex items-center justify-center  ${projectStatus.className}`}>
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
        )}
    </div>
  )
}

export default Projects