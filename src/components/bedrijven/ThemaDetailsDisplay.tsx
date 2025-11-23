import { 
  ThemaType, 
  ThemaDetails, 
  InnovatieDetails, 
  DigitaliseringDetails,
  InternationaliseringDetails,
  VerduurzamingDetails,
  CirculariteitDetails,
  PersoneelDetails,
  MaatschappelijkDetails,
  FinancieringDetails
} from '../../types/bedrijven.types';
import { SAMENWERKING_TYPES, FINANCIERING_LABELS } from '../../lib/constants';

interface ThemaDetailsDisplayProps {
  themaType: ThemaType;
  details: ThemaDetails;
}

export function ThemaDetailsDisplay({ themaType, details }: ThemaDetailsDisplayProps) {
  if (!details || Object.keys(details).length === 0) return null;

  switch (themaType) {
    case 'innovatie':
      return <InnovatieDisplay details={details as InnovatieDetails} />;
    case 'digitalisering':
      return <DigitaliseringDisplay details={details as DigitaliseringDetails} />;
    case 'internationalisering':
      return <InternationaliseringDisplay details={details as InternationaliseringDetails} />;
    case 'verduurzaming':
      return <VerduurzamingDisplay details={details as VerduurzamingDetails} />;
    case 'circulariteit':
      return <CirculariteitDisplay details={details as CirculariteitDetails} />;
    case 'personeel':
      return <PersoneelDisplay details={details as PersoneelDetails} />;
    case 'maatschappelijk':
      return <MaatschappelijkDisplay details={details as MaatschappelijkDetails} />;
    case 'financiering':
      return <FinancieringDisplay details={details as FinancieringDetails} />;
    default:
      return null;
  }
}

// Innovatie Display
function InnovatieDisplay({ details }: { details: InnovatieDetails }) {
  return (
    <div className="text-sm space-y-1 bg-gray-50 p-3 rounded-md">
      {details.type && details.type.length > 0 && (
        <div>
          <span className="font-medium">Type: </span>
          {details.type.join(', ')}
        </div>
      )}
      {details.fase && (
        <div>
          <span className="font-medium">Fase: </span>
          {details.fase}
        </div>
      )}
      {details.samenwerkingen && details.samenwerkingen.length > 0 && (
        <div>
          <span className="font-medium">Samenwerkingen: </span>
          {details.samenwerkingen.map(s => SAMENWERKING_TYPES[s]).join(', ')}
        </div>
      )}
    </div>
  );
}

// Digitalisering Display
function DigitaliseringDisplay({ details }: { details: DigitaliseringDetails }) {
  return (
    <div className="text-sm space-y-1 bg-gray-50 p-3 rounded-md">
      {details.technologieen && details.technologieen.length > 0 && (
        <div>
          <span className="font-medium">Technologieën: </span>
          {details.technologieen.join(', ')}
        </div>
      )}
      {details.cybersecurity && (
        <div>
          <span className="font-medium">Cybersecurity: </span>
          Ja
        </div>
      )}
    </div>
  );
}

// Internationalisering Display
function InternationaliseringDisplay({ details }: { details: InternationaliseringDetails }) {
  return (
    <div className="text-sm space-y-1 bg-gray-50 p-3 rounded-md">
      {details.landen && (
        <div>
          <span className="font-medium">Doellanden: </span>
          {details.landen}
        </div>
      )}
      {details.strategie_aanwezig && (
        <div>
          <span className="font-medium">Strategie: </span>
          Aanwezig
        </div>
      )}
      {details.fase && (
        <div>
          <span className="font-medium">Fase: </span>
          {details.fase}
        </div>
      )}
      {details.samenwerkingen && details.samenwerkingen.length > 0 && (
        <div>
          <span className="font-medium">Samenwerkingen: </span>
          {details.samenwerkingen.map(s => SAMENWERKING_TYPES[s]).join(', ')}
        </div>
      )}
    </div>
  );
}

// Verduurzaming Display
function VerduurzamingDisplay({ details }: { details: VerduurzamingDetails }) {
  return (
    <div className="text-sm space-y-1 bg-gray-50 p-3 rounded-md">
      {details.type && details.type.length > 0 && (
        <div>
          <span className="font-medium">Type: </span>
          {details.type.join(', ')}
        </div>
      )}
    </div>
  );
}

// Circulariteit Display
function CirculariteitDisplay({ details }: { details: CirculariteitDetails }) {
  return (
    <div className="text-sm space-y-1 bg-gray-50 p-3 rounded-md">
      {details.type && details.type.length > 0 && (
        <div>
          <span className="font-medium">Type: </span>
          {details.type.join(', ')}
        </div>
      )}
      {details.fase && (
        <div>
          <span className="font-medium">Fase: </span>
          {details.fase}
        </div>
      )}
      {details.samenwerkingen && details.samenwerkingen.length > 0 && (
        <div>
          <span className="font-medium">Samenwerkingen: </span>
          {details.samenwerkingen.map(s => SAMENWERKING_TYPES[s]).join(', ')}
        </div>
      )}
    </div>
  );
}

// Personeel Display
function PersoneelDisplay({ details }: { details: PersoneelDetails }) {
  const activeFields = [];
  
  if (details.leerachterstand) activeFields.push('Leerachterstand');
  if (details.bbl_bol) activeFields.push('BBL/BOL');
  if (details.afstand_arbeidsmarkt) activeFields.push('Afstand arbeidsmarkt');
  if (details.strategisch_plan) activeFields.push('Strategisch plan');
  if (details.verplichte_scholing) activeFields.push('Verplichte scholing');
  
  return (
    <div className="text-sm space-y-1 bg-gray-50 p-3 rounded-md">
      {activeFields.length > 0 && (
        <div>
          <span className="font-medium">Focus: </span>
          {activeFields.join(', ')}
        </div>
      )}
      {details.investering_type && details.investering_type.length > 0 && (
        <div>
          <span className="font-medium">Investering: </span>
          {details.investering_type.join(', ')}
        </div>
      )}
      {details.samenwerkingen && details.samenwerkingen.length > 0 && (
        <div>
          <span className="font-medium">Samenwerkingen: </span>
          {details.samenwerkingen.map(s => SAMENWERKING_TYPES[s]).join(', ')}
        </div>
      )}
    </div>
  );
}

// Maatschappelijk Display
function MaatschappelijkDisplay({ details }: { details: MaatschappelijkDetails }) {
  return (
    <div className="text-sm space-y-1 bg-gray-50 p-3 rounded-md">
      {details.samenwerkingen && details.samenwerkingen.length > 0 && (
        <div>
          <span className="font-medium">Samenwerkingen: </span>
          {details.samenwerkingen.map(s => SAMENWERKING_TYPES[s]).join(', ')}
        </div>
      )}
    </div>
  );
}

// Financiering Display
function FinancieringDisplay({ details }: { details: FinancieringDetails }) {
  return (
    <div className="text-sm space-y-1 bg-gray-50 p-3 rounded-md">
      {details.behoefte && (
        <div>
          <span className="font-medium">Financieringsbehoefte: </span>
          Ja
        </div>
      )}
      {details.hoogte && (
        <div>
          <span className="font-medium">Hoogte: </span>
          {FINANCIERING_LABELS[details.hoogte]}
        </div>
      )}
    </div>
  );
}
