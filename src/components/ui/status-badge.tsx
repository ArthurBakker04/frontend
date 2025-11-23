import { Badge } from '@/components/ui/badge';

type StatusBadgeProps = {
  openingsdatum: string | null;
  sluitingsdatum: string | null;
  status?: string | null;
};

export function StatusBadge({ status }: StatusBadgeProps) {
  // Gebruik alleen database status, geen datum-gebaseerde logica
  let badgeText = 'Onbekend';
  let badgeVariant: 'default' | 'secondary' | 'destructive' | 'outline' = 'outline';
  
  if (status) {
    switch (status.toLowerCase()) {
      case 'open':
        badgeText = 'Open';
        badgeVariant = 'default';
        break;
      case 'gesloten':
        badgeText = 'Gesloten';
        badgeVariant = 'destructive';
        break;
      case 'tijdelijk gesloten':
        badgeText = 'Tijdelijk gesloten';
        badgeVariant = 'secondary';
        break;
      case 'concept':
        badgeText = 'Concept';
        badgeVariant = 'outline';
        break;
      default:
        badgeText = status;
        badgeVariant = 'outline';
    }
  }
  
  // Custom styling voor verschillende statussen
  const customClass = badgeText === 'Open' ? 'bg-green-100 text-green-800 hover:bg-green-100' : '';
  const tijdelijkClass = badgeText === 'Tijdelijk gesloten' ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-100' : '';
  const conceptClass = badgeText === 'Concept' ? 'bg-gray-100 text-gray-800 hover:bg-gray-100' : '';
  
  return (
    <Badge variant={badgeVariant} className={`${customClass} ${tijdelijkClass} ${conceptClass}`}>
      {badgeText}
    </Badge>
  );
}

