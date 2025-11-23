import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { getRegeling, createRegeling, updateRegeling, getVerstrekkers } from '@/lib/regelingen';
import { ArrowLeft, Save } from 'lucide-react';

type FormData = {
  titel: string;
  samenvatting: string;
  beschrijving: string;
  regeling_type: string;
  status: string;
  taal: string;
  regeling_lokalisatie_pagina_url: string;
  aanvraag_url: string;
  doelgroep: string;
  bedrijfsgrootte: string;
  sector: string;
  themas: string;
  activiteit_type: string;
  voorwaarden: string;
  uitsluitingen: string;
  samenwerkingsverband_vereist: boolean;
  beoordeling_toelichting: string;
  beoordelingswijze: string;
  bedrag_min: string;
  bedrag_max: string;
  budget_totaal: string;
  cofinanciering_verplicht: boolean;
  financieel_toelichting: string;
  openingsdatum: string;
  sluitingsdatum: string;
  publicatiedatum: string;
  periodiciteit: string;
  contact_email: string;
  contact_telefoon: string;
  verstrekker_id: string;
};

export function RegelingForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditMode = id !== 'new';
  
  const [loading, setLoading] = useState(false);
  const [verstrekkers, setVerstrekkers] = useState<any[]>([]);
  const [formData, setFormData] = useState<FormData>({
    titel: '',
    samenvatting: '',
    beschrijving: '',
    regeling_type: 'subsidie',
    status: 'open',
    taal: 'nl',
    regeling_lokalisatie_pagina_url: '',
    aanvraag_url: '',
    doelgroep: '',
    bedrijfsgrootte: 'alle',
    sector: '',
    themas: '',
    activiteit_type: '',
    voorwaarden: '',
    uitsluitingen: '',
    samenwerkingsverband_vereist: false,
    beoordeling_toelichting: '',
    beoordelingswijze: '',
    bedrag_min: '',
    bedrag_max: '',
    budget_totaal: '',
    cofinanciering_verplicht: false,
    financieel_toelichting: '',
    openingsdatum: '',
    sluitingsdatum: '',
    publicatiedatum: '',
    periodiciteit: '',
    contact_email: '',
    contact_telefoon: '',
    verstrekker_id: '',
  });

  useEffect(() => {
    loadVerstrekkers();
    if (isEditMode && id) {
      loadRegeling();
    }
  }, [id]);

  const loadVerstrekkers = async () => {
    try {
      const data = await getVerstrekkers();
      setVerstrekkers(data);
    } catch (error) {
      console.error('Error loading verstrekkers:', error);
    }
  };

  const loadRegeling = async () => {
    if (!id) return;
    
    try {
      setLoading(true);
      const data = await getRegeling(id);
      
      // Convert arrays to comma-separated strings for form
      setFormData({
        titel: data.titel || '',
        samenvatting: data.samenvatting || '',
        beschrijving: data.beschrijving || '',
        regeling_type: data.regeling_type || 'subsidie',
        status: data.status || 'open',
        taal: data.taal || 'nl',
        regeling_lokalisatie_pagina_url: data.regeling_lokalisatie_pagina_url || '',
        aanvraag_url: data.aanvraag_url || '',
        doelgroep: data.doelgroep || '',
        bedrijfsgrootte: data.bedrijfsgrootte || 'alle',
        sector: data.sector?.join(', ') || '',
        themas: data.themas?.join(', ') || '',
        activiteit_type: data.activiteit_type?.join(', ') || '',
        voorwaarden: data.voorwaarden?.join('\n') || '',
        uitsluitingen: data.uitsluitingen?.join('\n') || '',
        samenwerkingsverband_vereist: data.samenwerkingsverband_vereist || false,
        beoordeling_toelichting: data.beoordeling_toelichting || '',
        beoordelingswijze: data.beoordelingswijze || '',
        bedrag_min: data.bedrag_min || '',
        bedrag_max: data.bedrag_max || '',
        budget_totaal: data.budget_totaal || '',
        cofinanciering_verplicht: data.cofinanciering_verplicht || false,
        financieel_toelichting: data.financieel_toelichting || '',
        openingsdatum: data.openingsdatum ? data.openingsdatum.split('T')[0] : '',
        sluitingsdatum: data.sluitingsdatum ? data.sluitingsdatum.split('T')[0] : '',
        publicatiedatum: data.publicatiedatum ? data.publicatiedatum.split('T')[0] : '',
        periodiciteit: data.periodiciteit || '',
        contact_email: data.contact_email || '',
        contact_telefoon: data.contact_telefoon || '',
        verstrekker_id: data.verstrekker_id || '',
      });
    } catch (error) {
      console.error('Error loading regeling:', error);
      alert('Fout bij laden van regeling');
      navigate('/regelingen');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      
      // Convert comma-separated strings to arrays
      const submitData: any = {
        ...formData,
        sector: formData.sector ? formData.sector.split(',').map(s => s.trim()).filter(Boolean) : null,
        themas: formData.themas ? formData.themas.split(',').map(s => s.trim()).filter(Boolean) : null,
        activiteit_type: formData.activiteit_type ? formData.activiteit_type.split(',').map(s => s.trim()).filter(Boolean) : null,
        voorwaarden: formData.voorwaarden ? formData.voorwaarden.split('\n').map(s => s.trim()).filter(Boolean) : null,
        uitsluitingen: formData.uitsluitingen ? formData.uitsluitingen.split('\n').map(s => s.trim()).filter(Boolean) : null,
        verstrekker_id: formData.verstrekker_id || null,
        openingsdatum: formData.openingsdatum || null,
        sluitingsdatum: formData.sluitingsdatum || null,
        publicatiedatum: formData.publicatiedatum || null,
        bedrag_min: formData.bedrag_min || null,
        bedrag_max: formData.bedrag_max || null,
        budget_totaal: formData.budget_totaal || null,
      };

      if (isEditMode && id) {
        await updateRegeling(id, submitData);
        alert('Regeling succesvol bijgewerkt!');
        navigate(`/regelingen/${id}`);
      } else {
        const created = await createRegeling(submitData);
        alert('Regeling succesvol aangemaakt!');
        navigate(`/regelingen/${created.id}`);
      }
    } catch (error) {
      console.error('Error saving regeling:', error);
      alert('Fout bij opslaan van regeling');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: keyof FormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button 
          variant="outline" 
          onClick={() => navigate('/regelingen')}
          className="hover:bg-gray-100 hover:border-gray-500 hover:text-gray-800 hover:shadow-md transition-all duration-200"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Terug
        </Button>
        <h1 className="text-3xl font-bold text-gray-900">
          {isEditMode ? 'Regeling Bewerken' : 'Nieuwe Regeling'}
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basis Informatie */}
        <Card>
          <CardHeader>
            <CardTitle>Basis Informatie</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Titel *
              </label>
              <input
                type="text"
                required
                value={formData.titel}
                onChange={(e) => handleChange('titel', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Samenvatting
              </label>
              <textarea
                value={formData.samenvatting}
                onChange={(e) => handleChange('samenvatting', e.target.value)}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Beschrijving
              </label>
              <textarea
                value={formData.beschrijving}
                onChange={(e) => handleChange('beschrijving', e.target.value)}
                rows={6}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Type
                </label>
                <select
                  value={formData.regeling_type}
                  onChange={(e) => handleChange('regeling_type', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="subsidie">Subsidie</option>
                  <option value="lening">Lening</option>
                  <option value="garantie">Garantie</option>
                  <option value="fiscaal">Fiscaal</option>
                  <option value="overig">Overig</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => handleChange('status', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="open">Open</option>
                  <option value="gesloten">Gesloten</option>
                  <option value="concept">Concept</option>
                  <option value="ingetrokken">Ingetrokken</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Verstrekker
              </label>
              <select
                value={formData.verstrekker_id}
                onChange={(e) => handleChange('verstrekker_id', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Geen verstrekker geselecteerd</option>
                {verstrekkers.map(v => (
                  <option key={v.id} value={v.id}>{v.naam}</option>
                ))}
              </select>
            </div>
          </CardContent>
        </Card>

        {/* Links */}
        <Card>
          <CardHeader>
            <CardTitle>Links</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Regeling Info URL
              </label>
              <input
                type="url"
                value={formData.regeling_lokalisatie_pagina_url}
                onChange={(e) => handleChange('regeling_lokalisatie_pagina_url', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="https://..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Aanvraag URL
              </label>
              <input
                type="url"
                value={formData.aanvraag_url}
                onChange={(e) => handleChange('aanvraag_url', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="https://..."
              />
            </div>
          </CardContent>
        </Card>

        {/* Doelgroep */}
        <Card>
          <CardHeader>
            <CardTitle>Doelgroep & Categorisatie</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Doelgroep
              </label>
              <input
                type="text"
                value={formData.doelgroep}
                onChange={(e) => handleChange('doelgroep', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="bijv. MKB, startups, particulieren"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Bedrijfsgrootte
              </label>
              <input
                type="text"
                value={formData.bedrijfsgrootte}
                onChange={(e) => handleChange('bedrijfsgrootte', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="bijv. klein, middelgroot, groot, alle"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Sectoren (comma-separated)
              </label>
              <input
                type="text"
                value={formData.sector}
                onChange={(e) => handleChange('sector', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="bijv. technologie, landbouw, bouw"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Thema's (comma-separated)
              </label>
              <input
                type="text"
                value={formData.themas}
                onChange={(e) => handleChange('themas', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="bijv. duurzaamheid, innovatie, energie"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Activiteit Types (comma-separated)
              </label>
              <input
                type="text"
                value={formData.activiteit_type}
                onChange={(e) => handleChange('activiteit_type', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="bijv. onderzoek, implementatie, training"
              />
            </div>
          </CardContent>
        </Card>

        {/* Financiën */}
        <Card>
          <CardHeader>
            <CardTitle>Financiële Informatie</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Minimum Bedrag (€)
                </label>
                <input
                  type="number"
                  value={formData.bedrag_min}
                  onChange={(e) => handleChange('bedrag_min', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Maximum Bedrag (€)
                </label>
                <input
                  type="number"
                  value={formData.bedrag_max}
                  onChange={(e) => handleChange('bedrag_max', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Totaal Budget (€)
                </label>
                <input
                  type="number"
                  value={formData.budget_totaal}
                  onChange={(e) => handleChange('budget_totaal', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.cofinanciering_verplicht}
                  onChange={(e) => handleChange('cofinanciering_verplicht', e.target.checked)}
                  className="rounded border-gray-300"
                />
                <span className="text-sm font-medium text-gray-700">Cofinanciering Verplicht</span>
              </label>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Financiële Toelichting
              </label>
              <textarea
                value={formData.financieel_toelichting}
                onChange={(e) => handleChange('financieel_toelichting', e.target.value)}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </CardContent>
        </Card>

        {/* Datums */}
        <Card>
          <CardHeader>
            <CardTitle>Tijdsinformatie</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Openingsdatum
                </label>
                <input
                  type="date"
                  value={formData.openingsdatum}
                  onChange={(e) => handleChange('openingsdatum', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Sluitingsdatum
                </label>
                <input
                  type="date"
                  value={formData.sluitingsdatum}
                  onChange={(e) => handleChange('sluitingsdatum', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Publicatiedatum
                </label>
                <input
                  type="date"
                  value={formData.publicatiedatum}
                  onChange={(e) => handleChange('publicatiedatum', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Periodiciteit
              </label>
              <input
                type="text"
                value={formData.periodiciteit}
                onChange={(e) => handleChange('periodiciteit', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="bijv. jaarlijks, eenmalig, per kwartaal"
              />
            </div>
          </CardContent>
        </Card>

        {/* Voorwaarden & Uitsluitingen */}
        <Card>
          <CardHeader>
            <CardTitle>Voorwaarden & Uitsluitingen</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Voorwaarden (één per regel)
              </label>
              <textarea
                value={formData.voorwaarden}
                onChange={(e) => handleChange('voorwaarden', e.target.value)}
                rows={5}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Elke voorwaarde op een nieuwe regel"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Uitsluitingen (één per regel)
              </label>
              <textarea
                value={formData.uitsluitingen}
                onChange={(e) => handleChange('uitsluitingen', e.target.value)}
                rows={5}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Elke uitsluiting op een nieuwe regel"
              />
            </div>

            <div>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.samenwerkingsverband_vereist}
                  onChange={(e) => handleChange('samenwerkingsverband_vereist', e.target.checked)}
                  className="rounded border-gray-300"
                />
                <span className="text-sm font-medium text-gray-700">Samenwerkingsverband Vereist</span>
              </label>
            </div>
          </CardContent>
        </Card>

        {/* Beoordeling */}
        <Card>
          <CardHeader>
            <CardTitle>Beoordeling</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Beoordelingswijze
              </label>
              <input
                type="text"
                value={formData.beoordelingswijze}
                onChange={(e) => handleChange('beoordelingswijze', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="bijv. loting, volgorde van binnenkomst"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Beoordeling Toelichting
              </label>
              <textarea
                value={formData.beoordeling_toelichting}
                onChange={(e) => handleChange('beoordeling_toelichting', e.target.value)}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </CardContent>
        </Card>

        {/* Contact */}
        <Card>
          <CardHeader>
            <CardTitle>Contactinformatie</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={formData.contact_email}
                  onChange={(e) => handleChange('contact_email', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Telefoon
                </label>
                <input
                  type="tel"
                  value={formData.contact_telefoon}
                  onChange={(e) => handleChange('contact_telefoon', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Submit Buttons */}
        <div className="flex gap-4 justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/regelingen')}
            disabled={loading}
            className="hover:bg-gray-100 hover:border-gray-500 hover:text-gray-800 hover:shadow-md transition-all duration-200 disabled:hover:bg-transparent disabled:hover:border-gray-300 disabled:hover:text-gray-400 disabled:hover:shadow-none"
          >
            Annuleren
          </Button>
          <Button 
            type="submit" 
            disabled={loading}
            className="hover:bg-green-600 hover:shadow-lg transition-all duration-200"
          >
            <Save className="h-4 w-4 mr-2" />
            {loading ? 'Bezig met opslaan...' : 'Opslaan'}
          </Button>
        </div>
      </form>
    </div>
  );
}

