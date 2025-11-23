import { supabase } from './supabase';
import { 
  Bedrijf, 
  BedrijfInsert, 
  BedrijfUpdate, 
  BedrijfWithRelations,
  BedrijfFilters,
  BedrijfContactpersoon,
  BedrijfContactpersoonInsert,
  BedrijfContactpersoonUpdate,
  BedrijfProject,
  BedrijfProjectInsert,
  BedrijfProjectUpdate,
  BedrijfWithProjects,
  ProjectStatusType
} from '../types/bedrijven.types';

// Get all bedrijven with optional filters
export async function getBedrijven(filters?: BedrijfFilters) {
  let query = supabase
    .schema('internal')
    .from('bedrijven')
    .select(`
      *,
      bedrijf_contactpersonen (*)
    `)
    .is('deleted_at', null)
    .order('naam', { ascending: true });

  // Apply filters
  if (filters?.status) {
    query = query.eq('status', filters.status);
  }
  if (filters?.provincie) {
    query = query.eq('provincie', filters.provincie);
  }
  if (filters?.sector) {
    query = query.ilike('sector', `%${filters.sector}%`);
  }
  if (filters?.search) {
    query = query.or(`naam.ilike.%${filters.search}%,kvk_nummer.ilike.%${filters.search}%`);
  }

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching bedrijven:', error);
    throw error;
  }
  return data as BedrijfWithRelations[];
}

// Get single bedrijf with all relations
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

  if (error) {
    console.error('Error fetching bedrijf:', error);
    throw error;
  }
  
  // Debug: Log the data to see what we're getting
  console.log('Fetched bedrijf data:', data);
  console.log('Contactpersonen from query:', data?.bedrijf_contactpersonen);
  
  return data as BedrijfWithProjects;
}

// Create new bedrijf
export async function createBedrijf(bedrijf: BedrijfInsert) {
  const { data, error } = await supabase
    .schema('internal')
    .from('bedrijven')
    .insert(bedrijf)
    .select()
    .single();

  if (error) throw error;
  return data as Bedrijf;
}

// Update bedrijf
export async function updateBedrijf(id: string, updates: BedrijfUpdate) {
  const { data, error } = await supabase
    .schema('internal')
    .from('bedrijven')
    .update({ 
      ...updates, 
      updated_at: new Date().toISOString() 
    })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data as Bedrijf;
}

// Soft delete bedrijf
export async function deleteBedrijf(id: string) {
  const { error } = await supabase
    .schema('internal')
    .from('bedrijven')
    .update({ 
      deleted_at: new Date().toISOString() 
    })
    .eq('id', id);

  if (error) throw error;
}

// Contactpersonen CRUD
export async function getContactpersonen(bedrijfId: string) {
  const { data, error } = await supabase
    .schema('internal')
    .from('bedrijf_contactpersonen')
    .select('*')
    .eq('bedrijf_id', bedrijfId)
    .order('primary_contact', { ascending: false })
    .order('naam', { ascending: true });

  if (error) throw error;
  return data as BedrijfContactpersoon[];
}

export async function createContactpersoon(data: BedrijfContactpersoonInsert) {
  const { data: result, error } = await supabase
    .schema('internal')
    .from('bedrijf_contactpersonen')
    .insert(data)
    .select()
    .single();

  if (error) throw error;
  return result as BedrijfContactpersoon;
}

export async function updateContactpersoon(id: string, updates: BedrijfContactpersoonUpdate) {
  const { data, error } = await supabase
    .schema('internal')
    .from('bedrijf_contactpersonen')
    .update({ 
      ...updates, 
      updated_at: new Date().toISOString() 
    })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data as BedrijfContactpersoon;
}

export async function deleteContactpersoon(id: string) {
  return supabase
    .schema('internal')
    .from('bedrijf_contactpersonen')
    .delete()
    .eq('id', id);
}

// Get profiles for linking (for create form)
export async function getProfiles(search?: string) {
  let query = supabase
    .schema('public')
    .from('profiles')
    .select('id, email, full_name')
    .order('email', { ascending: true });

  if (search) {
    query = query.or(`email.ilike.%${search}%,full_name.ilike.%${search}%`);
  }

  const { data, error } = await query;

  if (error) throw error;
  return data;
}

// Get intakes for a specific user (for linking)
export async function getIntakesForUser(userId: string) {
  const { data, error } = await supabase
    .schema('public')
    .from('intakes')
    .select('id, case_reference, klant_email, klant_naam, status, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data;
}

// Project CRUD functions
export async function getProjecten(bedrijfId: string, kwartaal?: string) {
  let query = (supabase
    .schema('internal') as any)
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

export async function getProject(id: string) {
  const { data, error } = await (supabase
    .schema('internal') as any)
    .from('bedrijf_projecten')
    .select('*')
    .eq('id', id)
    .single();
  
  if (error) throw error;
  return data as BedrijfProject;
}

export async function createProject(project: BedrijfProjectInsert) {
  const { data, error } = await (supabase
    .schema('internal') as any)
    .from('bedrijf_projecten')
    .insert(project)
    .select()
    .single();
  
  if (error) throw error;
  return data as BedrijfProject;
}

export async function updateProject(id: string, updates: BedrijfProjectUpdate) {
  const { data, error } = await (supabase
    .schema('internal') as any)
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

export async function deleteProject(id: string) {
  const { error } = await (supabase
    .schema('internal') as any)
    .from('bedrijf_projecten')
    .delete()
    .eq('id', id);
  
  if (error) throw error;
}

export async function copyProjectsToNewKwartaal(
  bedrijfId: string,
  fromKwartaal: string,
  toKwartaal: string
) {
  // Haal actieve projecten op
  const { data: projects, error: fetchError } = await (supabase
    .schema('internal') as any)
    .from('bedrijf_projecten')
    .select('*')
    .eq('bedrijf_id', bedrijfId)
    .eq('kwartaal', fromKwartaal)
    .in('status', ['actief', 'gepland']);
  
  if (fetchError) throw fetchError;
  if (!projects || projects.length === 0) return [];
  
  // Kopieer naar nieuw kwartaal
  const newProjects = (projects as any[]).map((p: any) => ({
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
  
  const { data, error } = await (supabase
    .schema('internal') as any)
    .from('bedrijf_projecten')
    .insert(newProjects)
    .select();
  
  if (error) throw error;
  return data as BedrijfProject[];
}
