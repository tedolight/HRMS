import { cn } from '@/utils/helpers/helpers';

const paddingStyles = {
  none: '',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
};

function Card({
  children,
  className,
  padding = 'md',
  hover = false,
  onClick,
  ...props
}) {
  const Component = onClick ? 'button' : 'div';

  return (
    <Component
      onClick={onClick}
      className={cn(
        'bg-white rounded-xl border border-[#e2e8f0] shadow-sm',
        'transition-all duration-200',
        hover && 'hover:shadow-md hover:border-[#cbd5e1]',
        onClick && 'cursor-pointer text-left w-full',
        paddingStyles[padding],
        className
      )}
      {...props}
    >
      {children}
    </Component>
  );
}

function CardHeader({ children, className, ...props }) {
  return (
    <div
      className={cn(
        'pb-4 border-b border-[#e2e8f0] mb-4',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

function CardTitle({ children, className, ...props }) {
  return (
    <h3
      className={cn(
        'text-lg font-semibold text-[#0a4738]',
        className
      )}
      {...props}
    >
      {children}
    </h3>
  );
}

function CardDescription({ children, className, ...props }) {
  return (
    <p
      className={cn('text-sm text-[#5a6b7d] mt-1', className)}
      {...props}
    >
      {children}
    </p>
  );
}

function CardBody({ children, className, ...props }) {
  return (
    <div className={cn(className)} {...props}>
      {children}
    </div>
  );
}

function CardFooter({ children, className, ...props }) {
  return (
    <div
      className={cn(
        'pt-4 border-t border-[#e2e8f0] mt-4 flex items-center gap-3',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

Card.Header = CardHeader;
Card.Title = CardTitle;
Card.Description = CardDescription;
Card.Body = CardBody;
Card.Footer = CardFooter;

export default Card;
