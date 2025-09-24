import { Outlet } from 'react-router-dom'
import { PageTemplate } from './components/PageTemplate'
import { PageProvider, usePageContext } from './contexts/PageContext'

function LayoutContent() {
  const { title, subtitle } = usePageContext()
  
  return (
    <PageTemplate title={title} subtitle={subtitle}>
      <Outlet />
    </PageTemplate>
  )
}

export function Layout() {
  return (
    <PageProvider>
      <LayoutContent />
    </PageProvider>
  )
}

export default Layout
