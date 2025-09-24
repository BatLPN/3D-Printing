import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Printer, Settings, Plus } from 'lucide-react'
import { PageLoadingSpinner } from '@/components/LoadingSpinner'
import { PageErrorCard } from '@/components/ErrorCard'
import { useApi } from '@/lib/hooks/useApi'
import { getMachinesWithDetails } from '@/lib/api'
import { useTranslation } from '@/lib/hooks/useTranslation'
import { usePageTitle } from '@/hooks/usePageTitle'
import type { MachineDetails } from '@/lib/types'

function Printers() {
  const navigate = useNavigate()
  const { data: machines, loading, error, refetch } = useApi<MachineDetails[]>(getMachinesWithDetails)
  const { tMachine, t } = useTranslation()

  // Set page title
  usePageTitle(
    tMachine('machines', 'Imprimantes'),
    t('machine.subtitle', 'Gérez vos imprimantes 3D et leurs processus')
  )

  if (loading) {
    return <PageLoadingSpinner text={`${tMachine('loading', 'Chargement des imprimantes')}...`} />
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
        {/* Header avec bouton ajouter */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold text-gray-900">
            {tMachine('machines', 'Imprimantes')}
          </h2>
          <Button onClick={() => navigate('/addPrinting')} className="gap-2">
            <Plus className="h-4 w-4" />
            {tMachine('addTitle', 'Créer une imprimante')}
          </Button>
        </div>

        {/* Liste des imprimantes */}
        {!machines || machines.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <div className="mx-auto h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-4">
                <Printer className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold mb-2">{tMachine('noMachineMessage', 'Aucune imprimante trouvée')}</h3>
              <p className="text-muted-foreground mb-4 max-w-sm">
                {t('machine.noMachinesDescription', 'Aucune imprimante n\'a été configurée. Commencez par ajouter votre première imprimante.')}
              </p>
              <Button onClick={() => navigate('/addPrinting')} className="gap-2">
                <Plus className="h-4 w-4" />
                {tMachine('addTitle', 'Créer une imprimante')}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {machines.map((machine) => (
              <Card 
                key={machine.id_printing_machine} 
                className="group hover:shadow-lg transition-all duration-200 cursor-pointer border hover:border-primary/20"
                onClick={() => navigate(`/machine/${machine.id_printing_machine}`)}
              >
                <div className="flex">
                  {/* Image carrée à gauche */}
                  <div className="w-24 h-24 ml-6 bg-gray-200 flex items-center justify-center rounded-md">
                    <Printer className="h-8 w-8 text-gray-400" />
                  </div>
                  
                  {/* Contenu à droite */}
                  <div className="flex-1 flex flex-col">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-xl line-clamp-2 group-hover:text-primary transition-colors mb-2">
                            {machine.machine_name}
                          </CardTitle>
                          <CardDescription className="flex items-center gap-1 text-sm">
                            <Settings className="h-4 w-4 flex-shrink-0" />
                            <span>{t('machine.process', 'Processus')}: {machine.process_name}</span>
                          </CardDescription>
                        </div>
                        <div className="flex flex-row gap-2 items-end">
                          <Badge variant="secondary" className="text-xs flex items-center justify-center bg-gray-100 text-gray-600 border-gray-200">
                            ID: {machine.id_printing_machine}
                          </Badge>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>{t('machine.processId', 'Process ID')}: {machine.id_process}</span>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-8 px-3 text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={(e) => {
                            e.stopPropagation()
                            navigate(`/machine/${machine.id_printing_machine}`)
                          }}
                        >
                          {tMachine('viewDetails', 'Voir détails')}
                        </Button>
                      </div>
                    </CardContent>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
    </div>
  )
}

export default Printers