import { supabase } from './supabase';

// Dashboard statistics interface
export interface DashboardStats {
  totaal_regelingen: number;
  actieve_regelingen: number;
  gesloten_regelingen: number;
  totaal_verstrekkers: number;
  actieve_verstrekkers: number;
  totaal_bedrijven: number;
  actieve_bedrijven: number;
  totaal_matches: number;
  pending_matches: number;
  approved_matches: number;
  rejected_matches: number;
  matches_deze_maand: number;
  nieuwe_regelingen_deze_week: number;
  succesvolle_matches_30_dagen: number;
}

// Get comprehensive dashboard statistics
export async function getDashboardStats(): Promise<DashboardStats> {
  try {
    // Run all queries in parallel for better performance
    const [
      regelingenResult,
      verstrekkersResult,
      bedrijvenResult,
      matchesResult,
      matchesDezeMaandResult,
      nieuweRegelingenResult,
      succesvolleMatchesResult,
      openRegelingenCount,
      geslotenRegelingenCount
    ] = await Promise.all([
      // Regelingen statistics - gebruik count queries voor betere performance
      supabase
        .schema('internal')
        .from('regelingen')
        .select('status', { count: 'exact', head: false })
        .eq('actief', true)
        .limit(10000),
      
      // Verstrekkers statistics
      supabase
        .schema('internal')
        .from('verstrekkers')
        .select('actief', { count: 'exact', head: false })
        .limit(10000),
      
      // Bedrijven statistics
      supabase
        .schema('internal')
        .from('bedrijven')
        .select('status', { count: 'exact', head: false })
        .is('deleted_at', null)
        .limit(10000),
      
      // Matches statistics
      supabase
        .schema('internal')
        .from('klant_matches')
        .select('status', { count: 'exact', head: false })
        .limit(10000),
      
      // Matches deze maand
      supabase
        .schema('internal')
        .from('klant_matches')
        .select('id', { count: 'exact', head: false })
        .gte('created_at', new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString())
        .limit(10000),
      
      // Nieuwe regelingen deze week
      supabase
        .schema('internal')
        .from('regelingen')
        .select('id', { count: 'exact', head: false })
        .gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString())
        .limit(10000),
      
      // Succesvolle matches laatste 30 dagen
      supabase
        .schema('internal')
        .from('klant_matches')
        .select('id', { count: 'exact', head: false })
        .eq('status', 'approved')
        .gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())
        .limit(10000),
      
      // Count queries voor status
      supabase
        .schema('internal')
        .from('regelingen')
        .select('id', { count: 'exact', head: true })
        .eq('actief', true)
        .eq('status', 'open'),
      
      supabase
        .schema('internal')
        .from('regelingen')
        .select('id', { count: 'exact', head: true })
        .eq('actief', true)
        .eq('status', 'gesloten')
    ]);

    // Check for errors
    if (regelingenResult.error) throw regelingenResult.error;
    if (verstrekkersResult.error) throw verstrekkersResult.error;
    if (bedrijvenResult.error) throw bedrijvenResult.error;
    if (matchesResult.error) throw matchesResult.error;
    if (matchesDezeMaandResult.error) throw matchesDezeMaandResult.error;
    if (nieuweRegelingenResult.error) throw nieuweRegelingenResult.error;
    if (succesvolleMatchesResult.error) throw succesvolleMatchesResult.error;
    if (openRegelingenCount.error) throw openRegelingenCount.error;
    if (geslotenRegelingenCount.error) throw geslotenRegelingenCount.error;

    const regelingen = regelingenResult.data || [];
    const verstrekkers = verstrekkersResult.data || [];
    const bedrijven = bedrijvenResult.data || [];
    const matches = matchesResult.data || [];

    // Calculate statistics - gebruik count queries voor accurate cijfers
    const totaal_regelingen = regelingenResult.count ?? regelingen.length;
    const actieve_regelingen = openRegelingenCount.count ?? regelingen.filter(r => r.status === 'open').length;
    const gesloten_regelingen = geslotenRegelingenCount.count ?? regelingen.filter(r => r.status === 'gesloten').length;

    const totaal_verstrekkers = verstrekkersResult.count ?? verstrekkers.length;
    const actieve_verstrekkers = verstrekkers.filter(v => v.actief).length;

    const totaal_bedrijven = bedrijvenResult.count ?? bedrijven.length;
    const actieve_bedrijven = bedrijven.filter(b => b.status === 'active').length;

    const totaal_matches = matchesResult.count ?? matches.length;
    const pending_matches = matches.filter(m => m.status === 'pending').length;
    const approved_matches = matches.filter(m => m.status === 'approved').length;
    const rejected_matches = matches.filter(m => m.status === 'rejected').length;

    const matches_deze_maand = matchesDezeMaandResult.count ?? (matchesDezeMaandResult.data?.length || 0);
    const nieuwe_regelingen_deze_week = nieuweRegelingenResult.count ?? (nieuweRegelingenResult.data?.length || 0);
    const succesvolle_matches_30_dagen = succesvolleMatchesResult.count ?? (succesvolleMatchesResult.data?.length || 0);

    return {
      totaal_regelingen,
      actieve_regelingen,
      gesloten_regelingen,
      totaal_verstrekkers,
      actieve_verstrekkers,
      totaal_bedrijven,
      actieve_bedrijven,
      totaal_matches,
      pending_matches,
      approved_matches,
      rejected_matches,
      matches_deze_maand,
      nieuwe_regelingen_deze_week,
      succesvolle_matches_30_dagen
    };
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    throw error;
  }
}

// Get recent activity data
export interface RecentActivity {
  id: string;
  type: 'regeling' | 'verstrekker' | 'bedrijf' | 'match';
  title: string;
  description: string;
  timestamp: string;
  status?: string;
}

export async function getRecentActivity(limit: number = 10): Promise<RecentActivity[]> {
  try {
    // Get recent regelingen
    const regelingenResult = await supabase
      .schema('internal')
      .from('regelingen')
      .select('id, titel, status, created_at')
      .eq('actief', true)
      .order('created_at', { ascending: false })
      .limit(limit);

    // Get recent verstrekkers
    const verstrekkersResult = await supabase
      .schema('internal')
      .from('verstrekkers')
      .select('id, naam, actief, created_at')
      .order('created_at', { ascending: false })
      .limit(limit);

    // Get recent bedrijven
    const bedrijvenResult = await supabase
      .schema('internal')
      .from('bedrijven')
      .select('id, naam, status, created_at')
      .is('deleted_at', null)
      .order('created_at', { ascending: false })
      .limit(limit);

    // Get recent matches
    const matchesResult = await supabase
      .schema('internal')
      .from('klant_matches')
      .select('id, status, created_at')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (regelingenResult.error) throw regelingenResult.error;
    if (verstrekkersResult.error) throw verstrekkersResult.error;
    if (bedrijvenResult.error) throw bedrijvenResult.error;
    if (matchesResult.error) throw matchesResult.error;

    const activities: RecentActivity[] = [];

    // Add regelingen
    regelingenResult.data?.forEach(regeling => {
      activities.push({
        id: regeling.id,
        type: 'regeling',
        title: regeling.titel,
        description: `Nieuwe regeling toegevoegd`,
        timestamp: regeling.created_at || new Date().toISOString(),
        status: regeling.status || 'onbekend'
      });
    });

    // Add verstrekkers
    verstrekkersResult.data?.forEach(verstrekker => {
      activities.push({
        id: verstrekker.id,
        type: 'verstrekker',
        title: verstrekker.naam,
        description: `Nieuwe verstrekker toegevoegd`,
        timestamp: verstrekker.created_at || new Date().toISOString(),
        status: verstrekker.actief ? 'actief' : 'inactief'
      });
    });

    // Add bedrijven
    bedrijvenResult.data?.forEach(bedrijf => {
      activities.push({
        id: bedrijf.id,
        type: 'bedrijf',
        title: bedrijf.naam,
        description: `Nieuw bedrijf toegevoegd`,
        timestamp: bedrijf.created_at || new Date().toISOString(),
        status: bedrijf.status || 'onbekend'
      });
    });

    // Add matches
    matchesResult.data?.forEach(match => {
      activities.push({
        id: match.id,
        type: 'match',
        title: 'Nieuwe match',
        description: `Match gemaakt`,
        timestamp: match.created_at || new Date().toISOString(),
        status: match.status || 'onbekend'
      });
    });

    // Sort by timestamp and limit
    return activities
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, limit);

  } catch (error) {
    console.error('Error fetching recent activity:', error);
    throw error;
  }
}
