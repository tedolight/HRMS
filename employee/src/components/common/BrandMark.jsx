import logoImg from '../../assets/logo.png';

export default function BrandMark({ className = 'w-10 h-10', alt = 'Hadiya Zone Science and Information Technology Department', ...props }) {
  return (
    <img
      src={logoImg}
      alt={alt}
      className={`rounded-full object-contain bg-white ${className}`}
      {...props}
    />
  );
}
