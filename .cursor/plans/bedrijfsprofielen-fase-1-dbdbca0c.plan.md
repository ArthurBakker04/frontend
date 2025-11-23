<!-- dbdbca0c-858e-4760-b5a5-b8d981a89523 e73bf306-7522-4a04-aede-b8a107363a84 -->
# Bedrijfsprofielen Fase 2: Projecten Systeem

## Architectuur Principe

Het projecten systeem volgt een **kwartaal-gebaseerde versioning** strategie waarbij bedrijven elk kwartaal hun actieve projecten en thematische activiteiten updaten. Dit is cruciaal voor het embeddings systeem in Fase 3:

- **Vast deel** (bedrijven tabel): Verandert zelden, genereert basis_embedding
- **Variabel deel** (bedrijf_projecten tabel): Updates per kwartaal, genereert projecten_embedding
- **Cost optimization**: Bij kwartaal update hoef je alleen projecten_embedding te regenereren

## Database Migraties

### 1. Creeer `internal.bedrijf_projecten` tabel

```sql
CREATE TABLE internal.bedrijf_projecten (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bedrijf_id UUID NOT NULL REFERENCES internal.bedrijven(id) ON DELETE CASCADE,
  
  -- Project basis
  titel TEXT NOT NULL,
  beschrijving TEXT,
  start_datum DATE,
  eind_datum DATE,
  status TEXT CHECK (status IN ('gepland', 'actief', 'afgerond', 'geannuleerd')),
  budget NUMERIC(12, 2),
  
  -- Classificatie (voor matching met regelingen)
  themas TEXT[], -- Hergebruik uit regelingen: ['Innovatie', 'Digitalisering', etc.]
  doelstellingen TEXT[], -- Array van tekstuele doelen
  innovatie_niveau TEXT, -- 'hoog', 'middel', 'laag'
  
  -- Thematische invulling (8 types uit klantvragenlijst)
  thema_type TEXT CHECK (thema_type IN (
    'innovatie',
    'digitalisering', 
    'internationalisering',
    'verduurzaming',
    'circulariteit',
    'personeel',
    'maatschappelijk',
    'financiering',
    'algemeen'
  )),
  
  -- Flexibele thema details (JSONB per thema type)
  thema_details JSONB,
  
  -- Kwartaal versioning (CRUCIAAL!)
  kwartaal TEXT NOT NULL, -- 'Q1-2025', 'Q2-2025', etc.
  versie INTEGER DEFAULT 1,
  
  -- Embeddings voorbereiding (Fase 3 infrastructuur)
  embedding_last_generated TIMESTAMP WITH TIME ZONE,
  embedding_status TEXT DEFAULT 'pending' CHECK (embedding_status IN ('pending', 'generating', 'completed', 'failed')),
  embedding_error TEXT,
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Ensure unique per kwartaal + versie
  UNIQUE(bedrijf_id, kwartaal, versie)
);

-- Indexes voor performance
CREATE INDEX idx_projecten_bedrijf_kwartaal ON internal.bedrijf_projecten(bedrijf_id, kwartaal);
CREATE INDEX idx_projecten_thema ON internal.bedrijf_projecten(thema_type);
CREATE INDEX idx_projecten_status ON internal.bedrijf_projecten(status);
CREATE INDEX idx_projecten_themas ON internal.bedrijf_projecten USING GIN(themas);

-- Auto-update trigger voor updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$ LANGUAGE plpgsql;

CREATE TRIGGER update_bedrijf_projecten_updated_at
  BEFORE UPDATE ON internal.bedrijf_projecten
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
```

### 2. RLS Policies

```sql
ALTER TABLE internal.bedrijf_projecten ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read projecten"
  ON internal.bedrijf_projecten FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can insert projecten"
  ON internal.bedrijf_projecten FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can update projecten"
  ON internal.bedrijf_projecten FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can delete projecten"
  ON internal.bedrijf_projecten FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );
```

## TypeScript Types

### 1. Update `src/types/bedrijven.types.ts`

```typescript
// Project types
export type ProjectStatusType = 'gepland' | 'actief' | 'afgerond' | 'geannuleerd';
export type ThemaType = 
  | 'innovatie'
  | 'digitalisering'
  | 'internationalisering'
  | 'verduurzaming'
  | 'circulariteit'
  | 'personeel'
  | 'maatschappelijk'
  | 'financiering'
  | 'algemeen';

export type InnovatieNiveauType = 'hoog' | 'middel' | 'laag';

// Samenwerkingen (gebruikt door meerdere thema types)
export type SamenwerkingType = 
  | 'mkb_nl'
  | 'groot_nl'
  | 'kennisinstelling_nl'
  | 'overheid_nl'
  | 'mkb_buitenland'
  | 'groot_buitenland'
  | 'kennisinstelling_buitenland'
  | 'rvo';

// Thema-specifieke detail types
export interface InnovatieDetails {
  type?: ('fysiek' | 'ict' | 'technisch')[];
  fase?: 'idee' | 'onderzoek' | 'prototype' | 'pilot' | 'opschaling';
  samenwerkingen?: SamenwerkingType[];
}

export interface DigitaliseringDetails {
  technologieen?: ('ai' | 'sensoren' | 'robotarmen' | 'data_analyse' | 'anders')[];
  cybersecurity?: boolean;
}

export interface InternationaliseringDetails {
  landen?: string; // Open tekstveld!
  strategie_aanwezig?: boolean;
  fase?: 'marktonderzoek' | 'beurzen' | 'demo' | 'haalbaarheidsstudie';
  samenwerkingen?: SamenwerkingType[];
}

export interface VerduurzamingDetails {
  type?: ('gebouwen' | 'wagenpark' | 'energie')[];
}

export interface CirculariteitDetails {
  type?: ('afval' | 'biobased' | 'circulair')[];
  fase?: 'idee' | 'haalbaarheid' | 'pilot' | 'uitrol';
  samenwerkingen?: SamenwerkingType[];
}

export interface PersoneelDetails {
  leerachterstand?: boolean;
  bbl_bol?: boolean;
  afstand_arbeidsmarkt?: boolean;
  strategisch_plan?: boolean;
  investering_type?: ('individueel' | 'organisatiebreed' | 'vitaliteit')[];
  verplichte_scholing?: boolean;
  samenwerkingen?: SamenwerkingType[];
}

export interface MaatschappelijkDetails {
  samenwerkingen?: SamenwerkingType[];
}

export interface FinancieringDetails {
  behoefte?: boolean;
  hoogte?: 'tot_100k' | '100k_250k' | 'boven_250k';
}

// Union type voor alle thema details
export type ThemaDetails = 
  | InnovatieDetails
  | DigitaliseringDetails
  | InternationaliseringDetails
  | VerduurzamingDetails
  | CirculariteitDetails
  | PersoneelDetails
  | MaatschappelijkDetails
  | FinancieringDetails
  | Record<string, never>; // Voor 'algemeen' type

// Main project interface
export interface BedrijfProject {
  id: string;
  bedrijf_id: string;
  titel: string;
  beschrijving?: string | null;
  start_datum?: string | null;
  eind_datum?: string | null;
  status?: ProjectStatusType | null;
  budget?: number | null;
  themas?: string[] | null;
  doelstellingen?: string[] | null;
  innovatie_niveau?: InnovatieNiveauType | null;
  thema_type?: ThemaType | null;
  thema_details?: ThemaDetails | null;
  kwartaal: string;
  versie?: number | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export type BedrijfProjectInsert = Omit<BedrijfProject, 'id' | 'created_at' | 'updated_at'>;
export type BedrijfProjectUpdate = Partial<BedrijfProjectInsert>;

// Extended bedrijf with projects
export interface BedrijfWithProjects extends BedrijfWithRelations {
  projecten?: BedrijfProject[];
}
```

### 2. Update `src/lib/constants.ts`

```typescript
// Project status types
export const PROJECT_STATUS_TYPES: ProjectStatusType[] = [
  'gepland',
  'actief',
  'afgerond',
  'geannuleerd'
];

export const PROJECT_STATUS_COLORS = {
  gepland: 'bg-blue-100 text-blue-800',
  actief: 'bg-green-100 text-green-800',
  afgerond: 'bg-gray-100 text-gray-800',
  geannuleerd: 'bg-red-100 text-red-800'
};

// Thema types (8 uit klantvragenlijst)
export const THEMA_TYPES: ThemaType[] = [
  'innovatie',
  'digitalisering',
  'internationalisering',
  'verduurzaming',
  'circulariteit',
  'personeel',
  'maatschappelijk',
  'financiering',
  'algemeen'
];

export const THEMA_LABELS = {
  innovatie: 'Innovatie & R&D',
  digitalisering: 'Digitalisering & Automatisering',
  internationalisering: 'Internationaliseren & Exporteren',
  verduurzaming: 'Verduurzaming',
  circulariteit: 'Circulariteit',
  personeel: 'Personeel & Scholing',
  maatschappelijk: 'Maatschappelijke Impact',
  financiering: 'Financiering',
  algemeen: 'Algemeen'
};

// Samenwerkingen types
export const SAMENWERKING_TYPES = {
  mkb_nl: 'MKB bedrijf NL',
  groot_nl: 'Groot bedrijf NL',
  kennisinstelling_nl: 'Kennisinstelling NL',
  overheid_nl: 'Overheid NL',
  mkb_buitenland: 'MKB bedrijf buitenland',
  groot_buitenland: 'Groot bedrijf buitenland',
  kennisinstelling_buitenland: 'Kennisinstelling buitenland',
  rvo: 'RVO/Brancheorganisatie'
};

// Innovatie specifiek
export const INNOVATIE_TYPES = ['fysiek', 'ict', 'technisch'] as const;
export const INNOVATIE_FASES = [
  'idee',
  'onderzoek',
  'prototype',
  'pilot',
  'opschaling'
] as const;

// Digitalisering specifiek
export const DIGITALISERING_TECH = [
  'ai',
  'sensoren',
  'robotarmen',
  'data_analyse',
  'anders'
] as const;

// Internationalisering specifiek
export const INTERNATIONALISERING_FASES = [
  'marktonderzoek',
  'beurzen',
  'demo',
  'haalbaarheidsstudie'
] as const;

// Verduurzaming specifiek
export const VERDUURZAMING_TYPES = [
  'gebouwen',
  'wagenpark',
  'energie'
] as const;

// Circulariteit specifiek
export const CIRCULARITEIT_TYPES = [
  'afval',
  'biobased',
  'circulair'
] as const;

export const CIRCULARITEIT_FASES = [
  'idee',
  'haalbaarheid',
  'pilot',
  'uitrol'
] as const;

// Personeel specifiek
export const PERSONEEL_INVESTERING_TYPES = [
  'individueel',
  'organisatiebreed',
  'vitaliteit'
] as const;

// Financiering specifiek
export const FINANCIERING_HOOGTE = [
  'tot_100k',
  '100k_250k',
  'boven_250k'
] as const;

export const FINANCIERING_LABELS = {
  tot_100k: 'Tot €100.000',
  '100k_250k': '€100.000 - €250.000',
  boven_250k: 'Boven €250.000'
};

// Kwartaal helpers
export function getCurrentKwartaal(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1; // 0-indexed
  const quarter = Math.ceil(month / 3);
  return `Q${quarter}-${year}`;
}

export function getNextKwartaal(currentKwartaal: string): string {
  const [q, year] = currentKwartaal.split('-');
  const quarter = parseInt(q.substring(1));
  
  if (quarter === 4) {
    return `Q1-${parseInt(year) + 1}`;
  }
  return `Q${quarter + 1}-${year}`;
}

export function getPreviousKwartaal(currentKwartaal: string): string {
  const [q, year] = currentKwartaal.split('-');
  const quarter = parseInt(q.substring(1));
  
  if (quarter === 1) {
    return `Q4-${parseInt(year) - 1}`;
  }
  return `Q${quarter - 1}-${year}`;
}

export function getAllKwartalen(startYear: number = 2024): string[] {
  const now = new Date();
  const currentYear = now.getFullYear();
  const kwartalen: string[] = [];
  
  for (let year = startYear; year <= currentYear + 1; year++) {
    for (let q = 1; q <= 4; q++) {
      kwartalen.push(`Q${q}-${year}`);
    }
  }
  
  return kwartalen;
}

// Currency formatter helper
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('nl-NL', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
}
```

## API Layer - `src/lib/bedrijven.ts` uitbreiding

Voeg toe aan bestaande bedrijven.ts:

```typescript
// Get projecten voor een specifiek bedrijf en kwartaal
export async function getProjecten(
  bedrijfId: string, 
  kwartaal?: string
) {
  let query = supabase
    .schema('internal')
    .from('bedrijf_projecten')
    .select('*')
    .eq('bedrijf_id', bedrijfId)
    .order('created_at', { ascending: false });
  
  if (kwartaal) {
    query = query.eq('kwartaal', kwartaal);
  }
  
  const { data, error } = await query;
  if (error) throw error;
  return data as BedrijfProject[];
}

// Get single project
export async function getProject(id: string) {
  const { data, error } = await supabase
    .schema('internal')
    .from('bedrijf_projecten')
    .select('*')
    .eq('id', id)
    .single();
  
  if (error) throw error;
  return data as BedrijfProject;
}

// Create project
export async function createProject(project: BedrijfProjectInsert) {
  const { data, error } = await supabase
    .schema('internal')
    .from('bedrijf_projecten')
    .insert(project)
    .select()
    .single();
  
  if (error) throw error;
  return data as BedrijfProject;
}

// Update project
export async function updateProject(id: string, updates: BedrijfProjectUpdate) {
  const { data, error } = await supabase
    .schema('internal')
    .from('bedrijf_projecten')
    .update({
      ...updates,
      updated_at: new Date().toISOString()
    })
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw error;
  return data as BedrijfProject;
}

// Delete project (hard delete)
export async function deleteProject(id: string) {
  const { error } = await supabase
    .schema('internal')
    .from('bedrijf_projecten')
    .delete()
    .eq('id', id);
  
  if (error) throw error;
}

// Kopieer projecten naar nieuw kwartaal
export async function copyProjectsToNewKwartaal(
  bedrijfId: string,
  fromKwartaal: string,
  toKwartaal: string
) {
  // Haal actieve projecten op
  const { data: projects, error: fetchError } = await supabase
    .schema('internal')
    .from('bedrijf_projecten')
    .select('*')
    .eq('bedrijf_id', bedrijfId)
    .eq('kwartaal', fromKwartaal)
    .in('status', ['actief', 'gepland']);
  
  if (fetchError) throw fetchError;
  if (!projects || projects.length === 0) return [];
  
  // Kopieer naar nieuw kwartaal
  const newProjects = projects.map(p => ({
    bedrijf_id: p.bedrijf_id,
    titel: p.titel,
    beschrijving: p.beschrijving,
    start_datum: p.start_datum,
    eind_datum: p.eind_datum,
    status: 'gepland' as ProjectStatusType,
    budget: p.budget,
    themas: p.themas,
    doelstellingen: p.doelstellingen,
    innovatie_niveau: p.innovatie_niveau,
    thema_type: p.thema_type,
    thema_details: p.thema_details,
    kwartaal: toKwartaal,
    versie: 1
  }));
  
  const { data, error } = await supabase
    .schema('internal')
    .from('bedrijf_projecten')
    .insert(newProjects)
    .select();
  
  if (error) throw error;
  return data as BedrijfProject[];
}

// Update getBedrijf om projecten mee te laden
export async function getBedrijf(id: string) {
  const { data, error } = await supabase
    .schema('internal')
    .from('bedrijven')
    .select(`
      *,
      bedrijf_contactpersonen (*),
      bedrijf_projecten (*)
    `)
    .eq('id', id)
    .is('deleted_at', null)
    .single();

  if (error) throw error;
  return data as BedrijfWithProjects;
}
```

## UI Components

### 1. Update `src/pages/bedrijven/BedrijfDetail.tsx` - Tab 4: Projecten

Vervang placeholder tab met volledige implementatie:

```typescript
// In BedrijfDetail.tsx, update TabsContent voor projecten
<TabsContent value="projecten" className="space-y-6">
  <div className="flex items-center justify-between mb-6">
    <div className="flex items-center gap-4">
      <Label htmlFor="kwartaal-select">Kwartaal:</Label>
      <select
        id="kwartaal-select"
        value={selectedKwartaal}
        onChange={(e) => setSelectedKwartaal(e.target.value)}
        className="px-3 py-2 border border-gray-300 rounded-md"
      >
        {getAllKwartalen(2024).reverse().map(kw => (
          <option key={kw} value={kw}>{kw}</option>
        ))}
      </select>
    </div>
    
    <div className="flex gap-2">
      {selectedKwartaal === getCurrentKwartaal() && (
        <>
          <Button
            variant="outline"
            onClick={handleCopyFromPreviousKwartaal}
            className="hover:bg-blue-50"
          >
            Kopieer van {getPreviousKwartaal(selectedKwartaal)}
          </Button>
          <Button
            onClick={() => setShowProjectDialog(true)}
            className="hover:bg-green-600"
          >
            <Plus className="h-4 w-4 mr-2" />
            Nieuw Project
          </Button>
        </>
      )}
    </div>
  </div>

  {/* Project Cards Grid */}
  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
    {filteredProjects.map(project => (
      <Card key={project.id}>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="text-lg">{project.titel}</CardTitle>
              <div className="flex gap-2 mt-2">
                <Badge className={PROJECT_STATUS_COLORS[project.status]}>
                  {project.status}
                </Badge>
                {project.thema_type && (
                  <Badge variant="outline">
                    {THEMA_LABELS[project.thema_type]}
                  </Badge>
                )}
              </div>
            </div>
            {selectedKwartaal === getCurrentKwartaal() && (
              <div className="flex gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleEditProject(project)}
                  title="Bewerken"
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDeleteProject(project.id)}
                  title="Verwijderen"
                >
                  <Trash2 className="h-4 w-4 text-red-600" />
                </Button>
              </div>
            )}
            {selectedKwartaal !== getCurrentKwartaal() && (
              <Badge variant="secondary" className="text-xs">
                Historisch (read-only)
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {project.beschrijving && (
            <p className="text-sm text-gray-600 line-clamp-3">
              {project.beschrijving}
            </p>
          )}
          
          {/* Thema-specifieke details renderer */}
          {project.thema_details && (
            <ThemaDetailsDisplay 
              themaType={project.thema_type}
              details={project.thema_details}
            />
          )}
          
          <div className="grid grid-cols-2 gap-2 text-sm">
            {project.start_datum && (
              <div>
                <span className="text-gray-500">Start:</span>{' '}
                {formatDate(project.start_datum)}
              </div>
            )}
            {project.eind_datum && (
              <div>
                <span className="text-gray-500">Eind:</span>{' '}
                {formatDate(project.eind_datum)}
              </div>
            )}
            {project.budget && (
              <div>
                <span className="text-gray-500">Budget:</span>{' '}
                €{project.budget.toLocaleString('nl-NL')}
              </div>
            )}
          </div>
          
          {project.themas && project.themas.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {project.themas.map((thema, idx) => (
                <Badge key={idx} variant="secondary" className="text-xs">
                  {thema}
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    ))}
  </div>

  {filteredProjects.length === 0 && (
    <Card>
      <CardContent className="py-12 text-center text-gray-500">
        Geen projecten voor {selectedKwartaal}
      </CardContent>
    </Card>
  )}
</TabsContent>
```

### 2. Create `src/components/bedrijven/ProjectDialog.tsx`

Nieuwe component voor project create/edit dialog:

```typescript
export function ProjectDialog({ 
  bedrijfId,
  project, // undefined voor create, filled voor edit
  kwartaal,
  isOpen,
  onClose,
  onSave
}: ProjectDialogProps) {
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formData, setFormData] = useState<ProjectFormData>({
    titel: project?.titel || '',
    beschrijving: project?.beschrijving || '',
    start_datum: project?.start_datum || '',
    eind_datum: project?.eind_datum || '',
    status: project?.status || 'gepland',
    budget: project?.budget?.toString() || '',
    themas: project?.themas || [],
    doelstellingen: project?.doelstellingen || [],
    innovatie_niveau: project?.innovatie_niveau || undefined,
    thema_type: project?.thema_type || undefined,
    thema_details: project?.thema_details || {}
  });
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validatie
    const validationErrors = validateProjectForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    
    setSaving(true);
    try {
      await onSave(formData);
      onClose();
    } catch (error) {
      console.error('Error saving project:', error);
      alert('Er is een fout opgetreden bij het opslaan.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {project ? 'Project Bewerken' : 'Nieuw Project'}
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basis velden */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="titel">Titel *</Label>
              <Input
                id="titel"
                value={formData.titel}
                onChange={(e) => handleChange('titel', e.target.value)}
                required
              />
            </div>
            
            <div>
              <Label htmlFor="beschrijving">Beschrijving</Label>
              <Textarea
                id="beschrijving"
                value={formData.beschrijving}
                onChange={(e) => handleChange('beschrijving', e.target.value)}
                rows={4}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="start_datum">Startdatum</Label>
                <Input
                  type="date"
                  id="start_datum"
                  value={formData.start_datum}
                  onChange={(e) => handleChange('start_datum', e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="eind_datum">Einddatum</Label>
                <Input
                  type="date"
                  id="eind_datum"
                  value={formData.eind_datum}
                  onChange={(e) => handleChange('eind_datum', e.target.value)}
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="status">Status</Label>
                <select
                  id="status"
                  value={formData.status}
                  onChange={(e) => handleChange('status', e.target.value)}
                  className="w-full px-3 py-2 border rounded-md"
                >
                  {PROJECT_STATUS_TYPES.map(status => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="budget">Budget (€)</Label>
                <Input
                  type="number"
                  id="budget"
                  value={formData.budget}
                  onChange={(e) => handleChange('budget', e.target.value)}
                  placeholder="50000"
                />
              </div>
            </div>
          </div>

          {/* Thema type selectie */}
          <div>
            <Label htmlFor="thema_type">Thema Type</Label>
            <select
              id="thema_type"
              value={formData.thema_type || ''}
              onChange={(e) => handleChange('thema_type', e.target.value)}
              className="w-full px-3 py-2 border rounded-md"
            >
              <option value="">Selecteer thema</option>
              {THEMA_TYPES.map(type => (
                <option key={type} value={type}>
                  {THEMA_LABELS[type]}
                </option>
              ))}
            </select>
          </div>

          {/* Dynamische thema details sectie */}
          {formData.thema_type && (
            <ThemaDetailsForm
              themaType={formData.thema_type}
              details={formData.thema_details}
              onChange={(details) => handleChange('thema_details', details)}
            />
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Annuleren
            </Button>
            <Button type="submit">
              {project ? 'Bijwerken' : 'Aanmaken'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// Validatie functie in ProjectDialog
function validateProjectForm(formData: ProjectFormData): Record<string, string> {
  const errors: Record<string, string> = {};
  
  if (!formData.titel.trim()) {
    errors.titel = 'Titel is verplicht';
  }
  
  // Datum validatie: start_datum < eind_datum
  if (formData.start_datum && formData.eind_datum) {
    const startDate = new Date(formData.start_datum);
    const endDate = new Date(formData.eind_datum);
    
    if (startDate > endDate) {
      errors.eind_datum = 'Einddatum moet na startdatum liggen';
    }
  }
  
  // Budget validatie
  if (formData.budget && parseFloat(formData.budget) < 0) {
    errors.budget = 'Budget moet positief zijn';
  }
  
  return errors;
}
```

### 3. Create `src/components/bedrijven/ThemaDetailsForm.tsx`

Dynamische form renderer per thema type:

```typescript
export function ThemaDetailsForm({
  themaType,
  details,
  onChange
}: ThemaDetailsFormProps) {
  switch (themaType) {
    case 'innovatie':
      return <InnovatieForm details={details} onChange={onChange} />;
    case 'digitalisering':
      return <DigitaliseringForm details={details} onChange={onChange} />;
    case 'internationalisering':
      return <InternationaliseringForm details={details} onChange={onChange} />;
    case 'verduurzaming':
      return <VerduurzamingForm details={details} onChange={onChange} />;
    case 'circulariteit':
      return <CirculariteitForm details={details} onChange={onChange} />;
    case 'personeel':
      return <PersoneelForm details={details} onChange={onChange} />;
    case 'maatschappelijk':
      return <MaatschappelijkForm details={details} onChange={onChange} />;
    case 'financiering':
      return <FinancieringForm details={details} onChange={onChange} />;
    default:
      return null;
  }
}

// Voorbeeld: InnovatieForm
function InnovatieForm({ details, onChange }: ThemaFormProps<InnovatieDetails>) {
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
                    type: checked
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
                  checked={details.samenwerkingen?.includes(key as SamenwerkingType)}
                  onCheckedChange={(checked) => {
                    const current = details.samenwerkingen || [];
                    onChange({
                      ...details,
                      samenwerkingen: checked
                        ? [...current, key as SamenwerkingType]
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

// Herhaal voor alle 8 thema types met hun specifieke velden...
```

### 4. Create `src/components/bedrijven/ThemaDetailsDisplay.tsx`

Display component voor thema details in project cards:

```typescript
export function ThemaDetailsDisplay({
  themaType,
  details
}: ThemaDetailsDisplayProps) {
  if (!details || Object.keys(details).length === 0) return null;

  switch (themaType) {
    case 'innovatie':
      return <InnovatieDisplay details={details as InnovatieDetails} />;
    case 'digitalisering':
      return <DigitaliseringDisplay details={details as DigitaliseringDetails} />;
    // ... etc voor alle types
    default:
      return null;
  }
}

// Voorbeeld: InnovatieDisplay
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
```

## Implementatie Volgorde

1. Database migrations (bedrijf_projecten tabel + RLS)
2. TypeScript types (project types + thema details interfaces)
3. Constants uitbreiding (thema types, statuses, kwartaal helpers)
4. API layer uitbreiding (CRUD voor projecten + copy functie)
5. ThemaDetailsForm component (8 sub-forms voor elk thema type)
6. ThemaDetailsDisplay component (8 display components)
7. ProjectDialog component (main dialog met dynamische thema sectie)
8. Update BedrijfDetail.tsx Tab 4 (projecten overview met kwartaal selector)
9. Testing: create project → copy to next kwartaal → edit → delete

## Testing Scenarios

1. **Basic CRUD**: Create project voor huidig kwartaal → view → edit → delete
2. **Kwartaal Copy**: Create 3 active projects → copy to next kwartaal → verify status reset
3. **Thema Details**: Test elk van de 8 thema types met hun specifieke velden
4. **Versioning**: Manually create duplicate (bedrijf_id, kwartaal, versie) → should fail
5. **Cascade Delete**: Delete bedrijf → verify all projects deleted

## Belangrijke Opmerkingen

1. **Kwartaal Workflow**: 

   - Auto-detect huidig kwartaal overal (getCurrentKwartaal())
   - Alleen huidig kwartaal is editable
   - Historische kwartalen zijn read-only
   - "Kopieer naar volgend kwartaal" dupliceert alleen actieve/geplande projecten

2. **JSONB Validatie**: 

   - Frontend validatie per thema type
   - Backend: geen strikte schema validatie (flexibiliteit)
   - Zod schemas voor form validatie

3. **Performance**: 

   - Index op (bedrijf_id, kwartaal) voor snelle queries
   - Lazy load projecten (load on tab click)
   - Pagination als meer dan 50 projecten per kwartaal

4. **UI/UX**: 

   - Card-based layout voor projecten (2 kolommen op desktop)
   - Color-coded status badges
   - Collapsible thema details
   - Confirmation dialogs voor delete en copy acties

5. **Toekomstige Fase 3 Prep**: 

   - Beschrijving veld is essentieel voor embeddings
   - Themas array matcht met regelingen.themas
   - Status tracking voor matching relevantie

## To-dos

- [ ] Creeer bedrijf_projecten tabel migratie met RLS policies
- [ ] Voeg project types toe aan bedrijven.types.ts (8 thema detail interfaces)
- [ ] Uitbreid constants.ts met thema types, statuses en kwartaal helpers
- [ ] Implementeer project CRUD functies in bedrijven.ts
- [ ] Bouw ThemaDetailsForm component met 8 sub-forms
- [ ] Bouw ThemaDetailsDisplay component met 8 display views
- [ ] Bouw ProjectDialog component (create/edit)
- [ ] Update BedrijfDetail.tsx Tab 4 met kwartaal selector en project cards
- [ ] Test complete flow: create → copy → edit → delete voor alle thema types

### To-dos

- [ ] Creëer database migrations voor bedrijven, contactpersonen tabellen en klant_matches update met RLS policies
- [ ] Update database.types.ts en creëer bedrijven.types.ts met alle benodigde interfaces
- [ ] Implementeer src/lib/bedrijven.ts met CRUD functies voor bedrijven en contactpersonen
- [ ] Creëer src/lib/constants.ts met provincies, rechtsvormen en validatie helpers
- [ ] Bouw Bedrijven.tsx lijst view met filters, table, pagination en search
- [ ] Bouw BedrijfDetail.tsx met tabs (Algemene Gegevens + Contactpersonen volledig geïmplementeerd)
- [ ] Bouw BedrijfForm.tsx voor create/edit met validatie en alle sections
- [ ] Update App.tsx routing en Sidebar.tsx met bedrijven navigatie