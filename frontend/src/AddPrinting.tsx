import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { usePageTitle } from '@/hooks/usePageTitle'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { useAsyncOperation } from '@/lib/hooks/useApi'
import { useTranslation } from '@/lib/hooks/useTranslation'
import { AlertCircle, Save, Plus, X } from 'lucide-react'
import type { Process, ParamSend, ParamType } from '@/lib/types'

import { getProcess, createMachine, createMachineWithProcess } from '@/lib/api'


export default function CreateMachine() {
  const navigate = useNavigate()
  const [machineName, setMachineName] = useState('')
  const [process, setProcess] = useState<Process[]>([])
  const [useNewProcess, setUseNewProcess] = useState(false)
  const [newProcessName, setNewProcessName] = useState('')
  const [selectedProcessId, setSelectedProcessId] = useState<number | null>(null)
  const [params, setParams] = useState<ParamSend[]>([])
  const [valide, setValide] = useState<boolean>(true)

  const { execute, loading, error, setError } = useAsyncOperation()
  const { tMachine } = useTranslation()

  useEffect(() => {
    const loadProcess = async () => {
      const data = await getProcess()
      setProcess(data)
    }
    loadProcess()
  }, [])

  usePageTitle(
    tMachine('addTitle', 'Créer une imprimante'),
    tMachine('addsubtitle', 'Associer un nom et un processus')
  )

  const addParam = () => {
    setParams([...params, { param_name: "", type_name: "TEXT" }])
  }

  const updateParam = <K extends keyof ParamSend>(
    index: number,
    key: K,
    value: ParamSend[K]
  ) => {
    const updated = [...params]
    updated[index][key] = value
    setParams(updated)
  }

  const removeParam = (index: number) => {
    setParams(params.filter((_, i) => i !== index))
    checkValue()
  }

  const checkValue = () => {
    let valid = true
    for (const param of params){
      if(param.min !== undefined && param.max !== undefined && param.min > param.max){
        valid = false
      }
    };
    setValide(valid)
  }

  const updateNum = (index: number, cat: "max" | "min", value: string | undefined) => {
    updateParam(index, cat, value ? Number(value): undefined)
    checkValue()
  }

  const setFormNo = () => {
    setUseNewProcess(false);
    setValide(true);
    setParams([]);
    setNewProcessName('');
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!machineName.trim()) return setError('Machine name required')

    let processId = selectedProcessId

    if (useNewProcess) {
      if (!newProcessName.trim()) return setError('Process name required')
      await execute(() => createMachineWithProcess(machineName.trim(), newProcessName.trim(), params))
    }

    if (processId) {
      await execute(() =>
        createMachine(machineName.trim(), processId)
      )
    }
    
    // Rediriger vers la liste des imprimantes après succès
    navigate('/printers')
    
    // Réinitialiser le formulaire
    setMachineName('')
    setNewProcessName('')
    setUseNewProcess(false)
    setSelectedProcessId(null)
    setParams([])
  };

  return (
    <div>
      <div className="max-w-3xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>{tMachine('newMachine')}</CardTitle>
            <CardDescription>{tMachine('instructions')}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2">{tMachine('name')} *</label>
                <Input
                  value={machineName}
                  onChange={(e) => setMachineName(e.target.value)}
                  maxLength={100}
                  disabled={loading}
                  placeholder="ex: Machine A"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">{tMachine('processAssociated')} *</label>
                <div className="flex items-center gap-4 mb-2">
                  <Button
                    type="button"
                    variant={useNewProcess ? 'default' : 'outline'}
                    onClick={() => setUseNewProcess(true)}
                  >
                    <Plus className="w-4 h-4 mr-2" /> {tMachine('createNew')}
                  </Button>
                  <Button
                    type="button"
                    variant={!useNewProcess ? 'default' : 'outline'}
                    onClick={() => setFormNo()}
                  >
                    {tMachine('Select')}
                  </Button>
                </div>

                {useNewProcess ? (
                  <>
                    <Input
                      value={newProcessName}
                      onChange={(e) => setNewProcessName(e.target.value)}
                      placeholder={tMachine('placeholder')}
                      maxLength={100}
                      disabled={loading}
                    />

                    {/* Paramètres du process */}
                    <div className="mt-4 space-y-4">
                      <div className="flex justify-between items-center">
                        <h3 className="font-semibold">{tMachine('parameter')}s</h3>
                        <Button type="button" variant="outline" onClick={addParam}>
                          <Plus className="w-4 h-4 mr-2" /> {tMachine('AddParam')}
                        </Button>
                      </div>

                      {params.map((param, index) => (
                        <Card key={index} className="p-4">
                          <div className="flex justify-between items-center mb-2">
                            <h4 className="font-medium">{tMachine('parameter')} {index + 1}</h4>
                            <Button type="button" variant="ghost" size="sm" onClick={() => removeParam(index)}>
                              <X className="w-4 h-4" />
                            </Button>
                          </div>

                          <Input
                            placeholder={tMachine('placeholder2')}
                            value={param.param_name}
                            onChange={(e) => updateParam(index, "param_name", e.target.value)}
                            className="mb-2"
                          />

                          <select
                            value={param.type_name}
                            onChange={(e) => updateParam(index, "type_name", e.target.value as ParamType)}
                            className="w-full p-2 border rounded mb-2"
                          >
                            <option value="BOOL">{tMachine('boolean')}</option>
                            <option value="TEXT">{tMachine('string')}</option>
                            <option value="INT">{tMachine('int')}</option>
                            <option value="REAL">{tMachine('float')}</option>
                            <option value="LIST_S">{tMachine('List_S')}</option>
                            <option value="LIST_N">{tMachine('List_N')}</option>
                          </select>

                          {(param.type_name === "INT" || param.type_name === "REAL") && (
                            <div className="mt-4 space-y-4">
                              <h4 className="font-semibold">{tMachine('optional')}</h4>
                              <div className="flex gap-2 mb-2">
                                <Input
                                  type="number"
                                  placeholder="Min"
                                  value={param.min ?? ""}
                                  onChange={(e) => updateNum(index, "min", e.target.value)}
                                />
                                <Input
                                  type="number"
                                  placeholder="Max"
                                  value={param.max ?? ""}
                                  onChange={(e) => updateNum(index, "max", e.target.value)}
                                />
                                <Input
                                  type="text"
                                  placeholder="unit"
                                  value={param.unit ?? ""}
                                  onChange={(e) => updateParam(index, "unit", e.target.value ? e.target.value : undefined)}
                                />
                              </div>
                            </div>
                          )}

                          {(param.type_name === "LIST_N") && (
                            <div className="mt-4 space-y-4">
                              <Input
                                placeholder={tMachine('placeholder3')}
                                value={param.items?.join(";") ?? ""}
                                onChange={(e) =>
                                  updateParam(index, "items", e.target.value.split(";").map(c => c.trim()))
                                }
                              />
                              <Input
                                  type="string"
                                  placeholder="unit"
                                  value={param.unit ?? ""}
                                  onChange={(e) => updateParam(index, "unit", e.target.value ? e.target.value : undefined)}
                                />
                            </div>
                          )}


                          {(param.type_name === "LIST_S") && (
                            <Input
                              placeholder={tMachine('placeholder3')}
                              value={param.items?.join(";") ?? ""}
                              onChange={(e) =>
                                updateParam(index, "items", e.target.value.split(";").map(c => c.trim()))
                              }
                            />
                          )}


                        </Card>
                      ))}
                    </div>
                  </>
                ) : (
                  <select
                    value={selectedProcessId !== null ? String(selectedProcessId) : ''}
                    onChange={(e) => setSelectedProcessId(e.target.value ? parseInt(e.target.value) : null)}
                    disabled={loading}
                    className="w-full p-2 border border-gray-300 rounded-md text-sm"
                  >
                    <option value="">-- {tMachine('choose')} --</option>
                    {process.map((proc) => (
                      <option key={proc.id_process} value={proc.id_process}>
                        {proc.process_name}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <Button type="submit" disabled={loading || !machineName.trim() || !valide} className="gap-2">
                <Save className="w-4 h-4" />
                {tMachine('create')}
              </Button>
              {!valide && (
                <label className="block text-sm font-medium text-red-600">{tMachine('constraint')}</label>
              )}
            </form>

            {error && (
              <div className="mt-4 text-red-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                <span>{error}</span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}