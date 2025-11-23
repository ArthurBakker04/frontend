import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Pencil, Trash2, Building2, MapPin, Phone, Globe, Mail, Users, Calendar, Plus, FolderPlus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { getBedrijf, deleteBedrijf, getProjecten, createProject, updateProject, deleteProject, copyProjectsToNewKwartaal, createContactpersoon, updateContactpersoon, deleteContactpersoon, getContactpersonen } from '@/lib/bedrijven';
import { STATUS_COLORS, PROVINCIE_COLORS, PROJECT_STATUS_COLORS, THEMA_LABELS, getCurrentKwartaal, getPreviousKwartaal, getAllKwartalen, formatCurrency } from '@/lib/constants';
import { ProjectDialog } from '@/components/bedrijven/ProjectDialog';
import { ContactpersoonDialog } from '@/components/bedrijven/ContactpersoonDialog';
import { ThemaDetailsDisplay } from '@/components/bedrijven/ThemaDetailsDisplay';
import { BedrijfProject, ProjectFormData, ContactpersoonFormData } from '@/types/bedrijven.types';
import { removeBulletpoints } from '@/lib/utils';

export function BedrijfDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('algemeen');
  
  // Project state
  const [selectedKwartaal, setSelectedKwartaal] = useState(getCurrentKwartaal());
  const [showProjectDialog, setShowProjectDialog] = useState(false);
  const [editingProject, setEditingProject] = useState<BedrijfProject | undefined>();
  
  // Contactpersoon state
  const [showContactDialog, setShowContactDialog] = useState(false);
  const [editingContact, setEditingContact] = useState<any | undefined>();

  // Fetch bedrijf data
  const { data: bedrijf, isLoading, error } = useQuery({
    queryKey: ['bedrijf', id],
    queryFn: () => getBedrijf(id!),
    enabled: !!id,
  });


  // Fetch projecten for selected kwartaal
  const { data: projecten = [], isLoading: projectenLoading } = useQuery({
    queryKey: ['projecten', id, selectedKwartaal],
    queryFn: () => getProjecten(id!, selectedKwartaal),
    enabled: !!id,
  });

  // Fetch contactpersonen separately as backup
  const { data: contactpersonen = [], isLoading: contactpersonenLoading } = useQuery({
    queryKey: ['contactpersonen', id],
    queryFn: () => getContactpersonen(id!),
    enabled: !!id,
  });

  // Delete handler
  const handleDelete = async () => {
    if (window.confirm(`Weet je zeker dat je "${bedrijf?.naam}" wilt verwijderen?`)) {
      try {
        await deleteBedrijf(id!);
        navigate('/bedrijven');
      } catch (error) {
        console.error('Error deleting bedrijf:', error);
        alert('Er is een fout opgetreden bij het verwijderen van het bedrijf.');
      }
    }
  };

  // Format date helper
  const formatDate = (dateString: string | null) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('nl-NL');
  };

  // Project handlers
  const handleCreateProject = () => {
    setEditingProject(undefined);
    setShowProjectDialog(true);
  };

  const handleEditProject = (project: BedrijfProject) => {
    setEditingProject(project);
    setShowProjectDialog(true);
  };

  const handleSaveProject = async (formData: ProjectFormData) => {
    if (editingProject) {
      await updateProject(editingProject.id, {
        ...formData,
        budget: formData.budget ? parseFloat(formData.budget) : null,
        kwartaal: selectedKwartaal
      });
    } else {
      await createProject({
        ...formData,
        bedrijf_id: id!,
        budget: formData.budget ? parseFloat(formData.budget) : null,
        kwartaal: selectedKwartaal
      });
    }
    setShowProjectDialog(false);
  };

  const handleDeleteProject = async (projectId: string) => {
    if (window.confirm('Weet je zeker dat je dit project wilt verwijderen?')) {
      await deleteProject(projectId);
    }
  };

  const handleCopyFromPreviousKwartaal = async () => {
    const previousKwartaal = getPreviousKwartaal(selectedKwartaal);
    if (window.confirm(`Projecten kopiëren van ${previousKwartaal} naar ${selectedKwartaal}?`)) {
      await copyProjectsToNewKwartaal(id!, previousKwartaal, selectedKwartaal);
    }
  };

  // Contactpersoon handlers
  const handleCreateContact = () => {
    setEditingContact(undefined);
    setShowContactDialog(true);
  };

  const handleEditContact = (contact: any) => {
    setEditingContact(contact);
    setShowContactDialog(true);
  };

  const handleSaveContact = async (formData: ContactpersoonFormData) => {
    try {
      if (editingContact) {
        await updateContactpersoon(editingContact.id, formData);
      } else {
        await createContactpersoon({
          ...formData,
          bedrijf_id: id!
        });
      }
      setShowContactDialog(false);
      // Refresh both queries
      await queryClient.invalidateQueries({ queryKey: ['bedrijf', id] });
      await queryClient.invalidateQueries({ queryKey: ['contactpersonen', id] });
    } catch (error) {
      console.error('Error saving contact:', error);
      alert('Er is een fout opgetreden bij het opslaan van de contactpersoon.');
    }
  };

  const handleDeleteContact = async (contactId: string) => {
    if (window.confirm('Weet je zeker dat je deze contactpersoon wilt verwijderen?')) {
      try {
        await deleteContactpersoon(contactId);
        // Refresh both queries
        await queryClient.invalidateQueries({ queryKey: ['bedrijf', id] });
        await queryClient.invalidateQueries({ queryKey: ['contactpersonen', id] });
      } catch (error) {
        console.error('Error deleting contact:', error);
        alert('Er is een fout opgetreden bij het verwijderen van de contactpersoon.');
      }
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Laden...</h2>
          <p className="text-gray-600">Bedrijfsgegevens worden geladen.</p>
        </div>
      </div>
    );
  }

  if (error || !bedrijf) {
    return (
      <div className="space-y-6">
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Fout bij laden</h2>
          <p className="text-gray-600">Er is een fout opgetreden bij het laden van het bedrijf.</p>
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
            onClick={() => navigate('/bedrijven')}
            className="hover:bg-gray-100 hover:border-gray-500 hover:text-gray-800 hover:shadow-md transition-all duration-200"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Terug
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{bedrijf.naam}</h1>
            <div className="flex items-center gap-4 mt-2">
              <Badge 
                className={`${STATUS_COLORS[bedrijf.status as keyof typeof STATUS_COLORS] || 'bg-gray-100 text-gray-800'}`}
              >
                {bedrijf.status === 'active' ? 'Actief' : 
                 bedrijf.status === 'inactive' ? 'Inactief' : 
                 bedrijf.status === 'churned' ? 'Churned' : bedrijf.status}
              </Badge>
              {bedrijf.sector && (
                <Badge variant="outline">{bedrijf.sector}</Badge>
              )}
              {bedrijf.provincie && (
                <Badge 
                  variant="outline"
                  className={`${PROVINCIE_COLORS[bedrijf.provincie as keyof typeof PROVINCIE_COLORS] || 'bg-gray-100 text-gray-800'}`}
                >
                  {bedrijf.provincie}
                </Badge>
              )}
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={() => navigate(`/bedrijven/${id}/edit`)}
            className="hover:bg-blue-600 hover:shadow-lg transition-all duration-200"
          >
            <Pencil className="h-4 w-4 mr-2" />
            Bewerken
          </Button>
          <Button
            variant="outline"
            onClick={handleDelete}
            className="hover:bg-red-50 hover:border-red-300 hover:text-red-700 transition-all duration-200"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Verwijderen
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger 
            value="algemeen"
            className="hover:bg-gray-100 hover:text-gray-900 transition-colors duration-200"
          >
            Algemene Gegevens
          </TabsTrigger>
          <TabsTrigger 
            value="contactpersonen"
            className="hover:bg-gray-100 hover:text-gray-900 transition-colors duration-200"
          >
            Contactpersonen
          </TabsTrigger>
          <TabsTrigger 
            value="matches"
            className="hover:bg-gray-100 hover:text-gray-900 transition-colors duration-200"
          >
            Matches
          </TabsTrigger>
          <TabsTrigger 
            value="projecten"
            className="hover:bg-gray-100 hover:text-gray-900 transition-colors duration-200"
          >
            Projecten
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Algemene Gegevens */}
        <TabsContent value="algemeen" className="space-y-6">
          {/* Bedrijfsinformatie */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Bedrijfsinformatie
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Bedrijfsnaam</label>
                  <p className="text-sm text-gray-900">{bedrijf.naam}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">KVK nummer</label>
                  <p className="text-sm text-gray-900">{bedrijf.kvk_nummer}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">SBI code</label>
                  <p className="text-sm text-gray-900">{bedrijf.sbi_code || '-'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Oprichtingsdatum</label>
                  <p className="text-sm text-gray-900">{formatDate(bedrijf.oprichting_datum)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Telefoon</label>
                  <p className="text-sm text-gray-900 flex items-center gap-1">
                    <Phone className="h-4 w-4" />
                    {bedrijf.telefoon_algemeen || '-'}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Website</label>
                  <p className="text-sm text-gray-900 flex items-center gap-1">
                    <Globe className="h-4 w-4" />
                    {bedrijf.website ? (
                      <a 
                        href={bedrijf.website.startsWith('http') ? bedrijf.website : `https://${bedrijf.website}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline"
                      >
                        {bedrijf.website}
                      </a>
                    ) : '-'}
                  </p>
                </div>
              </div>
              {bedrijf.beschrijving && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Beschrijving</label>
                  <p className="text-sm text-gray-900 mt-1 whitespace-pre-wrap">{removeBulletpoints(bedrijf.beschrijving)}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Adresgegevens */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Adresgegevens
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Straat en huisnummer</label>
                  <p className="text-sm text-gray-900">
                    {bedrijf.straat && bedrijf.huisnummer 
                      ? `${bedrijf.straat} ${bedrijf.huisnummer}`
                      : '-'}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Postcode en plaats</label>
                  <p className="text-sm text-gray-900">
                    {bedrijf.postcode && bedrijf.plaats 
                      ? `${bedrijf.postcode} ${bedrijf.plaats}`
                      : '-'}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Provincie</label>
                  <p className="text-sm text-gray-900">{bedrijf.provincie || '-'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Land</label>
                  <p className="text-sm text-gray-900">{bedrijf.land || '-'}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Organisatie Structuur */}
          <Card>
            <CardHeader>
              <CardTitle>Organisatie Structuur</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Rechtsvorm</label>
                  <p className="text-sm text-gray-900">{bedrijf.rechtsvorm || '-'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Werknemers rechtspersoon</label>
                  <p className="text-sm text-gray-900">{bedrijf.werknemers_rechtspersoon || '-'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Werknemers groep</label>
                  <p className="text-sm text-gray-900">{(bedrijf as any).werknemers_groep || '-'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">MKB Status</label>
                  <p className="text-sm text-gray-900">
                    {bedrijf.mkb_status ? 'Ja' : bedrijf.mkb_status === false ? 'Nee' : '-'}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Bedrijfsgrootte</label>
                  <p className="text-sm text-gray-900">{bedrijf.bedrijfsgrootte || '-'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Omzet categorie</label>
                  <p className="text-sm text-gray-900">{bedrijf.omzet_categorie || '-'}</p>
                </div>
              </div>
              <div className="mt-4 space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-500">Verbondenheid:</span>
                  <span className="text-sm text-gray-900">
                    {(bedrijf as any).verbondenheid ? 'Ja' : (bedrijf as any).verbondenheid === false ? 'Nee' : '-'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-500">Fiscale eenheid Vpb:</span>
                  <span className="text-sm text-gray-900">
                    {(bedrijf as any).fiscale_eenheid_vpb ? 'Ja' : (bedrijf as any).fiscale_eenheid_vpb === false ? 'Nee' : '-'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-500">Erkend leerbedrijf:</span>
                  <span className="text-sm text-gray-900">
                    {(bedrijf as any).erkend_leerbedrijf ? 'Ja' : (bedrijf as any).erkend_leerbedrijf === false ? 'Nee' : '-'}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Banking & Vestigingen */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Banking & Vestigingen
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Banken</label>
                  <div className="mt-1">
                    {(bedrijf as any).banken && (bedrijf as any).banken.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {((bedrijf as any).banken as string[]).map((bank: string, index: number) => (
                          <Badge key={index} variant="secondary">{bank}</Badge>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-900">-</p>
                    )}
                  </div>
                </div>
                {(bedrijf as any).buitenlandse_vestigingen && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Buitenlandse vestigingen</label>
                    <p className="text-sm text-gray-900 mt-1">{(bedrijf as any).buitenlandse_vestigingen}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Topsectoren & Branche */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Topsectoren & Branche
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Topsectoren</label>
                  <div className="mt-1">
                    {(bedrijf as any).topsectoren && (bedrijf as any).topsectoren.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {((bedrijf as any).topsectoren as string[]).map((topsector: string, index: number) => (
                          <Badge key={index} variant="outline">{topsector}</Badge>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-900">-</p>
                    )}
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Branche</label>
                  <p className="text-sm text-gray-900">{(bedrijf as any).branche || '-'}</p>
                </div>
                {(bedrijf as any).branche_detail && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Branche detail</label>
                    <p className="text-sm text-gray-900 mt-1">{(bedrijf as any).branche_detail}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Contract & Retentie */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Contract & Retentie
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Contract einddatum</label>
                  <p className="text-sm text-gray-900">{formatDate((bedrijf as any).contract_end_date)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Data retentie tot</label>
                  <p className="text-sm text-gray-900">{formatDate((bedrijf as any).data_retention_until)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Laatste activiteit</label>
                  <p className="text-sm text-gray-900">{formatDate((bedrijf as any).laatste_activiteit)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Eigenaar Info */}
          {bedrijf.owner_profile && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="h-5 w-5" />
                  Eigenaar
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-gray-400" />
                  <span className="text-sm text-gray-900">{bedrijf.owner_profile.email}</span>
                  {bedrijf.owner_profile.full_name && (
                    <span className="text-sm text-gray-500">({bedrijf.owner_profile.full_name})</span>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Tab 2: Contactpersonen */}
        <TabsContent value="contactpersonen" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Contactpersonen
                </div>
                <Button
                  onClick={handleCreateContact}
                  className="hover:bg-green-600 hover:shadow-lg transition-all duration-200"
                >
                  Contactpersoon Toevoegen
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {contactpersonenLoading ? (
                <div className="text-center py-8">
                  <p className="text-gray-500">Contactpersonen laden...</p>
                </div>
              ) : contactpersonen && contactpersonen.length > 0 ? (
                <div className="space-y-4">
                  {contactpersonen.map((contact: any) => (
                    <div key={contact.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-medium text-gray-900">{contact.naam}</h3>
                          {contact.functie && (
                            <p className="text-sm text-gray-500">{contact.functie}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          {contact.primary_contact && (
                            <Badge variant="outline" className="bg-blue-50 text-blue-700">
                              Primair
                            </Badge>
                          )}
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleEditContact(contact)}
                            className="hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition-all duration-200"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => handleDeleteContact(contact.id)}
                            className="hover:bg-red-50 hover:border-red-300 hover:text-red-700 transition-all duration-200"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      <div className="mt-2 flex items-center gap-4 text-sm text-gray-500">
                        {contact.telefoon && (
                          <div className="flex items-center gap-1">
                            <Phone className="h-4 w-4" />
                            {contact.telefoon}
                          </div>
                        )}
                        {contact.email && (
                          <div className="flex items-center gap-1">
                            <Mail className="h-4 w-4" />
                            {contact.email}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Users className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>Geen contactpersonen toegevoegd</p>
                  <div className="text-xs text-gray-400 mt-2 space-y-1">
                    <p>Debug - Bedrijf contactpersonen: {JSON.stringify(bedrijf.contactpersonen)}</p>
                    <p>Debug - Direct contactpersonen: {JSON.stringify(contactpersonen)}</p>
                    <p>Debug - Contactpersonen count: {contactpersonen?.length || 0}</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 3: Matches (Placeholder) */}
        <TabsContent value="matches" className="space-y-6">
          <Card>
            <CardContent className="py-12 text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-2">Matches</h3>
              <p className="text-gray-500">Matches functionaliteit komt in Fase 2</p>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 4: Projecten */}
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
                    onClick={handleCreateProject}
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
          {projectenLoading ? (
            <div className="text-center py-8">
              <p className="text-gray-500">Projecten laden...</p>
            </div>
          ) : projecten.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <div className="mx-auto w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-4">
                  <FolderPlus className="h-6 w-6 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold mb-2">
                  Nog geen projecten voor {selectedKwartaal}
                </h3>
                <p className="text-muted-foreground mb-4">
                  Start met het toevoegen van projecten voor dit kwartaal
                </p>
                {selectedKwartaal === getCurrentKwartaal() && (
                  <Button onClick={handleCreateProject}>
                    <Plus className="mr-2 h-4 w-4" />
                    Eerste Project Toevoegen
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {projecten.map(project => (
                <Card key={project.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg">{project.titel}</CardTitle>
                        <div className="flex gap-2 mt-2">
                          <Badge className={PROJECT_STATUS_COLORS[project.status as keyof typeof PROJECT_STATUS_COLORS]}>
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
                        themaType={project.thema_type!}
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
                          {formatCurrency(project.budget)}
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
          )}
        </TabsContent>
      </Tabs>

      {/* Project Dialog */}
      <ProjectDialog
        bedrijfId={id!}
        project={editingProject}
        kwartaal={selectedKwartaal}
        isOpen={showProjectDialog}
        onClose={() => setShowProjectDialog(false)}
        onSave={handleSaveProject}
      />

      {/* Contactpersoon Dialog */}
      <ContactpersoonDialog
        bedrijfId={id!}
        contact={editingContact}
        isOpen={showContactDialog}
        onClose={() => setShowContactDialog(false)}
        onSave={handleSaveContact}
      />
    </div>
  );
}
