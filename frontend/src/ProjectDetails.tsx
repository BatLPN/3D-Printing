import { useParams, useNavigate } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Package } from "lucide-react";
import { useApi } from "@/lib/hooks/useApi";
import { getProjectDetails} from "@/lib/api";
import { formatDateShort } from "@/lib/formatters";
import { getStatusConfig } from "@/lib/status";
import { useTranslation } from "@/lib/hooks/useTranslation";
import { PageLoadingSpinner } from "@/components/LoadingSpinner";
import { PageErrorCard } from "@/components/ErrorCard";
import { usePageTitle } from "@/hooks/usePageTitle";
import type { Project } from "@/lib/types";

function ProjectDetails() {
  const { uniqueId } = useParams<{ uniqueId: string }>();
  const navigate = useNavigate();
  const { tProject, tPiece, tError, tStatus } = useTranslation();

  const {
    data: project,
    loading,
    error,
  } = useApi<Project>(() => {
    if (!uniqueId) throw new Error(tError("notFound"));
    return getProjectDetails(uniqueId);
  }, [uniqueId]);

  // Set page title dynamically based on project data
  usePageTitle(
    project
      ? tProject("details", "Détails du projet") + " " + project.project_name
      : undefined,
    project
      ? tProject("overview", "Aperçu complet du projet et de ses pièces")
      : undefined
  );

  if (loading) {
    return <PageLoadingSpinner text={`${tProject("loading")}...`} />;
  }

  if (error || !project) {
    return (
      <PageErrorCard
        message={error || tError("notFound")}
        onRetry={() => window.location.reload()}
        onHome={() => navigate("/")}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Informations du projet */}
      <div>
        <div className="flex items-start justify-between">
          <div className="flex flex-col gap-1">
            <div className="text-2xl font-semibold text-gray-900">
              {project.project_name}
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Calendar className="h-4 w-4" />
              {tProject("created")} {formatDateShort(project.created_at)}
            </div>
          </div>
          <Badge variant="outline" className="text-lg mt-1 font-mono">
            {project.unique_id}
          </Badge>
        </div>
        <div className="mt-4">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="p-8 rounded-lg bg-gray-100 border border-gray-200">
              <div className="text-2xl font-bold">
                {project.pieces?.length || 0}
              </div>
              <div className="text-sm">{tProject("totalPieces")}</div>
            </div>
            <div className="p-8 rounded-lg bg-gray-100 border border-gray-200">
              <div className="text-2xl font-bold">
                {project.pieces?.filter((p) => p.status === "completed")
                  .length || 0}
              </div>
              <div className="text-sm">{tProject("completedPieces")}</div>
            </div>
            <div className="p-8 rounded-lg bg-gray-100 border border-gray-200">
              <div className="text-2xl font-bold">
                {project.pieces?.filter(
                  (p) => p.status === "pending" || p.status === "in_progress"
                ).length || 0}
              </div>
              <div className="text-sm">{tProject("inProgressPieces")}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Liste des pièces */}
      <div>
        <div className="mb-4">
          <h2 className="text-2xl font-semibold text-gray-900">{tProject("pieces")}</h2>
          <p className="ext-sm text-gray-500">{tPiece("parametersDescription")}</p>
        </div>
        <div>
          {!project.pieces || project.pieces.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>{tProject("noPieces")}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4">
              {project.pieces.map((piece) => {
                const statusConfig = getStatusConfig(piece.status);

                return (
                  <Card
                    key={piece.id_piece}
                    className="group transition-all duration-200 cursor-pointer border drop-shadow-none"
                    onClick={() => navigate(`/piece/${piece.unique_id}`)}
                  >
                    <div className="flex">
                      {/* Image carrée à gauche */}
                      <div className="w-24 h-24 ml-6 bg-gray-200 flex items-center justify-center rounded-md">
                        <Package className="h-8 w-8 text-gray-400" />
                      </div>

                      {/* Contenu à droite */}
                      <div className="flex-1 flex flex-col">
                        <CardHeader className="pb-3">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <CardTitle className="text-xl line-clamp-2 group-hover:text-primary transition-colors mb-2">
                                {piece.piece_name}
                              </CardTitle>
                              <CardDescription className="flex items-center gap-1 text-sm">
                                <Calendar className="h-4 w-4 flex-shrink-0" />
                                <span>
                                  {tProject("created")}{" "}
                                  {formatDateShort(piece.created_at)}
                                </span>
                              </CardDescription>
                            </div>
                            <div className="flex flex-row gap-2 items-end">
                              <Badge className={statusConfig.color}>
                                {tStatus(`${statusConfig.label}`)}
                              </Badge>
                            </div>
                          </div>
                        </CardHeader>

                        <CardContent className="pt-0">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                              <span>ID: {piece.unique_id}</span>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 px-3 text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/piece/${piece.unique_id}`);
                              }}
                            >
                              {tPiece("viewDetails")}
                            </Button>
                          </div>
                        </CardContent>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ProjectDetails;
