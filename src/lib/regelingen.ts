import { supabase } from './supabase';
import { Database } from '@/types/database.types';

export type Regeling = Database['internal']['Tables']['regelingen']['Row'];
export type RegelingInsert = Database['internal']['Tables']['regelingen']['Insert'];
export type RegelingUpdate = Database['internal']['Tables']['regelingen']['Update'];

export type RegelingWithVerstrekker = Regeling & {
  verstrekker_naam?: string | null;
};

/**
 * Haal alle regelingen op met verstrekker informatie
 * Geoptimaliseerd: alleen kolommen die nodig zijn voor de lijst weergave
 */
export async function getRegelingen() {
  const { data, error, count } = await supabase
    .schema('internal')
    .from('regelingen')
    .select(`
      id,
      titel,
      samenvatting,
      regeling_type,
      status,
      openingsdatum,
      sluitingsdatum,
      verstrekker_id,
      verstrekkers!regelingen_verstrekker_id_fkey (
        naam
      )
    `, { count: 'exact' })
    .order('titel', { ascending: true })
    .limit(10000);

  if (error) {
    console.error('Error fetching regelingen:', error);
    throw error;
  }

  if (!data) {
    console.warn('No data returned from getRegelingen');
    return { regelingen: [], totalCount: 0 };
  }

  // Transform de data naar ons type
  // Haal verstrekker naam op via de join met verstrekkers tabel
  const regelingen: RegelingWithVerstrekker[] = data.map((item: any) => ({
    ...item,
    verstrekker_naam: item.verstrekkers?.naam || null,
  }));

  return { regelingen, totalCount: count ?? data.length };
}

/**
 * Haal één regeling op met verstrekker informatie
 */
export async function getRegeling(id: string) {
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
      subsidiabele_kosten,
      verstrekkers!regelingen_verstrekker_id_fkey (
        naam,
        verstrekker_type,
        url_main,
        url_source,
        provincie,
        land
      )
    `)
    .eq('id', id)
    .single();

  if (error) throw error;

  return {
    ...(data as any),
    verstrekker_naam: (data as any).verstrekkers?.naam || null,
    verstrekker: (data as any).verstrekkers,
  };
}

/**
 * Maak een nieuwe regeling
 */
export async function createRegeling(regeling: RegelingInsert) {
  const { data, error } = await supabase
    .schema('internal')
    .from('regelingen')
    .insert(regeling)
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Update een regeling
 */
export async function updateRegeling(id: string, regeling: RegelingUpdate) {
  const { data, error } = await supabase
    .schema('internal')
    .from('regelingen')
    .update({
      ...regeling,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Verwijder een regeling
 */
export async function deleteRegeling(id: string) {
  const { error } = await supabase
    .schema('internal')
    .from('regelingen')
    .delete()
    .eq('id', id);

  if (error) throw error;
}

/**
 * Haal alle verstrekkers op
 */
export async function getVerstrekkers() {
  const { data, error } = await supabase
    .schema('internal')
    .from('verstrekkers')
    .select('*')
    .order('naam', { ascending: true });

  if (error) throw error;
  return data;
}

