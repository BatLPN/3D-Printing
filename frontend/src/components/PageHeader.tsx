// Composant d'en-tête de page réutilisable

interface PageHeaderProps {
  title: string
  subtitle?: string
  className?: string
  rightButton?: React.ReactNode
}

export function PageHeader({ title, subtitle, className = '', rightButton }: PageHeaderProps ) {
  return (
    <div className={`flex flex-col gap-2 mb-6 ${className}`}>
      <div className="flex w-full items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
        {rightButton && (
          <div className="ml-4">{rightButton}</div>
        )}
      </div>
      {subtitle && (
        <p className="text-gray-600">{subtitle}</p>
      )}
    </div>
  );
}