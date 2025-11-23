import { Database } from './database.types';

// Type aliases for better readability
export type Bedrijf = Database['internal']['Tables']['bedrijven']['Row'];
export type BedrijfInsert = Database['internal']['Tables']['bedrijven']['Insert'];
export type BedrijfUpdate = Database['internal']['Tables']['bedrijven']['Update'];

export type BedrijfContactpersoon = Database['internal']['Tables']['bedrijf_contactpersonen']['Row'];
export type BedrijfContactpersoonInsert = Database['internal']['Tables']['bedrijf_contactpersonen']['Insert'];
export type BedrijfContactpersoonUpdate = Database['internal']['Tables']['bedrijf_contactpersonen']['Update'];

// Custom types for form validation and UI
export type RechtsvormType = 'BV' | 'NV' | 'VoF' | 'Stichting' | 'Eenmanszaak' | 'Maatschap' | 'CV';
export type WerknemersCategorie = '1-10' | '11-20' | '21-50' | '51-100' | '101-250' | '251->';
export type BedrijfsgrootteType = 'startup' | 'mkb' | 'enterprise';
export type BedrijfStatusType = 'active' | 'inactive' | 'churned';

// Extended types with relations
export interface BedrijfWithRelations extends Bedrijf {
  contactpersonen?: BedrijfContactpersoon[];
  owner_profile?: {
    email: string | null;
    full_name: string | null;
  };
  created_by_profile?: {
    email: string | null;
    full_name: string | null;
  };
}

// Filter types for API
export interface BedrijfFilters {
  status?: string;
  provincie?: string;
  sector?: string;
  search?: string;
}

// Form data types
export interface BedrijfFormData {
  naam: string;
  kvk_nummer: string;
  sbi_code?: string;
  oprichting_datum?: string;
  beschrijving?: string;
  telefoon_algemeen?: string;
  website?: string;
  straat?: string;
  huisnummer?: string;
  postcode?: string;
  plaats?: string;
  provincie?: string;
  land?: string;
  rechtsvorm?: RechtsvormType;
  werknemers_rechtspersoon?: WerknemersCategorie;
  werknemers_groep?: WerknemersCategorie;
  mkb_status?: boolean;
  verbondenheid?: boolean;
  fiscale_eenheid_vpb?: boolean;
  erkend_leerbedrijf?: boolean;
  buitenlandse_vestigingen?: string;
  banken?: string[];
  topsectoren?: string[];
  topsector_details?: Record<string, any>;
  branche?: string;
  branche_detail?: string;
  sector?: string;
  bedrijfsgrootte?: BedrijfsgrootteType;
  omzet_categorie?: string;
  status?: BedrijfStatusType;
  contract_end_date?: string;
  data_retention_until?: string;
  owner_user_id?: string;
}

export interface ContactpersoonFormData {
  naam: string;
  functie?: string;
  telefoon?: string;
  email?: string;
  primary_contact: boolean;
}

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

// Project form data
export interface ProjectFormData {
  titel: string;
  beschrijving?: string;
  start_datum?: string;
  eind_datum?: string;
  status: ProjectStatusType;
  budget?: string;
  themas?: string[];
  doelstellingen?: string[];
  innovatie_niveau?: InnovatieNiveauType;
  thema_type?: ThemaType;
  thema_details?: ThemaDetails;
}
