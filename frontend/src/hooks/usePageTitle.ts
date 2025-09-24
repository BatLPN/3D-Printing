import { useEffect } from 'react'
import { usePageContext } from '../contexts/PageContext'

export function usePageTitle(title?: string, subtitle?: string) {
  const { setPageInfo } = usePageContext()

  useEffect(() => {
    setPageInfo(title, subtitle)
    
    // Cleanup: reset to default when component unmounts
    return () => {
      setPageInfo(undefined, undefined)
    }
  }, [title, subtitle, setPageInfo])
}
