import { Home, FolderOpen, Printer, LogOut, FolderCheck} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "./components/ui/button";
import { Card, CardContent } from "./components/ui/card";
import { useSession, signOut } from "./lib/auth";
import { useTranslation } from "@/lib/hooks/useTranslation";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

function AppSidebar() {
  const navigate = useNavigate()
  const location = useLocation()
  const { data: session } = useSession()
  const { t } = useTranslation()

  const handleLogout = async () => {
    try {
      await signOut()
      navigate('/home')
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error)
    }
  }

  const navigation = [
    {
      title: t('nav.dashboard', 'Dashboard'),
      url: '/',
      icon: Home,
    },
    {
      title: t('nav.projects', 'Projets'),
      url: '/projects',
      icon: FolderOpen,
    },
    {
      title: t('nav.printers', 'Imprimantes'),
      url: '/printers',
      icon: Printer,
    },
    {
      title: t('nav.public'),
      url: '/public',
      icon: FolderCheck
    }
  ]

  return (
    <Sidebar className="!border-r-0 [&>div]:!border-r-0 [&_*]:!border-r-0">
      {/* Header avec logo et nom de l'app */}
      <SidebarHeader className="bg-gray-100">
        <div className="flex items-center gap-3 py-4 px-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <span className="text-lg font-bold">P</span>
          </div>
          <div className="flex flex-col">
            <h1 className="text-xl font-semibold text-sidebar-foreground">PrintID</h1>
          </div>
        </div>
      </SidebarHeader>

      {/* Navigation principale */}
      <SidebarContent className="bg-gray-100 px-3">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="gap-2">
              {navigation.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={location.pathname === item.url}
                    tooltip={item.title}
                    size="lg"
                    className={
                      location.pathname === item.url
                        ? "bg-gray-50 border border-gray-200 text-gray-900 hover:bg-white hover:text-gray-900 py-3 px-4 h-auto shadow-sm"
                        : "text-gray-700 hover:bg-white/50 hover:text-gray-900 py-3 px-4 h-auto"
                    }
                  >
                    <button onClick={() => navigate(item.url)}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </button>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* Footer avec informations utilisateur */}
      <SidebarFooter className="bg-gray-100">
        {session?.user && (
          <div className="py-3 px-3">
            <Card className="bg-gray-50 border-gray-200">
              <CardContent>
                <div className="flex items-center gap-3">
                  {/* Avatar rond */}
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                      <span className="text-white font-semibold text-sm">
                        {(session.user.name || session.user.email)?.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  </div>
                  
                  {/* Nom et email */}
                  <div className="flex-1 min-w-0">
                    <h2 className="text-base font-medium text-gray-900 truncate">
                      {session.user.name || session.user.email}
                    </h2>
                    <p className="text-xs text-gray-500 truncate">
                      {session.user.email}
                    </p>
                  </div>
                  
                  {/* Bouton logout en haut à droite */}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleLogout}
                      className="h-8 w-8 p-0 text-gray-500 hover:text-red-500 hover:bg-red-500/10"
                      title={t('auth.signOut', 'Se déconnecter')}
                    >
                      <LogOut className="h-4 w-4" />
                    </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </SidebarFooter>
    </Sidebar>
  )
}

export default AppSidebar;
