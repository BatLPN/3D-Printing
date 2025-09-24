import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { usePageTitle } from '@/hooks/usePageTitle'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Plus, X, Save, FileText, Package, Wrench } from 'lucide-react'
import { LoadingSpinner } from '@/components/LoadingSpinner'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useAsyncOperation } from '@/lib/hooks/useApi'
import { extract3mfParams, createProjectWithPieces, SaveFile, getMachines, getParamByProcessId, getMachineById, getItemSByValue, getItemNByValue} from '@/lib/api'
import { useTranslation } from '@/lib/hooks/useTranslation'
import type { Piece, CreateProjectResponse, UltimakerParams, Machine, ProcessParam, item, Piece_data } from '@/lib/types'
import { useDropzone } from 'react-dropzone'

function CreateProject() {
  const navigate = useNavigate()
  const [projectName, setProjectName] = useState('')
  const [pieces, setPieces] = useState<Piece[]>([])
  const [newPieceFiles, setNewPieceFiles] = useState<{ pieceName: string, files: File[] }[]>([])
  const [newPieceFilesTemp, setNewPieceFilesTemp] = useState<File[]>([])
  const [createdPieces, setCreatedPieces] = useState<{piece_name: string | undefined, unique_id: string | undefined, ultimaker_params: UltimakerParams | undefined}[]>([])
  const [showPieceForm, setShowPieceForm] = useState(false)
  const [result, setResult] = useState<CreateProjectResponse['data'] | null>(null)
  const [successFile, setSuccessFile] = useState(true)
  const [machines, setMachines] = useState<Machine[]>([])
  const [parameters, setParameters]= useState<ProcessParam[]>([])
  const [selectedPrinter, setSelectedPrinter] = useState<string>('')
  const [processId, setProcessId] = useState<number>(0)
  const [privacy, setPrivacy] = useState<string>('private')
  const [constraint, setConstraint] = useState<{id: number, verif: boolean}[]>([])
  const [valide, setValide] = useState<boolean>(true)
  const [baseValue, setBaseValue] = useState<Piece_data[]>([])
  
  const { loading, error, execute, setError, clearError } = useAsyncOperation()
  const { t, tProject, tPiece, tForm, tApp, tUpload, tPrinting } = useTranslation()

  useEffect(() => {
    const loadMachines = async () => {
      const data = await getMachines()
      setMachines(data)
    }
    loadMachines()
  }, [])

  usePageTitle(
    tProject('createProject'),
    tProject('subtitle')
  )


  // État pour le formulaire de nouvelle pièce
  const [newPiece, setNewPiece] = useState<Piece>({
    piece_name: '',
    input_type: '3mf',
    id_printing_machine: null,
    data: []
  })

  // Dropzone pour les fichiers STL/Gcode de pièce dans le modal
  const { getRootProps: getPieceFilesRootProps, getInputProps: getPieceFilesInputProps, isDragActive: isPieceFilesDragActive } = useDropzone({
    accept: {
      'application/octet-stream': ['.gcode', '.stl'],
      'model/stl': ['.stl']
    },
    onDrop: (acceptedFiles) => {
      const allowed = acceptedFiles.filter(file =>
        file.name.toLowerCase().endsWith('.gcode') || file.name.toLowerCase().endsWith('.stl')
      )
      setNewPieceFilesTemp([...newPieceFilesTemp, ...allowed])
    }
  })

  // Dropzone pour les fichiers 3MF
  const { getRootProps: get3mfRootProps, getInputProps: get3mfInputProps, isDragActive: is3mfDragActive } = useDropzone({
    accept: {
      'application/octet-stream': ['.3mf'],
      'model/3mf': ['.3mf']
    },
    onDrop: async (acceptedFiles) => {
      const file = acceptedFiles[0] // Un seul fichier 3MF à la fois
      if (file && file.name.toLowerCase().endsWith('.3mf')) {
        await handleFileUpload({ target: { files: [file] } } as any)
      }
    }
  })

  //fonction pour retirer un fichier donné
  const removeNewPieceFileTemp = (index: number) => {
    setNewPieceFilesTemp((files) => files.filter((_, i) => i !== index))
  }

  // Composant réutilisable pour l'upload de fichiers
  const FileUploadZone = ({
    title,
    description,
    acceptedFormats,
    getRootProps,
    getInputProps,
    isDragActive,
    files = [],
    onRemoveFile,
    fileIcon,
    disabled = false
  }: {
    title: string
    description: string
    acceptedFormats: string
    getRootProps: any
    getInputProps: any
    isDragActive: boolean
    files?: File[]
    onRemoveFile?: (index: number) => void
    fileIcon?: (fileName: string) => React.ReactNode
    disabled?: boolean
  }) => {
    const fileInputRef = useRef<HTMLInputElement>(null)
    const rootProps = getRootProps()
    const inputProps = getInputProps()

    const handleZoneClick = (e: React.MouseEvent) => {
      e.preventDefault()
      e.stopPropagation()
      
      if (disabled) return
      
      // Déclencher manuellement le clic sur l'input file
      if (fileInputRef.current) {
        try {
          fileInputRef.current.click()
        } catch (error) {
          // Méthode alternative : utiliser l'onClick de react-dropzone
          if (rootProps.onClick) {
            rootProps.onClick(e)
          }
        }
      } else {
        // Méthode alternative : utiliser l'onClick de react-dropzone
        if (rootProps.onClick) {
          rootProps.onClick(e)
        }
      }
    }
    

    return (
      <div>
        <h4 className="text-sm font-medium">{title}</h4>
        <p className="text-sm text-gray-600 mb-4">{description}</p>
        
        {/* Input file caché pour le clic manuel - complètement séparé */}
        <input
          ref={fileInputRef}
          type="file"
          accept={inputProps.accept}
          multiple={inputProps.multiple}
          onChange={(e) => {
            if (inputProps.onChange) {
              inputProps.onChange(e)
            }
          }}
          disabled={disabled}
          style={{ display: 'none' }}
        />
        
        {/* Input file de react-dropzone (caché aussi) */}
        <input {...inputProps} disabled={disabled} style={{ display: 'none' }} />
        
        <div
          onDrop={rootProps.onDrop}
          onDragOver={rootProps.onDragOver}
          onDragEnter={rootProps.onDragEnter}
          onDragLeave={rootProps.onDragLeave}
          onClick={handleZoneClick}
          className={`border-2 border-dashed rounded px-4 py-6 text-center cursor-pointer transition-all ${
            isDragActive ? 'bg-accent border-primary' : 'border-muted'
          } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {isDragActive ? (
            <p className="text-sm text-muted-foreground">{tUpload('dropFilesHere')}</p>
          ) : (
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">{tUpload('dragDropOrClick')}</p>
              <p className="text-xs text-gray-500">{acceptedFormats}</p>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  if (fileInputRef.current) {
                    fileInputRef.current.click()
                  }
                }}
                disabled={disabled}
                className="mt-2"
              >
                {tUpload('browseFiles')}
              </Button>
            </div>
          )}
        </div>

        {/* Liste des fichiers */}
        {files.length > 0 && onRemoveFile && (
          <div className="mt-4">
            <h5 className="text-sm font-medium mb-2">{tUpload('addedFiles')}:</h5>
            <ul className="space-y-2">
              {files.map((file, index) => (
                <li key={index} className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded">
                                  <div className="flex items-center gap-2">
                  <div className="text-sm">
                    {fileIcon ? fileIcon(file.name) : <FileText className="h-4 w-4" />}
                  </div>
                    <span className="text-sm truncate">{file.name}</span>
                    <span className="text-xs text-gray-500">
                      ({(file.size / 1024).toFixed(1)} KB)
                    </span>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => onRemoveFile(index)}
                    disabled={loading}
                    className="h-6 w-6 p-0 text-red-600 hover:text-red-700"
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    )
  }

  const resetPieceForm = () => {
    setNewPiece({
      piece_name: '',
      input_type: processId === 1 ? '3mf' : 'manual',
      id_printing_machine: null,
      data: baseValue
    })
    setNewPieceFilesTemp([]) // Vider les fichiers temporaires
    setCreatedPieces([])
  }

  const openPieceForm = () => {
    resetPieceForm()
    setShowPieceForm(true)
  }

  const closePieceForm = () => {
    setShowPieceForm(false)
    resetPieceForm()
  }

  const addPiece = () => {
    let valid = true;
    constraint.map(item => {
      if (item.verif === false){
        valid = false
      }
    });
    if(valid){
      if (newPiece.piece_name.trim()) {
        const pieceToAdd = {
          ...newPiece,
          piece_name: newPiece.piece_name.trim(),
          id_printing_machine: parseInt(selectedPrinter)
        }
        setPieces([...pieces, pieceToAdd])
        
        // Associer les fichiers STL/Gcode à cette pièce spécifique
        if (newPieceFilesTemp.length > 0) {
          setNewPieceFiles(prev => [...prev, {
            pieceName: newPiece.piece_name.trim(),
            files: [...newPieceFilesTemp]
          }])
        }
        
        closePieceForm()
      }
    }
    else{
      setValide(false);
    }
  }

  const removePiece = (index: number) => {
    setPieces(pieces.filter((_, i) => i !== index))
  }

  const updateNewPieceParam = (
    id_param: number,
    value: string | number | boolean
  ) => {
    setNewPiece(prev => {
      let modif = false;

      const newData = prev.data.map(item => {
        if (item.id_param === id_param) {
          modif = true;
          return { ...item, value }; // create new object with updated value
        }
        return item;
      });

      if (!modif) {
        newData.push({
          id_data: -1,
          id_param,
          id_piece: -1,
          value
        });
      }

      return {
        ...prev,
        data: newData
      };
    });
  };

  const updateParams = async (id: number) => {
    const idp = (await getMachineById(id)).id_process
    setProcessId(idp)
    const data = await getParamByProcessId(idp)
    setParameters(data)

    setBaseValue(() => {
      const newData: Piece_data[] = []

      data.forEach(param => {
        if ((param.type_name === "LIST_S" || param.type_name === "LIST_N") && param.items?.length > 0) {
          const firstItem = (param.items as item[])[0]
          if (firstItem?.id_item !== undefined) {
            newData.push({
              id_data: -1,
              id_param: param.id_param,
              id_piece: -1,
              value: firstItem.id_item
            })
          }
        }

        if(param.type_name === "INT" || param.type_name == "REAL" || param.type_name === "TEXT"){
          newData.push({
            id_data: -1,
            id_param: param.id_param,
            id_piece: -1,
            value: ""
          })
        }

        if(param.type_name === "BOOL"){
          newData.push({
            id_data: -1,
            id_param: param.id_param,
            id_piece: -1,
            value: false
          })
        }
      })
      return newData;
    })
  }

  const updateMachine = async (id: string | null) => {
    if (id !== null) {
      await updateParams(Number(id))
      setSelectedPrinter(id)
    } else {
      setParameters([])
    }
  }

  const getParamValue = (id_param: number) => {
    return newPiece.data.find(d => d.id_param === id_param)?.value;
  };

  const handleInputTypeChange = (type: 'manual' | '3mf') => {
    setNewPiece({
      ...newPiece,
      input_type: type,
      file_3mf: undefined,
      file_3mf_name: undefined,
      data: baseValue
    })
  }

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!file.name.toLowerCase().endsWith('.3mf')) {
      setError(t('upload.only3mf'))
      return
    }

    try {
      clearError()
      
      // Stocker le fichier d'abord
      setNewPiece({
        ...newPiece,
        file_3mf: file,
        file_3mf_name: file.name,
        data: []
      })

      // Extraire les paramètres du fichier .3mf
      const extractedParams = await extract3mfParams(file)
      const ultimaker_params = [
        {
          id_data: -1,
          id_param: 1,
          id_piece: -1,
          value: await getItemSByValue(1,extractedParams.material)
        },
        {
          id_data: -1,
          id_param: 2,
          id_piece: -1,
          value: await getItemNByValue(2,extractedParams.nozzle)
        },
        {
          id_data: -1,
          id_param: 3,
          id_piece: -1,
          value: await getItemNByValue(3,extractedParams.resolution)
        },
        {
          id_data: -1,
          id_param: 4,
          id_piece: -1,
          value: extractedParams.infill_density
        },
        {
          id_data: -1,
          id_param: 5,
          id_piece: -1,
          value: await getItemSByValue(5,extractedParams.infill_pattern)
        },
        {
          id_data: -1,
          id_param: 6,
          id_piece: -1,
          value: extractedParams.shell_thickness_side
        },
        {
          id_data: -1,
          id_param: 7,
          id_piece: -1,
          value: extractedParams.shell_thickness_floor
        },
        {
          id_data: -1,
          id_param: 8,
          id_piece: -1,
          value: extractedParams.support
        },
        {
          id_data: -1,
          id_param: 9,
          id_piece: -1,
          value: extractedParams.adhesion
        }
      ]
      
      if (extractedParams) {
        setNewPiece(prev => ({
          ...prev,
          data: ultimaker_params
        }))
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t('upload.extractionError'))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!projectName.trim()) {
      setError(tProject('required'))
      return
    }

    const resultProject = await execute(() =>
      createProjectWithPieces(projectName.trim(),privacy ,pieces)
    )

    if (!resultProject) {
      console.error('Échec de la création du projet')
      return
    }

    // 1. Fichiers associés aux pièces individuelles (via modal d'ajout de pièce)
    for (const piece of resultProject.pieces || []){
      const pieceFilesEntry = newPieceFiles.find(
          entry => entry.pieceName.trim() === piece.piece_name.trim()
        );
      if (pieceFilesEntry) {
        for (const file of pieceFilesEntry.files) {
          const formData = new FormData();
          const name_file = piece.unique_id || 'unnamed';
          const ext = file.name.substring(file.name.lastIndexOf('.')+1, file.name.length) || file.name;
          const newFile = new File([file], name_file+'.'+ext, {type: file.type});
          formData.append('file', newFile);

          try {
            const resultfile = await execute(() =>
              SaveFile(formData)
            )
            if(!resultfile){
              console.error(`Échec de l'upload du fichier STL/Gcode: ${file.name}`)
              setSuccessFile(false)
            }
          } catch (error) {
            console.error(`Erreur lors de l'upload du fichier STL/Gcode: ${file.name}`, error)
            setSuccessFile(false)
          }
        }
      }
    }

    // Les fichiers STL/Gcode sont maintenant gérés par pièce individuelle dans la section précédente
    if (resultProject && successFile) {
      setResult(resultProject)
      setProjectName('')
      setPieces([])
      setSelectedPrinter('')
      setShowPieceForm(false)
      setNewPieceFiles([])
      setNewPieceFilesTemp([])
    }
  }

  const buttons = ["public", "semi-public", "private"];

  const checkConstraint = (id: number, value: number, min: number | undefined, max: number | undefined) => {
    updateNewPieceParam(id, value);
    if (min !== undefined || max !== undefined){
      if (max !== undefined && value > max || min !== undefined && value < min){

        let modif = false;

        const newData = constraint.map(item => {
          if (item.id === id) {
            modif = true;
            return { ...item, verif: false }; // create new object with updated verfi
          }
          return item;
        });

        if (!modif) {
          newData.push({
            id: id,
            verif: false
          });
        }

        setConstraint(newData)

      }
      else{

        let modif = false;

        const newData = constraint.map(item => {
          if (item.id === id) {
            modif = true;
            return { ...item, verif: true }; // create new object with updated verfi
          }
          return item;
        });

        if (!modif) {
          newData.push({
            id: id,
            verif: true
          });
        }

        setConstraint(newData)

        setValide(true);
      }
    }
  }

  const cancelForm = () => {
    setShowPieceForm(false);
    setValide(true);
  }

  return (
    <div className="flex flex-col h-full">
      <form onSubmit={handleSubmit}>
        <div className="w-full grid grid-cols-[120px_1fr] gap-6 grid-rows-[auto_auto_auto_auto]">
          
          {/* Étape 1 - Icône */}
        <div className="flex flex-col items-center h-full">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center text-base font-bold transition-all flex-shrink-0 bg-black text-white`}>
            1
          </div>
          {/* Ligne vers étape 2 */}
          <div className={`w-1 flex-1 mt-4 transition-all ${
            projectName.trim() ? 'bg-black' : 'bg-gray-300'
          }`} />
        </div>
        
        {/* Étape 1 - Contenu */}
        <Card>
            <CardHeader>
              <CardTitle>
                {tProject('stepName')}
              </CardTitle>
              <CardDescription>
                {tProject('stepNameDescription')}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Input
                  id="project_name"
                  type="text"
                  placeholder={tProject('placeholder')}
                  value={projectName}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setProjectName(e.target.value)}
                  disabled={loading}
                  maxLength={100}
                  className="w-full"
                />
              </div>
              <div>
                <span className={"text-gray-400"}>
                  {tProject('privacy')}
                </span>

                {/* Switch */}
                <div className="flex gap-2">
                  {buttons.map((btn) => (
                    <button
                      type="button"
                      key={btn}
                      onClick={() => setPrivacy(btn)}
                      className={`px-4 py-2 rounded-xl border
                        ${privacy === btn ? "bg-white-500 text-black" : "bg-gray-200 text-black"}`}
                    >
                      {btn === "private" ? tProject('private'): btn === "semi-public" ? tProject('semi-public') : tProject('public')}
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

                {/* Étape 2 - Icône */}
        <div className="flex flex-col items-center h-full">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center text-base font-bold transition-all flex-shrink-0 ${
            projectName.trim()
                ? 'bg-black text-white'
                : 'bg-gray-300 text-gray-600'
          }`}>
            2
          </div>
          {/* Ligne vers étape 3 */}
          <div className={`w-1 flex-1 mt-4 transition-all ${
            selectedPrinter ? 'bg-black' : 'bg-gray-300'
          }`} />
        </div>

        {/* ÉTAPE 2: Choix de l'imprimante */}
        <Card className={` ${!projectName.trim() ? 'opacity-50 pointer-events-none' : ''}`}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {tProject('stepPrinter')}
              </CardTitle>
              <CardDescription>
                {tProject('stepPrinterDescription')}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Select
                  value={selectedPrinter}
                  onValueChange={(e) => updateMachine(e === '' ? null : e)}
                  disabled={!projectName.trim() || loading}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder={tProject('selectPrinter')} />
                  </SelectTrigger>
                  <SelectContent>
                    {machines.map((machine) => (
                      <SelectItem
                        key={machine.id_printing_machine}
                        value={machine.id_printing_machine.toString()}
                      >
                        {machine.machine_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
        </Card>

        {/* Étape 3 - Icône */}
        <div className="flex flex-col items-center h-full">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center text-base font-bold transition-all flex-shrink-0 ${
            selectedPrinter
                ? 'bg-black text-white'
                : 'bg-gray-300 text-gray-600'
          }`}>
            3
          </div>
          {/* Ligne vers étape 4 */}
          <div className={`w-1 flex-1 mt-4 transition-all ${
            pieces.length > 0 ? 'bg-black' : 'bg-gray-300'
          }`} />
        </div>

        {/* ÉTAPE 3: Ajout de pièces */}
        <Card className={` ${!selectedPrinter ? 'opacity-50 pointer-events-none' : ''}`}>
            <CardHeader className='flex items-center justify-between'>
              <div>
                <CardTitle className="flex items-center justify-between gap-2 mb-1">
                  {tProject('stepPieces')}
                </CardTitle>
                <CardDescription>
                  {tProject('stepPiecesDescription')}
                </CardDescription>
              </div>
                <Button
                  type="button"
                  onClick={openPieceForm}
                  disabled={loading || !selectedPrinter}
                  className="cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  {tPiece('addNew')}
                </Button>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Liste des pièces ajoutées */}
              {pieces.length > 0 ? (
                <div className="space-y-3">
                  {pieces.map((piece, index) => (
                    <Card key={index} className="border border-gray-200 shadow-none">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h4 className="font-medium">{piece.piece_name}</h4>
                              <span className={`text-xs px-2 py-1 rounded ${
                                piece.input_type === '3mf'
                                  ? 'bg-blue-100 text-blue-800'
                                  : 'bg-gray-100 text-gray-800'
                              }`}>
                                {piece.input_type === '3mf' ? t('upload.file3mf') : tForm('manualConfig')}
                              </span>
                            </div>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removePiece(index)}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            disabled={loading}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div
                  onClick={selectedPrinter ? openPieceForm : undefined}
                  className={`text-center py-8 text-gray-500 border-2 border-dashed border-gray-200 rounded-lg transition-colors ${
                    selectedPrinter
                      ? 'cursor-pointer hover:bg-gray-50 hover:border-gray-300'
                      : 'cursor-not-allowed'
                  }`}
                >
                  <p>{tProject('noPiecesAdded')}</p>
                  <p className="text-sm">
                    {selectedPrinter
                      ? tProject('clickToAddPiece')
                      : tProject('selectPrinterFirst')
                    }
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

        {/* Étape 4 - Icône */}
        <div className="flex flex-col items-center h-full">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center text-base font-bold transition-all flex-shrink-0 ${
            pieces.length > 0
              ? 'bg-black text-white'
              : 'bg-gray-300 text-gray-600'
          }`}>
            4
          </div>
        </div>

        {/* ÉTAPE 4: Création du projet */}
        <Card className={`${pieces.length === 0 ? 'opacity-50 pointer-events-none' : ''}`}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {tProject('stepSummary')}
            </CardTitle>
            <CardDescription>
              {tProject('stepSummaryDescription')}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Résumé du projet */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="space-y-2 text-sm">
                <div><strong>{tProject('name')} :</strong> {projectName || tProject('notDefined')}</div>
                <div><strong>{tProject('printer')} :</strong> {
                  selectedPrinter
                    ? machines.find(m => m.id_printing_machine.toString() === selectedPrinter)?.machine_name || tProject('notFound')
                    : tProject('notSelected')
                }</div>
                <div><strong>{tProject('piecesCount')} :</strong> {pieces.length}</div>
              </div>
            </div>

            {/* Bouton de création */}
            <div className="pt-4 border-t">
              <Button
                type="submit"
                disabled={!projectName.trim() || !selectedPrinter || pieces.length === 0 || loading}
                className="w-full gap-2"
                size="lg"
              >
                {loading ? (
                  <>
                    <LoadingSpinner size="sm" />
                    {tApp('creating')}
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    {tProject('create')}
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>


        </div>
      </form>

      {/* Formulaire d'ajout de pièce - Dialog */}
      <Dialog open={showPieceForm} onOpenChange={setShowPieceForm}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-left">
              {tPiece('addNew')}
            </DialogTitle>
            <DialogDescription>
              Form to add a piece
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6">
              {/* Nom de la pièce */}
              <div>
                <label htmlFor="piece_name" className="block text-sm font-medium mb-2">
                  {tPiece('name')} *
                </label>
                <Input
                  id="piece_name"
                  type="text"
                  placeholder={tProject('placeholder2')}
                  value={newPiece.piece_name}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setNewPiece({ ...newPiece, piece_name: e.target.value })
                  }
                  disabled={loading}
                  maxLength={100}
                />
              </div>

              {/* Type d'importation avec Tabs */}
              <Tabs
                value={newPiece.input_type}
                onValueChange={(value) => handleInputTypeChange(value as '3mf' | 'manual')}
                className="w-full"
              >
                <TabsList className="grid w-full grid-cols-2">
                  {processId === 1 && (<TabsTrigger value="3mf">{tProject('automatic')}</TabsTrigger>)}
                  <TabsTrigger value="manual">{tProject('manual')}</TabsTrigger>
                </TabsList>
                
                <TabsContent value="3mf" className="space-y-4 mt-6">
                  {/* Upload de fichier .3mf avec le composant réutilisable */}
                  <FileUploadZone
                    title={tUpload('file3mf')}
                    description={tUpload('import3mfDescription')}
                    acceptedFormats={tUpload('acceptedFormat3mf')}
                    getRootProps={get3mfRootProps}
                    getInputProps={get3mfInputProps}
                    isDragActive={is3mfDragActive}
                    files={newPiece.file_3mf ? [newPiece.file_3mf] : []}
                    onRemoveFile={() => {
                      setNewPiece(prev => ({
                        ...prev,
                        file_3mf: undefined,
                        file_3mf_name: undefined,
                        data: []
                      }))
                    }}
                    fileIcon={(_fileName) => <Package className="h-4 w-4" />}
                    disabled={loading}
                  />
                </TabsContent>

                <TabsContent value="manual" className="space-y-4 mt-6 min-h-[300px]">
                  {/* Configuration manuelle des paramètres */}
                  {parameters.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium mb-3">{tPiece('parameters')}</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {parameters.map((parameter) => {
                      switch (parameter.type_name){

                        case 'BOOL':
                          return(
                            <div className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                id={parameter.param_name}
                                checked={getParamValue(parameter.id_param) ? getParamValue(parameter.id_param) !== false : false}
                                onChange={(e) => updateNewPieceParam(parameter.id_param, e.target.checked)}
                                disabled={loading}
                                className="rounded"
                              />
                              <label htmlFor={parameter.param_name} className="text-sm font-medium">
                                {parameter.param_name}
                              </label>
                          </div>
                          )
                        
                        
                        case 'INT':
                          return(
                            <div>
                              <label htmlFor={parameter.param_name} className="text-sm font-medium">
                                {parameter.param_name} {parameter.unit ? '('+parameter.unit+')' : ""}
                              </label>
                              <Input
                                type="number"
                                id={parameter.param_name}
                                value={getParamValue(parameter.id_param)?.toString() ?? ""}
                                onChange={(e) => checkConstraint(parameter.id_param,Number(e.target.value), parameter.min, parameter.max)}
                              />
                              {(parameter.min !== undefined || parameter.max !== undefined) && (
                                <label className="text-sm font-small">
                                {
                                parameter.min === undefined
                                ? 'max: '+ parameter.max!.toString()
                                : parameter.max === undefined
                                  ? 'min: ' + parameter.min.toString()
                                  : tProject('between') + parameter.min.toString() + ' - ' + parameter.max.toString()}
                                </label>
                              )}
                            </div>
                          )
                        
                        case 'REAL':
                          return(
                            <div>
                              <label htmlFor={parameter.param_name} className="text-sm font-medium">
                                {parameter.param_name} {parameter.unit ? '('+parameter.unit+')' : ""}
                              </label>
                              <Input
                                type="number"
                                value={getParamValue(parameter.id_param)?.toString() ?? ""}
                                onChange={(e) => checkConstraint(parameter.id_param,Number(e.target.value), parameter.min, parameter.max)}
                              />
                              {(parameter.min !== undefined || parameter.max !== undefined) && (
                                <label className="text-sm font-small">
                                {
                                parameter.min === undefined
                                ? 'max: '+ parameter.max!.toString()
                                : parameter.max === undefined
                                  ? 'min: ' + parameter.min.toString()
                                  : tProject('between') + parameter.min.toString() + ' - ' + parameter.max.toString()}
                                </label>
                              )}
                            </div>
                          )

                        case 'TEXT':
                          return(
                            <div>
                                <label htmlFor={parameter.param_name} className="text-sm font-medium">
                                  {parameter.param_name}
                                </label>
                                <Input
                                  type="text"
                                  value={getParamValue(parameter.id_param)?.toString() ?? ""}
                                  onChange={(e) => updateNewPieceParam(parameter.id_param, e.target.value)}
                                />
                              </div>
                          )

                        default:
                          return(
                            <div>
                              <label className="block text-sm font-medium mb-1">
                                {parameter.param_name} {parameter.unit ? '('+parameter.unit+')' : ""}
                              </label>
                              <select
                                onChange={(e) => updateNewPieceParam(parameter.id_param, e.target.value)}
                                disabled={loading}
                                className="w-full p-2 border border-gray-300 rounded-md text-sm"
                              >
                                {parameter.items?.map(item => (
                                  <option key={item.id_item} value={item.id_item}>{item.item_value}</option>
                                ))}
                              </select>
                            </div>
                          )
                  }})}
                  </div>
                  </div>
                  )}
                </TabsContent>

              </Tabs>

              {/* Section d'upload de fichiers STL/Gcode - En dehors des tabs */}
              <div className="space-y-4 pt-6 border-t">
                <FileUploadZone
                  title={tUpload('filesStlGcode')}
                  description={tUpload('addStlGcodeDescription')}
                  acceptedFormats={tUpload('acceptedFormatsStlGcode')}
                  getRootProps={getPieceFilesRootProps}
                  getInputProps={getPieceFilesInputProps}
                  isDragActive={isPieceFilesDragActive}
                  files={newPieceFilesTemp}
                  onRemoveFile={removeNewPieceFileTemp}
                  fileIcon={(fileName) => fileName.toLowerCase().endsWith('.stl') ?
                    <Package className="h-4 w-4" /> :
                    <Wrench className="h-4 w-4" />
                  }
                  disabled={loading}
                />
              </div>

              {/* Boutons d'action */}
              <div>
                <div className="flex gap-3">
                  <Button
                    type="button"
                    onClick={addPiece}
                    disabled={
                      !newPiece.piece_name.trim() ||
                      loading ||
                      (newPiece.input_type === '3mf' && !newPiece.file_3mf)
                    }
                    className="gap-2"
                  >
                    <Save className="h-4 w-4" />
                    {tPiece('addNew')}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => cancelForm()}
                    disabled={loading}
                  >
                    {tApp('cancel')}
                  </Button>
                </div>
                {!valide && (
                  <label className="block text-sm font-medium text-red-600">{tPrinting('constraint')}</label>
                )}
              </div>
          </div>
        </DialogContent>
      </Dialog>

        {/* Messages de feedback - Alignés avec la grille */}
        {result && (
          <div className="w-full grid grid-cols-[120px_1fr] gap-6 mt-8">
            {/* Icône de succès */}
            <div></div>
            
            {/* Contenu du succès */}
            <div className="bg-green-50 border border-green-200 rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-green-800">
                  {tProject('projectCreatedSuccess')}
                </h3>
                <Button
                  onClick={() => navigate(`/project/PR-${result.project.id_project.toString().padStart(3, '0')}`)}
                  className="bg-green-600 hover:bg-green-700"
                >
                  {tProject('viewProject')}
                </Button>
              </div>
              
              <div className="space-y-3">
                <div className="font-mono text-sm bg-green-100 px-3 py-2 rounded-md inline-block border border-green-200">
                  PR-{result.project.id_project.toString().padStart(3, '0')} - {result.project.project_name}
                </div>
                
                {createdPieces.length > 0 && (
                  <div className="text-sm text-green-700">
                    <p className="font-medium mb-2">{result.pieces.length} {tProject('piecesCreated')}</p>
                    <div className="space-y-2">
                      {createdPieces.map((piece, index) => (
                        <div key={index} className="bg-green-100 p-3 rounded-md border border-green-200">
                          <div className="font-mono font-medium text-green-800">
                            {piece.unique_id} - {piece.piece_name}
                          </div>
                          
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="w-full grid grid-cols-[120px_1fr] gap-6 mt-8">
            {/* Icône de l'erreur */}
            <div></div>

            {/* Contenu de l'erreur */}
            <div className="bg-red-50 border border-red-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-red-800 mb-2">
                {tProject('creationError')}
              </h3>
              <p className="text-red-700">{error}</p>
            </div>
          </div>
        )}
    </div>
  )
}

export default CreateProject


/*
{newPiece.file_3mf && newPiece.ultimaker_params && (
                    <div>
                      <h4 className="text-sm font-medium mb-3">{tUpload('paramExtracted')}</h4>
                      <div className="bg-gray-50 p-4 rounded-lg border text-sm space-y-2">
                        <div className="grid grid-cols-2 gap-4">
                          <div><strong>{tPrinting('material')}:</strong> {newPiece.ultimaker_params.material}</div>
                          <div><strong>{tPrinting('nozzle')}:</strong> {newPiece.ultimaker_params.nozzle}mm</div>
                          <div><strong>{tPrinting('resolution')}:</strong> {newPiece.ultimaker_params.resolution}mm</div>
                          <div><strong>{tPrinting('infill')}:</strong> {newPiece.ultimaker_params.infill_density}%</div>
                        </div>
                      </div>
                    </div>
                  )}

*/