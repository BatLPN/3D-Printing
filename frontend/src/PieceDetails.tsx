import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { usePageTitle } from "@/hooks/usePageTitle";
import { Card, CardContent, CardHeader, CardDescription, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from '@/components/ui/input';
import {
  Calendar,
  Settings,
  Printer,
  Home,
  Move,
  Rotate3D,
  Save,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Environment } from "@react-three/drei";
import { Suspense } from "react";
import { useLoader } from "@react-three/fiber";
import { STLLoader } from "three-stdlib";
import { MOUSE, ACESFilmicToneMapping } from "three";
import { useApi } from "@/lib/hooks/useApi";
import {
  getPieceDetails,
  checkStlFile, getItemNById, getItemSById,
  downloadStlFile,
  getStlFileUrl,
  getParamByProcessId,
  UpdatePiece,
} from "@/lib/api";
import { formatDateLong } from "@/lib/formatters";
import { getStatusConfig } from "@/lib/status";
import { useTranslation } from "@/lib/hooks/useTranslation";
import { PageLoadingSpinner } from "@/components/LoadingSpinner";
import { PageErrorCard } from "@/components/ErrorCard";
import type { PieceDetails, ProcessParam } from "@/lib/types";

function STLViewer({ url }: { url: string }) {
  const geometry = useLoader(STLLoader, url);
  geometry.computeVertexNormals();
  return (
    <mesh geometry={geometry} castShadow receiveShadow>
      <meshStandardMaterial color="#d9d9d9" roughness={0.35} metalness={0.1} />
    </mesh>
  );
}

// Fonction utilitaire pour récupérer un nom d'item
const getItemName = async (type: string, id: number) => {
  if (type === "LIST_N") {
    const item = await getItemNById(id);
    return item.item_value
  }
  if (type === "LIST_S") {
    const item = await getItemSById(id);
    return item.item_value
  }
  return ""
}

// Composant enfant pour afficher un paramètre
function ParameterItem({ parameter }: { parameter: any}) {
  const [itemName, setItemName] = useState("")

  useEffect(() => {
    if (parameter.type_name === "LIST_S" || parameter.type_name === "LIST_N") {
      getItemName(parameter.type_name, parseInt(parameter.value.toString()))
        .then(name => setItemName(name.toString() ?? ""))
    }
  }, [parameter])

  if (parameter.type_name === "INT" || parameter.type_name === "REAL" || parameter.type_name === "TEXT") {
    return (
      <div>
        <span className="text-gray-600">{parameter.param_name}:</span>
        <div className="font-medium">{parameter.value} {parameter.unit ?? ""}</div>
      </div>
    )
  }

  if (parameter.type_name === "LIST_S" || parameter.type_name === "LIST_N") {
    return (
      <div>
        <span className="text-gray-600">{parameter.param_name}:</span>
        <div className="font-medium">{itemName} {parameter.unit ?? ""}</div>
      </div>
    )
  }

  return null
}


function PieceDetail() {
  const { uniqueId } = useParams<{ uniqueId: string }>();
  const navigate = useNavigate();
  const [stlExists, setStlExists] = useState(false);
  const [stlUrl, setStlUrl] = useState<string | null>(null);
  const [showPieceForm, setShowPieceForm] = useState(false);
  const [constraint, setConstraint] = useState<{id: number, verif: boolean}[]>([]);
  const [valide, setValide] = useState<boolean>(true);
  const [parameters, setParameters] = useState<ProcessParam[]>([]);
  const [controlMode, setControlMode] = useState<"orbit" | "pan" | "zoom">(
    "orbit"
  );
  const { tPiece, tPrinting, tError, tStatus, tProject, tApp } = useTranslation();
  
  const {
    data: piece,
    loading,
    error,
    refetch,
  } = useApi<PieceDetails>(() => {
    if (!uniqueId) throw new Error(tError("notFound"));
    const data = getPieceDetails(uniqueId);
    return data;
  }, [uniqueId]);

  const [newData, setNewData] = useState<PieceDetails>(piece!);

  usePageTitle(
    tPiece("details", "Détails de la pièce"),
    tPiece("overview", "Informations complètes et paramètres d'impression")
  );


  const getParameters = async () => {
    const data = await getParamByProcessId(piece!.printing_machine.id_process);  //le id_process est pas donné, je sais pas pourquoi
    setParameters(data)
  };


  useEffect(() => {
    const checkStl = async () => {
      if (piece?.unique_id) {
        const exists = await checkStlFile(piece.unique_id);
        setStlExists(exists);

        if (exists) {
          try {
            const url = await getStlFileUrl(piece.unique_id);
            setStlUrl(url);
          } catch (error) {
            console.error("Erreur lors du chargement de l'URL STL:", error);
            setStlExists(false);
          }
        }
      }
    };
    checkStl();

    // Nettoyage de l'URL blob
    return () => {
      if (stlUrl) {
        window.URL.revokeObjectURL(stlUrl);
      }
    };
  }, [piece]);

  // Nettoyage additionnel à la fermeture du composant
  useEffect(() => {
    return () => {
      if (stlUrl) {
        window.URL.revokeObjectURL(stlUrl);
      }
    };
  }, [stlUrl]);

  if (loading) {
    return (
      <PageLoadingSpinner
        text={`${tPiece("loading")}...`}
      />
    );
  }

  if (error || !piece) {
    return (
      <PageErrorCard
        message={error || tError("notFound")}
        onRetry={() => window.location.reload()}
        onHome={() => navigate("/")}
      />
    );
  };

  const updateNewPieceParam = (
    id_param: number,
    value: string | number | boolean
  ) => {
    setNewData(prev => {
      let modif = false;

      const buffer = prev.data.map(item => {
        if (item.id_param === id_param) {
          modif = true;
          return { ...item, value }; // create new object with updated value
        }
        return item;
      });

      if (!modif) {
        buffer.push({
          id_data: -1,
          id_param,
          value,
          unit: parameters.find(d => d.id_param === id_param)!.unit,
          type_name: parameters.find(d => d.id_param === id_param)!.type_name,
          param_name: parameters.find(d => d.id_param === id_param)!.param_name
        });
      }

      return {
        ...prev,
        data: buffer
      };
    });
  };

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

  const getParamValue = (id_param: number) => {
      return newData.data.find(d => d.id_param === id_param)?.value;
    };
  
  const openPieceForm = () => {
    setNewData(piece);
    getParameters()
    setShowPieceForm(true)
  }

  const update = async () => {
    const response = await UpdatePiece(newData.id_piece, newData.piece_name, newData.project.id_project, newData.printing_machine.id_printing_machine, newData.status, newData.data);
    if (response){
      await refetch();
    }
    setShowPieceForm(false)
  }

  
  const statusConfig = getStatusConfig(piece.status);
  const StatusIcon = statusConfig.icon;
  const trues = piece.data
    .filter((p) => p.type_name === "BOOL" && p.value === 1)
    .map((p) => p.param_name)


  return (
    <div>
      <div className="space-y-6">
        {/* Informations principales de la pièce */}
        <div>
          <div>
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-2xl font-semibold text-gray-900">
                  {piece.piece_name}
                </h2>
                <p className="flex items-center gap-1 text-sm text-gray-500">
                  <Calendar className="h-4 w-4" />
                  {tPiece("created")} {formatDateLong(piece.created_at)}
                </p>
              </div>
              <div className="text-right">
                <Badge variant="outline" className="text-lg font-mono mb-2">
                  {piece.unique_id}
                </Badge>
                <div>
                  <Badge className={statusConfig.color}>
                    <StatusIcon className="h-3 w-3 mr-1" />
                    {tStatus(`${statusConfig.label}`)}
                  </Badge>
                </div>
              </div>
            </div>
          </div>
          <div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-4 h-full">
              {/* Informations du projet */}
              <div className="flex flex-col h-full space-y-3">
                <h3 className="font-semibold text-gray-700 flex items-center gap-2">
                  <Home className="h-4 w-4" />
                  {tPiece("associatedProject")}
                </h3>
                <div className="bg-gray-100 border border-gray-200 p-4 flex-1 rounded-lg">
                  <div className="font-medium">
                    {piece.project.project_name}
                  </div>
                  <div className="text-sm mt-1">{piece.project.unique_id}</div>
                  <Button
                    onClick={() =>
                      navigate(`/project/${piece.project.unique_id}`)
                    }
                    variant="link"
                    size="sm"
                    className="h-auto p-0 mt-2"
                  >
                    {tPiece("viewProject")} →
                  </Button>
                </div>
              </div>

              {/* Informations de l'imprimante */}
              <div className="space-y-3 flex flex-col h-full">
                <h3 className="font-semibold text-gray-700 flex items-center gap-2">
                  <Home className="h-4 w-4" />
                  {tPiece("associatedMachine")}
                </h3>
                <div className="bg-gray-100 border border-gray-200 p-4 h-full rounded-lg">
                  <div className="font-medium">
                    {piece.printing_machine.machine_name}
                  </div>
                </div>
              </div>

              {/* Actions STL */}
              <div className="flex flex-col h-full space-y-3">
                <h3 className="font-semibold text-gray-700 flex items-center gap-2">
                  <Printer className="h-4 w-4" />
                  {tPiece("file3d")}
                </h3>
                <div className="bg-gray-100 border border-gray-200 p-4 h-full rounded-lg">
                  {stlExists ? (
                    <div>
                      <Button
                        onClick={() => downloadStlFile(piece.unique_id)}
                        variant="outline"
                        size="sm"
                        className="w-full border-gray-200"
                      >
                        <Printer className="h-4 w-4 mr-2" />
                        {tPiece("downloadStl")}
                      </Button>
                    </div>
                  ) : (
                    <div className="text-gray-600">{tPiece("noStlFile")}</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>


          {/* Paramètres d'impression */}
          {piece.data.length > 0 && (
            <Card>
              <CardHeader className="flex items-start justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="h-5 w-5" />
                    {tPiece('parameters')}
                  </CardTitle>
                  <CardDescription>
                    {tPiece('parametersDescription')}
                  </CardDescription>
                </div>
                <Button
                  type="button"
                  onClick={openPieceForm}
                  disabled={loading}
                  className="cursor-pointer"
                >
                  {tPiece('modif')}
                </Button>
              </CardHeader>

              {piece.data.length > 0 && (
                <CardContent className="pt-0">
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="font-medium text-sm mb-3 text-gray-700">
                      {tPrinting('parameters')}
                    </h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                      {piece.data
                        .filter((parameter) => parameter.type_name !== "BOOL")
                        .map((parameter) => (
                          <ParameterItem key={parameter.param_name} parameter={parameter} />
                      ))}
                      <div>
                        <span className="text-gray-600">{tPrinting('options')}:</span>
                        <div className="font-medium">
                          {trues.length > 0 ? trues.join(' ') : tPrinting('none')}
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              )}
            </Card>
          )}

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

          {/*Faire le choix du nom en plus au dessus */}
          {/* Nom de la pièce */}
              <div>
                <label htmlFor="piece_name" className="block text-sm font-medium mb-2">
                  {tPiece('name')} *
                </label>
                <Input
                  id="piece_name"
                  type="text"
                  placeholder={tProject('placeholder2')}
                  value={newData ? newData.piece_name :piece.piece_name}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setNewData({ ...newData, piece_name: e.target.value })
                  }
                  disabled={loading}
                  maxLength={100}
                />
              </div>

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
              {/* Boutons d'action */}
                <div>
                  <div className="flex gap-3">
                    <Button
                      type="button"
                      onClick={update}
                      disabled={
                        !newData?.piece_name.trim() ||
                        loading
                      }
                      className="gap-2"
                    >
                      <Save className="h-4 w-4" />
                      {tPiece('update')}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowPieceForm(false)}
                      disabled={loading}
                    >
                      {tApp('cancel')}
                    </Button>
                  </div>
                  {!valide && (
                    <label className="block text-sm font-medium text-red-600">{tPrinting('constraint')}</label>
                  )}
                </div>
            </DialogContent>
          </Dialog>

          {/* Message si aucun paramètre */}
          {piece.data.length == 0 && (
            <Card>
              <CardContent className="text-center py-8">
                <Settings className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <h3 className="text-lg font-semibold mb-2">{tPiece('noParameters')}</h3>
                <p className="text-gray-600">
                  {tPiece('noParametersDescription')}
                </p>
              </CardContent>
            </Card>
          )}

        {/* Aperçu 3D */}
        {stlExists && (
          <div>
            <div className="flex items-start justify-between mb-4">
              <div className="text-2xl font-semibold text-gray-900">
                {tPiece("preview3d")}
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant={controlMode === "orbit" ? "default" : "outline"}
                  className="border-gray-200"
                  size="lg"
                  onClick={() => setControlMode("orbit")}
                >
                  <Rotate3D />
                </Button>
                <Button
                  variant={controlMode === "pan" ? "default" : "outline"}
                  size="lg"
                  className="border-gray-200"
                  onClick={() => setControlMode("pan")}
                >
                  <Move></Move>
                </Button>
              </div>
            </div>
            <div>
              <div className="h-[500px] bg-gray-100 border border-gray-200 rounded-md overflow-hidden">
                <Canvas
                  camera={{ position: [80, 60, 80], fov: 45 }}
                  shadows
                  onCreated={({ gl }) => {
                    gl.toneMapping = ACESFilmicToneMapping;
                    gl.outputColorSpace =
                      (window as any).THREE?.SRGBColorSpace ??
                      gl.outputColorSpace;
                  }}
                >
                  {/* Eclairage amélioré */}
                  <ambientLight intensity={0.3} />
                  <hemisphereLight
                    intensity={0.5}
                    groundColor={0xffffff}
                    color={0xbec8ff}
                  />
                  <directionalLight
                    position={[50, 50, 50]}
                    intensity={1.2}
                    castShadow
                    shadow-mapSize-width={2048}
                    shadow-mapSize-height={2048}
                  />
                  <directionalLight position={[-40, 20, -30]} intensity={0.6} />

                  <Suspense fallback={null}>
                    {stlUrl && <STLViewer url={stlUrl} />}
                  </Suspense>
                  {/* Environnement HDRI pour des reflets doux */}
                  <Environment preset="city" />
                  <OrbitControls
                    enablePan={true}
                    enableRotate={true}
                    enableZoom={true}
                    mouseButtons={{
                      LEFT:
                        controlMode === "orbit"
                          ? MOUSE.ROTATE
                          : controlMode === "pan"
                          ? MOUSE.PAN
                          : MOUSE.DOLLY,
                      MIDDLE: MOUSE.DOLLY,
                      RIGHT: MOUSE.PAN,
                    }}
                  />
                </Canvas>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default PieceDetail;