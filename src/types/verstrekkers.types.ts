// Verstrekker types voor de admin panel
export type VerstrekkerType = 'rijk' | 'provincie' | 'gemeente' | 'waterschap' | 'eu' | 'overig';
export type GeografieNiveau = 'eu' | 'land' | 'provincie' | 'gemeente' | 'waterschap';

export interface Verstrekker {
  id: string;
  naam: string;
  beschrijving?: string | null;
  verstrekker_type: VerstrekkerType;
  url?: string | null;
  source_url?: string | null;
  geografie_niveau: GeografieNiveau;
  geografie_provincie?: string | null;
  geografie_land: string;
  doelgroep?: string | null;
  contact_info?: string | null;
  opmerkingen?: string | null;
  extra: Record<string, any>;
  actief: boolean;
  created_at: string;
  updated_at: string;
}

export type VerstrekkerInsert = Omit<Verstrekker, 'id' | 'created_at' | 'updated_at'>;
export type VerstrekkerUpdate = Partial<VerstrekkerInsert>;

// Form data
export interface VerstrekkerFormData {
  naam: string;
  beschrijving?: string;
  verstrekker_type: VerstrekkerType;
  url?: string;
  source_url?: string;
  geografie_niveau: GeografieNiveau;
  geografie_provincie?: string;
  geografie_land: string;
  doelgroep?: string;
  contact_info?: string;
  opmerkingen?: string;
  extra: Record<string, any>;
  actief: boolean;
}

// Filters
export interface VerstrekkerFilters {
  verstrekker_type?: VerstrekkerType;
  geografie_niveau?: GeografieNiveau;
  geografie_provincie?: string;
  actief?: boolean;
  search?: string;
}

// Extended types with relations
export interface VerstrekkerWithRegelingen extends Verstrekker {
  regelingen?: Array<{
    id: string;
    titel: string;
    status: string;
    openingsdatum?: string;
    sluitingsdatum?: string;
  }>;
}

// Statistics
export interface VerstrekkerStats {
  totaal_regelingen: number;
  actieve_regelingen: number;
  gesloten_regelingen: number;
  totaal_budget: number;
  gemiddelde_match_score: number;
  laatste_regeling_datum?: string;
}
