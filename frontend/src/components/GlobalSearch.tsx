import React, { useState, useEffect } from 'react'
import { Search, FileText, Folder, Printer, X } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './ui/dialog'
import { Input } from './ui/input'
import { Button } from './ui/button'
import { useTranslation } from '../lib/hooks/useTranslation'
import { useNavigate } from 'react-router-dom'
import { useApiFunctions } from '../lib/hooks/useApiFunctions'

interface SearchResult {
  id: string
  type: 'project' | 'piece' | 'printer'
  title: string
  subtitle?: string
  url: string
}

interface GlobalSearchProps {
  trigger?: React.ReactNode
  className?: string
}

export const GlobalSearch = React.memo(function GlobalSearch({ trigger, className }: GlobalSearchProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { getAllProjects, getAllPieces, getMachines } = useApiFunctions()

  // Recherche en temps réel
  useEffect(() => {
    if (!query.trim()) {
      setResults([])
      return
    }

    const searchTimeout = setTimeout(async () => {
      setLoading(true)
      try {
        const [projects, pieces, machines] = await Promise.all([
          getAllProjects().catch((err) => { 
            console.error('Error fetching projects:', err)
            return [] 
          }),
          getAllPieces().catch((err) => { 
            console.error('Error fetching pieces:', err)
            return [] 
          }),
          getMachines().catch((err) => { 
            console.error('Error fetching machines:', err)
            return [] 
          })
        ])

        const searchResults: SearchResult[] = []
        const lowerQuery = query.toLowerCase()

        // Recherche dans les projets
        projects.forEach((project: any) => {
          const projectName = project.project_name?.toLowerCase() || ''
          const projectDescription = project.description?.toLowerCase() || ''
          const projectUniqueId = project.unique_id?.toLowerCase() || ''
          const projectIdString = project.id_project?.toString() || ''
          
          if (projectName.includes(lowerQuery) || 
              projectDescription.includes(lowerQuery) ||
              projectUniqueId.includes(lowerQuery) ||
              projectIdString.includes(query) ||
              // Recherche insensible à la casse pour l'unique_id original
              project.unique_id?.toUpperCase().includes(query.toUpperCase())) {
            searchResults.push({
              id: project.id_project || project.id,
              type: 'project',
              title: project.project_name,
              subtitle: project.description || `ID: ${project.unique_id}`,
              url: `/project/${project.unique_id}`
            })
          }
        })

        // Recherche dans les pièces
        pieces.forEach((piece: any) => {
          const pieceName = piece.piece_name?.toLowerCase() || ''
          const pieceDescription = piece.description?.toLowerCase() || ''
          const pieceUniqueId = piece.unique_id?.toLowerCase() || ''
          const pieceIdString = piece.id_piece?.toString() || ''
          
          if (pieceName.includes(lowerQuery) || 
              pieceDescription.includes(lowerQuery) ||
              pieceUniqueId.includes(lowerQuery) ||
              pieceIdString.includes(query) ||
              // Recherche insensible à la casse pour l'unique_id original
              piece.unique_id?.toUpperCase().includes(query.toUpperCase())) {
            searchResults.push({
              id: piece.id_piece || piece.id,
              type: 'piece',
              title: piece.piece_name,
              subtitle: piece.description || `ID: ${piece.unique_id}`,
              url: `/piece/${piece.unique_id}`
            })
          }
        })

        // Recherche dans les imprimantes
        machines.forEach((machine: any) => {
          const machineName = machine.machine_name?.toLowerCase() || ''
          const machineDescription = machine.description?.toLowerCase() || ''
          const machineIdString = machine.id_printing_machine?.toString() || ''
          
          if (machineName.includes(lowerQuery) || 
              machineDescription.includes(lowerQuery) ||
              machineIdString.includes(query)) {
            searchResults.push({
              id: machine.id_printing_machine || machine.id,
              type: 'printer',
              title: machine.machine_name,
              subtitle: machine.description || `ID: ${machine.id_printing_machine}`,
              url: `/printers/${machine.id_printing_machine || machine.id}`
            })
          }
        })

        setResults(searchResults.slice(0, 10)) // Limiter à 10 résultats
      } catch (error) {
        console.error('Search error:', error)
        setResults([])
      } finally {
        setLoading(false)
      }
    }, 300)

    return () => clearTimeout(searchTimeout)
  }, [query, getAllProjects, getAllPieces, getMachines])

  const handleResultClick = (result: SearchResult) => {
    navigate(result.url)
    setOpen(false)
    setQuery('')
    setResults([])
  }

  const getResultIcon = (type: string) => {
    switch (type) {
      case 'project':
        return <Folder className="h-4 w-4 text-blue-500" />
      case 'piece':
        return <FileText className="h-4 w-4 text-green-500" />
      case 'printer':
        return <Printer className="h-4 w-4 text-orange-500" />
      default:
        return <Search className="h-4 w-4 text-gray-500" />
    }
  }

  const getResultTypeLabel = (type: string) => {
    switch (type) {
      case 'project':
        return t('project.title', 'Projet')
      case 'piece':
        return t('piece.title', 'Pièce')
      case 'printer':
        return t('machine.title', 'Imprimante')
      default:
        return ''
    }
  }

  const defaultTrigger = (
    <div className={`relative cursor-pointer ${className || ''}`}>
      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
      <Input 
        placeholder={t('search.placeholder', 'Rechercher par nom, description ou identifiant...')}
        className="pl-10 w-64 h-10 cursor-pointer"
        readOnly
      />
    </div>
  )

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || defaultTrigger}
      </DialogTrigger>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-left">
            {t('search.title', 'Recherche globale')}
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* Barre de recherche dans la modale */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('search.placeholder', 'Tapez pour rechercher des projets, pièces, imprimantes...')}
              className="pl-10 w-full"
              autoFocus
            />
            {query && (
              <Button
                variant="ghost"
                size="sm"
                className="absolute right-2 top-1/2 transform -translate-y-1/2 h-6 w-6 p-0"
                onClick={() => {
                  setQuery('')
                  setResults([])
                }}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>

          {/* Résultats de recherche */}
          <div className="max-h-96 overflow-y-auto">
            {loading && (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-900"></div>
              </div>
            )}

            {!loading && query && results.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                {t('search.noResults', 'Aucun résultat trouvé')}
              </div>
            )}

            {!loading && results.length > 0 && (
              <div className="space-y-2">
                {results.map((result) => (
                  <div
                    key={`${result.type}-${result.id}`}
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 cursor-pointer border border-transparent hover:border-gray-200 transition-colors"
                    onClick={() => handleResultClick(result)}
                  >
                    {getResultIcon(result.type)}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium text-gray-900 truncate">
                          {result.title}
                        </h4>
                        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                          {getResultTypeLabel(result.type)}
                        </span>
                      </div>
                      {result.subtitle && (
                        <p className="text-sm text-gray-500 truncate">
                          {result.subtitle}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!loading && !query && (
              <div className="text-center py-8 text-gray-500">
                <Search className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>{t('search.instruction', 'Commencez à taper pour rechercher...')}</p>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
})
