import { supabase } from './supabase';
import { Verstrekker, VerstrekkerInsert, VerstrekkerUpdate, VerstrekkerFilters, VerstrekkerWithRegelingen, VerstrekkerStats } from '@/types/verstrekkers.types';

// CRUD functions voor verstrekkers
export async function getVerstrekkers(filters?: VerstrekkerFilters) {
  let query = (supabase
    .schema('internal') as any)
    .from('verstrekkers')
    .select(`
      *,
      regelingen:regelingen!regelingen_verstrekker_id_fkey(id, titel, status, openingsdatum, sluitingsdatum)
    `)
    .order('naam', { ascending: true });

  if (filters) {
    if (filters.verstrekker_type) {
      query = query.eq('verstrekker_type', filters.verstrekker_type);
    }
    if (filters.geografie_niveau) {
      query = query.eq('geografie_niveau', filters.geografie_niveau);
    }
    if (filters.geografie_provincie) {
      query = query.eq('geografie_provincie', filters.geografie_provincie);
    }
    if (filters.actief !== undefined) {
      query = query.eq('actief', filters.actief);
    }
    if (filters.search) {
      query = query.or(`naam.ilike.%${filters.search}%,url_main.ilike.%${filters.search}%,url_source.ilike.%${filters.search}%`);
    }
  }

  const { data, error } = await query;
  if (error) throw error;
  return data as VerstrekkerWithRegelingen[];
}

export async function getVerstrekker(id: string) {
  const { data, error } = await (supabase
    .schema('internal') as any)
    .from('verstrekkers')
    .select(`
      *,
      regelingen:regelingen!regelingen_verstrekker_id_fkey(id, titel, status, openingsdatum, sluitingsdatum)
    `)
    .eq('id', id)
    .single();

  if (error) throw error;
  return data as VerstrekkerWithRegelingen;
}

export async function createVerstrekker(verstrekker: VerstrekkerInsert) {
  const { data, error } = await supabase
    .schema('internal')
    .from('verstrekkers')
    .insert(verstrekker)
    .select()
    .single();

  if (error) throw error;
  return data as Verstrekker;
}

export async function updateVerstrekker(id: string, updates: VerstrekkerUpdate) {
  const { data, error } = await supabase
    .schema('internal')
    .from('verstrekkers')
    .update({
      ...updates,
      updated_at: new Date().toISOString()
    })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data as Verstrekker;
}

export async function deleteVerstrekker(id: string) {
  const { error } = await supabase
    .schema('internal')
    .from('verstrekkers')
    .delete()
    .eq('id', id);

  if (error) throw error;
}

export async function toggleVerstrekkerStatus(id: string) {
  // Haal huidige status op
  const { data: current, error: fetchError } = await supabase
    .schema('internal')
    .from('verstrekkers')
    .select('actief')
    .eq('id', id)
    .single();

  if (fetchError) throw fetchError;

  // Toggle status
  const { data, error } = await supabase
    .schema('internal')
    .from('verstrekkers')
    .update({
      actief: !current.actief,
      updated_at: new Date().toISOString()
    })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data as Verstrekker;
}

// Specialized queries
export async function getVerstrekkerRegelingen(verstrekkerId: string) {
  const { data, error } = await supabase
    .schema('internal')
    .from('regelingen')
    .select(`
      id,
      external_id,
      titel,
      samenvatting,
      beschrijving,
      regeling_type,
      status,
      taal,
      regeling_lokalisatie_pagina_url,
      aanvraag_url,
      doelgroep,
      bedrijfsgrootte,
      sector,
      themas,
      activiteit_type,
      voorwaarden,
      uitsluitingen,
      samenwerkingsverband_vereist,
      beoordeling_toelichting,
      beoordelingswijze,
      cofinanciering_verplicht,
      financieel_toelichting,
      openingsdatum,
      sluitingsdatum,
      publicatiedatum,
      periodiciteit,
      contact_email,
      contact_telefoon,
      documentatie_urls,
      verstrekker_id,
      verstrekker_source_url,
      embedding_json,
      bron_tekst,
      extra,
      scraped_at,
      actief,
      created_at,
      updated_at,
      subsidiabele_kosten
    `)
    .eq('verstrekker_id', verstrekkerId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data;
}

export async function getVerstrekkerStats(verstrekkerId: string): Promise<VerstrekkerStats> {
  // Haal regelingen op voor statistieken
  const { data: regelingen, error: regelingenError } = await supabase
    .schema('internal')
    .from('regelingen')
    .select('id, status, openingsdatum, sluitingsdatum')
    .eq('verstrekker_id', verstrekkerId);

  if (regelingenError) throw regelingenError;

  // Haal match statistieken op
  const { data: matches, error: matchesError } = await supabase
    .schema('internal')
    .from('klant_matches')
    .select('match_score')
    .in('regeling_id', regelingen?.map(r => r.id) || []);

  if (matchesError) throw matchesError;

  // Bereken statistieken
  const totaal_regelingen = regelingen?.length || 0;
  const actieve_regelingen = regelingen?.filter(r => r.status === 'open').length || 0;
  const gesloten_regelingen = regelingen?.filter(r => r.status === 'gesloten').length || 0;
  
  const totaal_budget = 0; // opbrengst column niet beschikbaar

  const gemiddelde_match_score = matches?.length > 0 
    ? matches.reduce((sum, m) => sum + (m.match_score || 0), 0) / matches.length
    : 0;

  const laatste_regeling_datum = regelingen && regelingen.length > 0
    ? (regelingen as any[]).sort((a, b) => new Date((b as any).created_at || 0).getTime() - new Date((a as any).created_at || 0).getTime())[0]?.created_at
    : undefined;

  return {
    totaal_regelingen,
    actieve_regelingen,
    gesloten_regelingen,
    totaal_budget,
    gemiddelde_match_score,
    laatste_regeling_datum
  };
}
