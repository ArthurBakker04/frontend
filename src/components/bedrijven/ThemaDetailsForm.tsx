import { Checkbox } from '../ui/checkbox';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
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
import {
  INNOVATIE_TYPES,
  INNOVATIE_FASES,
  DIGITALISERING_TECH,
  INTERNATIONALISERING_FASES,
  VERDUURZAMING_TYPES,
  CIRCULARITEIT_TYPES,
  CIRCULARITEIT_FASES,
  PERSONEEL_INVESTERING_TYPES,
  FINANCIERING_HOOGTE,
  FINANCIERING_LABELS,
  SAMENWERKING_TYPES
} from '../../lib/constants';

interface ThemaDetailsFormProps {
  themaType: ThemaType;
  details: ThemaDetails;
  onChange: (details: ThemaDetails) => void;
}

export function ThemaDetailsForm({ themaType, details, onChange }: ThemaDetailsFormProps) {
  switch (themaType) {
    case 'innovatie':
      return <InnovatieForm details={details as InnovatieDetails} onChange={onChange} />;
    case 'digitalisering':
      return <DigitaliseringForm details={details as DigitaliseringDetails} onChange={onChange} />;
    case 'internationalisering':
      return <InternationaliseringForm details={details as InternationaliseringDetails} onChange={onChange} />;
    case 'verduurzaming':
      return <VerduurzamingForm details={details as VerduurzamingDetails} onChange={onChange} />;
    case 'circulariteit':
      return <CirculariteitForm details={details as CirculariteitDetails} onChange={onChange} />;
    case 'personeel':
      return <PersoneelForm details={details as PersoneelDetails} onChange={onChange} />;
    case 'maatschappelijk':
      return <MaatschappelijkForm details={details as MaatschappelijkDetails} onChange={onChange} />;
    case 'financiering':
      return <FinancieringForm details={details as FinancieringDetails} onChange={onChange} />;
    default:
      return null;
  }
}

// Innovatie Form
function InnovatieForm({ details, onChange }: { details: InnovatieDetails; onChange: (details: InnovatieDetails) => void }) {
  return (
    <div className="space-y-4 p-4 border rounded-md">
      <h3 className="font-medium">Innovatie Details</h3>
      
      <div>
        <Label>Type innovatie</Label>
        <div className="space-y-2 mt-2">
          {INNOVATIE_TYPES.map(type => (
            <label key={type} className="flex items-center gap-2">
              <Checkbox
                checked={details.type?.includes(type)}
                onCheckedChange={(checked) => {
                  const currentTypes = details.type || [];
                  onChange({
                    ...details,
                    type: checked === true
                      ? [...currentTypes, type]
                      : currentTypes.filter(t => t !== type)
                  });
                }}
              />
              <span className="text-sm capitalize">{type}</span>
            </label>
          ))}
        </div>
      </div>
      
      <div>
        <Label htmlFor="fase">Fase</Label>
        <select
          id="fase"
          value={details.fase || ''}
          onChange={(e) => onChange({ ...details, fase: e.target.value as any })}
          className="w-full px-3 py-2 border rounded-md"
        >
          <option value="">Selecteer fase</option>
          {INNOVATIE_FASES.map(fase => (
            <option key={fase} value={fase}>{fase}</option>
          ))}
        </select>
      </div>
      
      <div>
        <Label>Samenwerkingen</Label>
        <div className="grid grid-cols-2 gap-2 mt-2">
          {Object.entries(SAMENWERKING_TYPES)
            .filter(([key]) => !key.includes('buitenland') && key !== 'rvo')
            .map(([key, label]) => (
              <label key={key} className="flex items-center gap-2">
                <Checkbox
                  checked={details.samenwerkingen?.includes(key as any)}
                  onCheckedChange={(checked) => {
                    const current = details.samenwerkingen || [];
                    onChange({
                      ...details,
                      samenwerkingen: checked === true
                        ? [...current, key as any]
                        : current.filter(s => s !== key)
                    });
                  }}
                />
                <span className="text-sm">{label}</span>
              </label>
            ))}
        </div>
      </div>
    </div>
  );
}

// Digitalisering Form
function DigitaliseringForm({ details, onChange }: { details: DigitaliseringDetails; onChange: (details: DigitaliseringDetails) => void }) {
  return (
    <div className="space-y-4 p-4 border rounded-md">
      <h3 className="font-medium">Digitalisering Details</h3>
      
      <div>
        <Label>Technologieën</Label>
        <div className="space-y-2 mt-2">
          {DIGITALISERING_TECH.map(tech => (
            <label key={tech} className="flex items-center gap-2">
              <Checkbox
                checked={details.technologieen?.includes(tech)}
                onCheckedChange={(checked) => {
                  const current = details.technologieen || [];
                  onChange({
                    ...details,
                    technologieen: checked === true
                      ? [...current, tech]
                      : current.filter(t => t !== tech)
                  });
                }}
              />
              <span className="text-sm capitalize">{tech}</span>
            </label>
          ))}
        </div>
      </div>
      
      <div className="flex items-center gap-2">
        <Checkbox
          checked={details.cybersecurity || false}
          onCheckedChange={(checked) => onChange({ ...details, cybersecurity: checked === true })}
        />
        <Label>Cybersecurity focus</Label>
      </div>
    </div>
  );
}

// Internationalisering Form
function InternationaliseringForm({ details, onChange }: { details: InternationaliseringDetails; onChange: (details: InternationaliseringDetails) => void }) {
  return (
    <div className="space-y-4 p-4 border rounded-md">
      <h3 className="font-medium">Internationalisering Details</h3>
      
      <div>
        <Label htmlFor="landen">Doellanden</Label>
        <Textarea
          id="landen"
          value={details.landen || ''}
          onChange={(e) => onChange({ ...details, landen: e.target.value })}
          placeholder="Bijv. Duitsland, Frankrijk, België..."
          rows={2}
        />
      </div>
      
      <div className="flex items-center gap-2">
        <Checkbox
          checked={details.strategie_aanwezig || false}
          onCheckedChange={(checked) => onChange({ ...details, strategie_aanwezig: checked === true })}
        />
        <Label>Strategie aanwezig</Label>
      </div>
      
      <div>
        <Label htmlFor="fase">Fase</Label>
        <select
          id="fase"
          value={details.fase || ''}
          onChange={(e) => onChange({ ...details, fase: e.target.value as any })}
          className="w-full px-3 py-2 border rounded-md"
        >
          <option value="">Selecteer fase</option>
          {INTERNATIONALISERING_FASES.map(fase => (
            <option key={fase} value={fase}>{fase}</option>
          ))}
        </select>
      </div>
      
      <div>
        <Label>Samenwerkingen</Label>
        <div className="grid grid-cols-2 gap-2 mt-2">
          {Object.entries(SAMENWERKING_TYPES).map(([key, label]) => (
            <label key={key} className="flex items-center gap-2">
              <Checkbox
                checked={details.samenwerkingen?.includes(key as any)}
                onCheckedChange={(checked) => {
                  const current = details.samenwerkingen || [];
                  onChange({
                    ...details,
                    samenwerkingen: checked
                      ? [...current, key as any]
                      : current.filter(s => s !== key)
                  });
                }}
              />
              <span className="text-sm">{label}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}

// Verduurzaming Form
function VerduurzamingForm({ details, onChange }: { details: VerduurzamingDetails; onChange: (details: VerduurzamingDetails) => void }) {
  return (
    <div className="space-y-4 p-4 border rounded-md">
      <h3 className="font-medium">Verduurzaming Details</h3>
      
      <div>
        <Label>Type verduurzaming</Label>
        <div className="space-y-2 mt-2">
          {VERDUURZAMING_TYPES.map(type => (
            <label key={type} className="flex items-center gap-2">
              <Checkbox
                checked={details.type?.includes(type)}
                onCheckedChange={(checked) => {
                  const current = details.type || [];
                  onChange({
                    ...details,
                    type: checked === true
                      ? [...current, type]
                      : current.filter(t => t !== type)
                  });
                }}
              />
              <span className="text-sm capitalize">{type}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}

// Circulariteit Form
function CirculariteitForm({ details, onChange }: { details: CirculariteitDetails; onChange: (details: CirculariteitDetails) => void }) {
  return (
    <div className="space-y-4 p-4 border rounded-md">
      <h3 className="font-medium">Circulariteit Details</h3>
      
      <div>
        <Label>Type circulariteit</Label>
        <div className="space-y-2 mt-2">
          {CIRCULARITEIT_TYPES.map(type => (
            <label key={type} className="flex items-center gap-2">
              <Checkbox
                checked={details.type?.includes(type)}
                onCheckedChange={(checked) => {
                  const current = details.type || [];
                  onChange({
                    ...details,
                    type: checked === true
                      ? [...current, type]
                      : current.filter(t => t !== type)
                  });
                }}
              />
              <span className="text-sm capitalize">{type}</span>
            </label>
          ))}
        </div>
      </div>
      
      <div>
        <Label htmlFor="fase">Fase</Label>
        <select
          id="fase"
          value={details.fase || ''}
          onChange={(e) => onChange({ ...details, fase: e.target.value as any })}
          className="w-full px-3 py-2 border rounded-md"
        >
          <option value="">Selecteer fase</option>
          {CIRCULARITEIT_FASES.map(fase => (
            <option key={fase} value={fase}>{fase}</option>
          ))}
        </select>
      </div>
      
      <div>
        <Label>Samenwerkingen</Label>
        <div className="grid grid-cols-2 gap-2 mt-2">
          {Object.entries(SAMENWERKING_TYPES).map(([key, label]) => (
            <label key={key} className="flex items-center gap-2">
              <Checkbox
                checked={details.samenwerkingen?.includes(key as any)}
                onCheckedChange={(checked) => {
                  const current = details.samenwerkingen || [];
                  onChange({
                    ...details,
                    samenwerkingen: checked
                      ? [...current, key as any]
                      : current.filter(s => s !== key)
                  });
                }}
              />
              <span className="text-sm">{label}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}

// Personeel Form
function PersoneelForm({ details, onChange }: { details: PersoneelDetails; onChange: (details: PersoneelDetails) => void }) {
  return (
    <div className="space-y-4 p-4 border rounded-md">
      <h3 className="font-medium">Personeel Details</h3>
      
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Checkbox
            checked={details.leerachterstand || false}
            onCheckedChange={(checked) => onChange({ ...details, leerachterstand: checked === true })}
          />
          <Label>Leerachterstand</Label>
        </div>
        
        <div className="flex items-center gap-2">
          <Checkbox
            checked={details.bbl_bol || false}
            onCheckedChange={(checked) => onChange({ ...details, bbl_bol: checked === true })}
          />
          <Label>BBL/BOL</Label>
        </div>
        
        <div className="flex items-center gap-2">
          <Checkbox
            checked={details.afstand_arbeidsmarkt || false}
            onCheckedChange={(checked) => onChange({ ...details, afstand_arbeidsmarkt: checked === true })}
          />
          <Label>Afstand arbeidsmarkt</Label>
        </div>
        
        <div className="flex items-center gap-2">
          <Checkbox
            checked={details.strategisch_plan || false}
            onCheckedChange={(checked) => onChange({ ...details, strategisch_plan: checked === true })}
          />
          <Label>Strategisch plan</Label>
        </div>
        
        <div className="flex items-center gap-2">
          <Checkbox
            checked={details.verplichte_scholing || false}
            onCheckedChange={(checked) => onChange({ ...details, verplichte_scholing: checked === true })}
          />
          <Label>Verplichte scholing</Label>
        </div>
      </div>
      
      <div>
        <Label>Investering type</Label>
        <div className="space-y-2 mt-2">
          {PERSONEEL_INVESTERING_TYPES.map(type => (
            <label key={type} className="flex items-center gap-2">
              <Checkbox
                checked={details.investering_type?.includes(type)}
                onCheckedChange={(checked) => {
                  const current = details.investering_type || [];
                  onChange({
                    ...details,
                    investering_type: checked === true
                      ? [...current, type]
                      : current.filter(t => t !== type)
                  });
                }}
              />
              <span className="text-sm capitalize">{type}</span>
            </label>
          ))}
        </div>
      </div>
      
      <div>
        <Label>Samenwerkingen</Label>
        <div className="grid grid-cols-2 gap-2 mt-2">
          {Object.entries(SAMENWERKING_TYPES).map(([key, label]) => (
            <label key={key} className="flex items-center gap-2">
              <Checkbox
                checked={details.samenwerkingen?.includes(key as any)}
                onCheckedChange={(checked) => {
                  const current = details.samenwerkingen || [];
                  onChange({
                    ...details,
                    samenwerkingen: checked
                      ? [...current, key as any]
                      : current.filter(s => s !== key)
                  });
                }}
              />
              <span className="text-sm">{label}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}

// Maatschappelijk Form
function MaatschappelijkForm({ details, onChange }: { details: MaatschappelijkDetails; onChange: (details: MaatschappelijkDetails) => void }) {
  return (
    <div className="space-y-4 p-4 border rounded-md">
      <h3 className="font-medium">Maatschappelijke Impact Details</h3>
      
      <div>
        <Label>Samenwerkingen</Label>
        <div className="grid grid-cols-2 gap-2 mt-2">
          {Object.entries(SAMENWERKING_TYPES).map(([key, label]) => (
            <label key={key} className="flex items-center gap-2">
              <Checkbox
                checked={details.samenwerkingen?.includes(key as any)}
                onCheckedChange={(checked) => {
                  const current = details.samenwerkingen || [];
                  onChange({
                    ...details,
                    samenwerkingen: checked
                      ? [...current, key as any]
                      : current.filter(s => s !== key)
                  });
                }}
              />
              <span className="text-sm">{label}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}

// Financiering Form
function FinancieringForm({ details, onChange }: { details: FinancieringDetails; onChange: (details: FinancieringDetails) => void }) {
  return (
    <div className="space-y-4 p-4 border rounded-md">
      <h3 className="font-medium">Financiering Details</h3>
      
      <div className="flex items-center gap-2">
        <Checkbox
          checked={details.behoefte || false}
          onCheckedChange={(checked) => onChange({ ...details, behoefte: checked === true })}
        />
        <Label>Financieringsbehoefte</Label>
      </div>
      
      {details.behoefte && (
        <div>
          <Label htmlFor="hoogte">Hoogte financiering</Label>
          <select
            id="hoogte"
            value={details.hoogte || ''}
            onChange={(e) => onChange({ ...details, hoogte: e.target.value as any })}
            className="w-full px-3 py-2 border rounded-md"
          >
            <option value="">Selecteer hoogte</option>
            {FINANCIERING_HOOGTE.map(hoogte => (
              <option key={hoogte} value={hoogte}>
                {FINANCIERING_LABELS[hoogte]}
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
}
