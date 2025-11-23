import { 
  RechtsvormType, 
  WerknemersCategorie, 
  BedrijfsgrootteType, 
  BedrijfStatusType,
  ProjectStatusType,
  ThemaType,
} from '../types/bedrijven.types';
import { VerstrekkerType, GeografieNiveau } from '../types/verstrekkers.types';

// Nederlandse provincies
export const NL_PROVINCIES = [
  'Groningen',
  'Friesland', 
  'Drenthe',
  'Overijssel',
  'Flevoland',
  'Gelderland',
  'Utrecht',
  'Noord-Holland',
  'Zuid-Holland',
  'Zeeland',
  'Noord-Brabant',
  'Limburg'
];

// Rechtsvormen
export const RECHTSVORMEN: RechtsvormType[] = [
  'BV',
  'NV', 
  'VoF',
  'Stichting',
  'Eenmanszaak',
  'Maatschap',
  'CV'
];

// Werknemers categorieën
export const WERKNEMERS_CATEGORIEEN: WerknemersCategorie[] = [
  '1-10',
  '11-20',
  '21-50', 
  '51-100',
  '101-250',
  '251->'
];

// Bedrijfsgrootte types
export const BEDRIJFSGROOTTE_TYPES: BedrijfsgrootteType[] = [
  'startup',
  'mkb',
  'enterprise'
];

// Bedrijf status types
export const BEDRIJF_STATUS_TYPES: BedrijfStatusType[] = [
  'active',
  'inactive', 
  'churned'
];

// Banken (uit klantvragenlijst)
export const BANKEN = [
  'Rabobank',
  'ABN AMRO', 
  'ING',
  'Triodos',
  'SNS Bank',
  'ASN Bank',
  'Van Lanschot',
  'Regiobank',
  'KNAB',
  'Bunq',
  'Overig'
];

// Topsectoren (uit klantvragenlijst)
export const TOPSECTOREN = [
  'AGRI & FOOD',
  'CHEMIE',
  'CREATIEVE INDUSTRIE',
  'ENERGIE',
  'HIGH TECH SYSTEMEN EN MATERIALEN (HTSM)',
  'LIFE SCIENCES & HEALTH (LSH)',
  'LOGISTIEK',
  'TUINBOUW & UITGANGSMATERIALEN',
  'WATER'
];

// Topsector subsectoren (JSONB structuur)
export const TOPSECTOR_SUBSECTOREN = {
  'AGRI & FOOD': [
    'Landbouw',
    'Tuinbouw', 
    'Veehouderij',
    'Voedselverwerking',
    'Logistiek van voedselstromen'
  ],
  'CHEMIE': [
    'Basischemie',
    'Kunststoffen',
    'Coatings',
    'Farmaceutische chemie',
    'Duurzame chemie en biobased materials'
  ],
  'CREATIEVE INDUSTRIE': [
    'Design',
    'Media',
    'Gaming',
    'Mode',
    'Architectuur',
    'Kunst en cultuur'
  ],
  'ENERGIE': [
    'Duurzame energie (wind, zon, biomassa)',
    'Energieopslag',
    'Energiebesparing',
    'Slimme netwerken'
  ],
  'HIGH TECH SYSTEMEN EN MATERIALEN (HTSM)': [
    'Hightechmachines',
    'Materialen',
    'Nanotechnologie',
    'Ruimtevaart',
    'Automotive',
    'Halfgeleiders'
  ],
  'LIFE SCIENCES & HEALTH (LSH)': [
    'Geneesmiddelenontwikkeling',
    'Medische technologie',
    'Biotech',
    'Diagnostiek',
    'Zorginnovaties'
  ],
  'LOGISTIEK': [
    'Transport',
    'Opslag',
    'Supply chain management',
    'Distributie',
    'Havens',
    'Luchtvaart'
  ],
  'TUINBOUW & UITGANGSMATERIALEN': [
    'Glastuinbouw',
    'Zaadveredeling',
    'Bloembollen',
    'Sierteelt',
    'Duurzame productiesystemen'
  ],
  'WATER': [
    'Watertechnologie',
    'Deltatechnologie',
    'Maritieme sector',
    'Kustbescherming',
    'Drinkwaterbeheer'
  ]
};

// Branches (uit klantvragenlijst)
export const BRANCHES = [
  'LANDBOUW, BOSBOUW EN VISSERIJ',
  'WINNING VAN DELFSTOFFEN',
  'INDUSTRIE (VERWERKENDE INDUSTRIE)',
  'PRODUCTIE EN DISTRIBUTIE VAN ELEKTRICITEIT, GAS, STOOM EN GEKOELDE LUCHT',
  'WATERWINNING EN AFVALBEHEER',
  'BOUWNIJVERHEID',
  'GROOT- EN DETAILHANDEL; REPARATIE VAN AUTO\'S',
  'VERVOER EN OPSLAG',
  'HORECA',
  'INFORMATIE EN COMMUNICATIE',
  'FINANCIËLE INSTELLINGEN',
  'VERHUUR VAN EN HANDEL IN ONROEREND GOED',
  'SPECIALISTISCHE ZAKELIJKE DIENSTEN',
  'VERHUUR EN OVERIGE ZAKELIJKE DIENSTEN',
  'OPENBAAR BESTUUR EN DEFENSIE; VERPLICHTE SOCIALE VERZEKERINGEN',
  'ONDERWIJS',
  'GEZONDHEIDS- EN WELZIJNSZORG',
  'CULTUUR, SPORT EN RECREATIE',
  'OVERIGE DIENSTVERLENING',
  'HUISHOUDENS ALS WERKGEVER',
  'EXTRATERRITORIALE ORGANISATIES EN LICHAMEN'
];

// Validatie helpers
export function validateKVK(kvk: string): boolean {
  return /^\d{8}$/.test(kvk);
}

export function validatePostcode(postcode: string): boolean {
  return /^\d{4}[A-Z]{2}$/.test(postcode);
}

export function validateNLPhone(phone: string): boolean {
  // Remove all spaces and validate Dutch phone format
  const cleanPhone = phone.replace(/\s/g, '');
  return /^(06|0[1-9]\d)\d{8}$/.test(cleanPhone);
}

export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function validateWebsite(url: string): boolean {
  try {
    new URL(url.startsWith('http') ? url : `https://${url}`);
    return true;
  } catch {
    return false;
  }
}

// Format helpers
export function formatKVK(kvk: string): string {
  return kvk.replace(/(\d{2})(\d{2})(\d{2})(\d{2})/, '$1.$2.$3.$4');
}

export function formatPostcode(postcode: string): string {
  return postcode.replace(/(\d{4})([A-Z]{2})/, '$1 $2');
}

export function formatPhone(phone: string): string {
  const clean = phone.replace(/\s/g, '');
  if (clean.startsWith('06')) {
    return clean.replace(/(\d{2})(\d{4})(\d{4})/, '$1 $2 $3');
  } else if (clean.startsWith('0')) {
    return clean.replace(/(\d{3})(\d{3})(\d{4})/, '$1 $2 $3');
  }
  return phone;
}

// Status badge colors
export const STATUS_COLORS = {
  active: 'bg-green-100 text-green-800',
  inactive: 'bg-gray-100 text-gray-800', 
  churned: 'bg-red-100 text-red-800'
} as const;

// Provincie colors for badges (optional)
export const PROVINCIE_COLORS = {
  'Noord-Holland': 'bg-blue-100 text-blue-800',
  'Zuid-Holland': 'bg-orange-100 text-orange-800',
  'Utrecht': 'bg-purple-100 text-purple-800',
  'Gelderland': 'bg-green-100 text-green-800',
  'Noord-Brabant': 'bg-yellow-100 text-yellow-800',
  'Limburg': 'bg-pink-100 text-pink-800',
  'Overijssel': 'bg-indigo-100 text-indigo-800',
  'Friesland': 'bg-cyan-100 text-cyan-800',
  'Groningen': 'bg-emerald-100 text-emerald-800',
  'Drenthe': 'bg-teal-100 text-teal-800',
  'Flevoland': 'bg-lime-100 text-lime-800',
  'Zeeland': 'bg-amber-100 text-amber-800'
} as const;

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

// Verstrekker constants
export const VERSTREKKER_TYPES: VerstrekkerType[] = [
  'rijk', 'provincie', 'gemeente', 'waterschap', 'eu', 'overig'
];

export const VERSTREKKER_TYPE_LABELS = {
  rijk: 'Rijksoverheid',
  provincie: 'Provincie', 
  gemeente: 'Gemeente',
  waterschap: 'Waterschap',
  eu: 'Europese Unie',
  overig: 'Overig'
};

export const VERSTREKKER_TYPE_COLORS = {
  rijk: 'bg-blue-100 text-blue-800',
  provincie: 'bg-green-100 text-green-800',
  gemeente: 'bg-purple-100 text-purple-800',
  waterschap: 'bg-cyan-100 text-cyan-800',
  eu: 'bg-yellow-100 text-yellow-800',
  overig: 'bg-gray-100 text-gray-800'
};

export const GEOGRAFIE_NIVEAUS: GeografieNiveau[] = [
  'eu', 'land', 'provincie', 'gemeente', 'waterschap'
];

export const GEOGRAFIE_LABELS = {
  eu: 'Europees',
  land: 'Landelijk',
  provincie: 'Provinciaal', 
  gemeente: 'Gemeentelijk',
  waterschap: 'Waterschap'
};

export const GEOGRAFIE_COLORS = {
  eu: 'bg-yellow-100 text-yellow-800',
  land: 'bg-blue-100 text-blue-800',
  provincie: 'bg-green-100 text-green-800',
  gemeente: 'bg-purple-100 text-purple-800',
  waterschap: 'bg-cyan-100 text-cyan-800'
};
