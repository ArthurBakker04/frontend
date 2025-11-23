import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Edit, Trash2, ExternalLink, Building, MapPin, FileText, BarChart3 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getVerstrekker, deleteVerstrekker, toggleVerstrekkerStatus, getVerstrekkerStats } from '@/lib/verstrekkers';
import { removeBulletpoints } from '@/lib/utils';
import { 
  VERSTREKKER_TYPE_LABELS, 
  VERSTREKKER_TYPE_COLORS,
  GEOGRAFIE_LABELS,
  GEOGRAFIE_COLORS,
  formatCurrency
} from '@/lib/constants';

export function VerstrekkerDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('algemeen');

  const { data: verstrekker, isLoading, error } = useQuery({
    queryKey: ['verstrekker', id],
    queryFn: () => getVerstrekker(id!),
    enabled: !!id,
  });

  const { data: stats } = useQuery({
    queryKey: ['verstrekker-stats', id],
    queryFn: () => getVerstrekkerStats(id!),
    enabled: !!id,
  });

  const handleDelete = async () => {
    if (window.confirm(`Weet je zeker dat je "${verstrekker?.naam}" wilt verwijderen?`)) {
      try {
        await deleteVerstrekker(id!);
        queryClient.invalidateQueries({ queryKey: ['verstrekkers'] });
        navigate('/verstrekkers');
      } catch (error) {
        console.error('Error deleting verstrekker:', error);
        alert('Er is een fout opgetreden bij het verwijderen');
      }
    }
  };

  const handleToggleStatus = async () => {
    try {
      await toggleVerstrekkerStatus(id!);
      queryClient.invalidateQueries({ queryKey: ['verstrekker', id] });
    } catch (error) {
      console.error('Error toggling status:', error);
      alert('Er is een fout opgetreden bij het wijzigen van de status');
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="text-center py-12">
          <p className="text-gray-500">Verstrekker laden...</p>
        </div>
      </div>
    );
  }

  if (error || !verstrekker) {
    return (
      <div className="space-y-6">
        <div className="text-center py-12">
          <p className="text-red-600">Verstrekker niet gevonden</p>
          <Button 
            onClick={() => navigate('/verstrekkers')}
            className="mt-4 hover:bg-gray-100 hover:border-gray-500 hover:text-gray-800 hover:shadow-md transition-all duration-200"
          >
            Terug naar Verstrekkers
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            onClick={() => navigate('/verstrekkers')}
            className="hover:bg-gray-100 hover:border-gray-500 hover:text-gray-800 hover:shadow-md transition-all duration-200"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Terug
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{verstrekker.naam}</h1>
            <div className="flex items-center gap-2 mt-1">
              <Badge className={VERSTREKKER_TYPE_COLORS[verstrekker.verstrekker_type]}>
                {VERSTREKKER_TYPE_LABELS[verstrekker.verstrekker_type]}
              </Badge>
              <Badge 
                variant={verstrekker.actief ? "default" : "secondary"}
                className={verstrekker.actief ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}
              >
                {verstrekker.actief ? 'Actief' : 'Inactief'}
              </Badge>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => navigate(`/verstrekkers/${id}/edit`)}
            className="hover:bg-yellow-50 hover:border-yellow-300 hover:text-yellow-700 hover:shadow-md transition-all duration-200"
          >
            <Edit className="h-4 w-4 mr-2" />
            Bewerken
          </Button>
          <Button
            variant="outline"
            onClick={handleToggleStatus}
            className="hover:bg-orange-50 hover:border-orange-300 hover:text-orange-700 hover:shadow-md transition-all duration-200"
          >
            {verstrekker.actief ? 'Deactiveren' : 'Activeren'}
          </Button>
          <Button
            variant="outline"
            onClick={handleDelete}
            className="hover:bg-red-50 hover:border-red-300 hover:text-red-700 hover:shadow-md transition-all duration-200"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Verwijderen
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger 
            value="algemeen" 
            className="hover:bg-gray-100 hover:text-gray-900 transition-colors duration-200"
          >
            <Building className="h-4 w-4 mr-2" />
            Algemene Gegevens
          </TabsTrigger>
          <TabsTrigger 
            value="regelingen" 
            className="hover:bg-gray-100 hover:text-gray-900 transition-colors duration-200"
          >
            <FileText className="h-4 w-4 mr-2" />
            Regelingen
          </TabsTrigger>
          <TabsTrigger 
            value="statistieken" 
            className="hover:bg-gray-100 hover:text-gray-900 transition-colors duration-200"
          >
            <BarChart3 className="h-4 w-4 mr-2" />
            Statistieken
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Algemene Gegevens */}
        <TabsContent value="algemeen" className="space-y-6">
          {/* Basis Informatie */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building className="h-5 w-5" />
                Basis Informatie
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Naam</label>
                  <p className="text-sm text-gray-900">{verstrekker.naam}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Type</label>
                  <div className="mt-1">
                    <Badge className={VERSTREKKER_TYPE_COLORS[verstrekker.verstrekker_type]}>
                      {VERSTREKKER_TYPE_LABELS[verstrekker.verstrekker_type]}
                    </Badge>
                  </div>
                </div>
                {verstrekker.url && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Website</label>
                    <div className="mt-1">
                      <a 
                        href={verstrekker.url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-800 flex items-center gap-1"
                      >
                        <ExternalLink className="h-4 w-4" />
                        Bezoek website
                      </a>
                    </div>
                  </div>
                )}
                {verstrekker.source_url && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Bron URL</label>
                    <div className="mt-1">
                      <a 
                        href={verstrekker.source_url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-800 flex items-center gap-1"
                      >
                        <ExternalLink className="h-4 w-4" />
                        Bekijk bron
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Geografische Informatie */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Geografische Informatie
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Geografie Niveau</label>
                  <div className="mt-1">
                    <Badge variant="outline" className={GEOGRAFIE_COLORS[verstrekker.geografie_niveau]}>
                      {GEOGRAFIE_LABELS[verstrekker.geografie_niveau]}
                    </Badge>
                  </div>
                </div>
                {verstrekker.geografie_provincie && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Provincie</label>
                    <p className="text-sm text-gray-900">{verstrekker.geografie_provincie}</p>
                  </div>
                )}
                <div>
                  <label className="text-sm font-medium text-gray-500">Land</label>
                  <p className="text-sm text-gray-900">{verstrekker.geografie_land}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Beschrijving & Informatie */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Beschrijving & Informatie
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {verstrekker.beschrijving && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Beschrijving</label>
                  <p className="text-sm text-gray-900 mt-1 whitespace-pre-wrap">{removeBulletpoints(verstrekker.beschrijving)}</p>
                </div>
              )}
              {verstrekker.doelgroep && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Doelgroep</label>
                  <p className="text-sm text-gray-900 mt-1">{verstrekker.doelgroep}</p>
                </div>
              )}
              {verstrekker.contact_info && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Contact Informatie</label>
                  <p className="text-sm text-gray-900 mt-1 whitespace-pre-wrap">{verstrekker.contact_info}</p>
                </div>
              )}
              {verstrekker.opmerkingen && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Interne Opmerkingen</label>
                  <p className="text-sm text-gray-900 mt-1 whitespace-pre-wrap">{verstrekker.opmerkingen}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Metadata */}
          <Card>
            <CardHeader>
              <CardTitle>Metadata</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Aangemaakt</label>
                  <p className="text-sm text-gray-900">
                    {new Date(verstrekker.created_at).toLocaleDateString('nl-NL', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Laatste Update</label>
                  <p className="text-sm text-gray-900">
                    {new Date(verstrekker.updated_at).toLocaleDateString('nl-NL', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 2: Regelingen */}
        <TabsContent value="regelingen" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Regelingen van deze verstrekker</CardTitle>
            </CardHeader>
            <CardContent>
              {verstrekker.regelingen && verstrekker.regelingen.length > 0 ? (
                <div className="space-y-4">
                  {verstrekker.regelingen.map((regeling) => (
                    <div key={regeling.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors duration-200">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <h3 className="font-medium text-gray-900">{regeling.titel}</h3>
                          <div className="flex items-center gap-2 mt-2">
                            <Badge 
                              variant={regeling.status === 'open' ? 'default' : 'secondary'}
                              className={regeling.status === 'open' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}
                            >
                              {regeling.status}
                            </Badge>
                            {(regeling as any).bedrag_min && (regeling as any).bedrag_max && (
                              <span className="text-sm text-gray-500">
                                {formatCurrency((regeling as any).bedrag_min)} - {formatCurrency((regeling as any).bedrag_max)}
                              </span>
                            )}
                          </div>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => navigate(`/regelingen/${regeling.id}`)}
                          className="hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition-all duration-200"
                        >
                          Bekijk Regeling
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <FileText className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>Geen regelingen gevonden voor deze verstrekker</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 3: Statistieken */}
        <TabsContent value="statistieken" className="space-y-6">
          {stats ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="text-2xl font-bold text-blue-600">{stats.totaal_regelingen}</div>
                  <p className="text-sm text-gray-500">Totaal Regelingen</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="text-2xl font-bold text-green-600">{stats.actieve_regelingen}</div>
                  <p className="text-sm text-gray-500">Actieve Regelingen</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="text-2xl font-bold text-gray-600">{stats.gesloten_regelingen}</div>
                  <p className="text-sm text-gray-500">Gesloten Regelingen</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="text-2xl font-bold text-purple-600">
                    {formatCurrency(stats.totaal_budget)}
                  </div>
                  <p className="text-sm text-gray-500">Totaal Budget</p>
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-gray-500">Statistieken laden...</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
