import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Save, X } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { getVerstrekker, createVerstrekker, updateVerstrekker } from '@/lib/verstrekkers';
import { 
  VERSTREKKER_TYPES, 
  VERSTREKKER_TYPE_LABELS,
  GEOGRAFIE_NIVEAUS,
  GEOGRAFIE_LABELS,
  NL_PROVINCIES
} from '@/lib/constants';
import { VerstrekkerFormData } from '@/types/verstrekkers.types';

export function VerstrekkerForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isEdit = !!id;

  const [formData, setFormData] = useState<VerstrekkerFormData>({
    naam: '',
    beschrijving: '',
    verstrekker_type: 'rijk',
    url: '',
    source_url: '',
    geografie_niveau: 'land',
    geografie_provincie: '',
    geografie_land: 'Nederland',
    doelgroep: '',
    contact_info: '',
    opmerkingen: '',
    extra: {},
    actief: true,
  });

  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Load existing data for edit mode
  const { data: verstrekker, isLoading } = useQuery({
    queryKey: ['verstrekker', id],
    queryFn: () => getVerstrekker(id!),
    enabled: isEdit,
  });

  useEffect(() => {
    if (verstrekker) {
      setFormData({
        naam: verstrekker.naam,
        beschrijving: verstrekker.beschrijving || '',
        verstrekker_type: verstrekker.verstrekker_type,
        url: verstrekker.url || '',
        source_url: verstrekker.source_url || '',
        geografie_niveau: verstrekker.geografie_niveau,
        geografie_provincie: verstrekker.geografie_provincie || '',
        geografie_land: verstrekker.geografie_land,
        doelgroep: verstrekker.doelgroep || '',
        contact_info: verstrekker.contact_info || '',
        opmerkingen: verstrekker.opmerkingen || '',
        extra: verstrekker.extra || {},
        actief: verstrekker.actief,
      });
    }
  }, [verstrekker]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.naam.trim()) {
      newErrors.naam = 'Naam is verplicht';
    }

    if (!formData.verstrekker_type) {
      newErrors.verstrekker_type = 'Type is verplicht';
    }

    if (!formData.geografie_niveau) {
      newErrors.geografie_niveau = 'Geografie niveau is verplicht';
    }

    if (formData.geografie_niveau === 'provincie' && !formData.geografie_provincie) {
      newErrors.geografie_provincie = 'Provincie is verplicht bij provinciaal niveau';
    }

    if (formData.url && !isValidUrl(formData.url)) {
      newErrors.url = 'Ongeldige URL';
    }

    if (formData.source_url && !isValidUrl(formData.source_url)) {
      newErrors.source_url = 'Ongeldige URL';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const isValidUrl = (url: string): boolean => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setSaving(true);
    try {
      if (isEdit) {
        await updateVerstrekker(id!, formData);
      } else {
        await createVerstrekker(formData);
      }
      
      queryClient.invalidateQueries({ queryKey: ['verstrekkers'] });
      navigate(isEdit ? `/verstrekkers/${id}` : '/verstrekkers');
    } catch (error) {
      console.error('Error saving verstrekker:', error);
      alert('Er is een fout opgetreden bij het opslaan');
    } finally {
      setSaving(false);
    }
  };

  const handleInputChange = (field: keyof VerstrekkerFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            onClick={() => navigate(isEdit ? `/verstrekkers/${id}` : '/verstrekkers')}
            className="hover:bg-gray-100 hover:border-gray-500 hover:text-gray-800 hover:shadow-md transition-all duration-200"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Terug
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {isEdit ? 'Verstrekker Bewerken' : 'Nieuwe Verstrekker'}
            </h1>
            <p className="text-gray-600 mt-1">
              {isEdit ? 'Wijzig de gegevens van deze verstrekker' : 'Voeg een nieuwe verstrekker toe'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => navigate(isEdit ? `/verstrekkers/${id}` : '/verstrekkers')}
            className="hover:bg-gray-100 hover:border-gray-500 hover:text-gray-800 hover:shadow-md transition-all duration-200"
          >
            <X className="h-4 w-4 mr-2" />
            Annuleren
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={saving}
            className="hover:bg-green-600 hover:shadow-lg transition-all duration-200"
          >
            <Save className="h-4 w-4 mr-2" />
            {saving ? 'Opslaan...' : 'Opslaan'}
          </Button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basis Informatie */}
        <Card>
          <CardHeader>
            <CardTitle>Basis Informatie</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="naam">Naam *</Label>
                <Input
                  id="naam"
                  value={formData.naam}
                  onChange={(e) => handleInputChange('naam', e.target.value)}
                  className={errors.naam ? 'border-red-500' : ''}
                />
                {errors.naam && <p className="text-red-500 text-sm mt-1">{errors.naam}</p>}
              </div>
              <div>
                <Label htmlFor="verstrekker_type">Type *</Label>
                <select
                  id="verstrekker_type"
                  value={formData.verstrekker_type}
                  onChange={(e) => handleInputChange('verstrekker_type', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-md ${errors.verstrekker_type ? 'border-red-500' : 'border-gray-300'}`}
                >
                  {VERSTREKKER_TYPES.map(type => (
                    <option key={type} value={type}>
                      {VERSTREKKER_TYPE_LABELS[type]}
                    </option>
                  ))}
                </select>
                {errors.verstrekker_type && <p className="text-red-500 text-sm mt-1">{errors.verstrekker_type}</p>}
              </div>
              <div>
                <Label htmlFor="url">Website URL</Label>
                <Input
                  id="url"
                  type="url"
                  value={formData.url}
                  onChange={(e) => handleInputChange('url', e.target.value)}
                  placeholder="https://www.example.com"
                  className={errors.url ? 'border-red-500' : ''}
                />
                {errors.url && <p className="text-red-500 text-sm mt-1">{errors.url}</p>}
              </div>
              <div>
                <Label htmlFor="source_url">Bron URL</Label>
                <Input
                  id="source_url"
                  type="url"
                  value={formData.source_url}
                  onChange={(e) => handleInputChange('source_url', e.target.value)}
                  placeholder="https://www.example.com/source"
                  className={errors.source_url ? 'border-red-500' : ''}
                />
                {errors.source_url && <p className="text-red-500 text-sm mt-1">{errors.source_url}</p>}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Geografische Instellingen */}
        <Card>
          <CardHeader>
            <CardTitle>Geografische Instellingen</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="geografie_niveau">Geografie Niveau *</Label>
                <select
                  id="geografie_niveau"
                  value={formData.geografie_niveau}
                  onChange={(e) => handleInputChange('geografie_niveau', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-md ${errors.geografie_niveau ? 'border-red-500' : 'border-gray-300'}`}
                >
                  {GEOGRAFIE_NIVEAUS.map(niveau => (
                    <option key={niveau} value={niveau}>
                      {GEOGRAFIE_LABELS[niveau]}
                    </option>
                  ))}
                </select>
                {errors.geografie_niveau && <p className="text-red-500 text-sm mt-1">{errors.geografie_niveau}</p>}
              </div>
              {formData.geografie_niveau === 'provincie' && (
                <div>
                  <Label htmlFor="geografie_provincie">Provincie *</Label>
                  <select
                    id="geografie_provincie"
                    value={formData.geografie_provincie}
                    onChange={(e) => handleInputChange('geografie_provincie', e.target.value)}
                    className={`w-full px-3 py-2 border rounded-md ${errors.geografie_provincie ? 'border-red-500' : 'border-gray-300'}`}
                  >
                    <option value="">Selecteer provincie</option>
                    {NL_PROVINCIES.map(provincie => (
                      <option key={provincie} value={provincie}>
                        {provincie}
                      </option>
                    ))}
                  </select>
                  {errors.geografie_provincie && <p className="text-red-500 text-sm mt-1">{errors.geografie_provincie}</p>}
                </div>
              )}
              <div>
                <Label htmlFor="geografie_land">Land</Label>
                <Input
                  id="geografie_land"
                  value={formData.geografie_land}
                  onChange={(e) => handleInputChange('geografie_land', e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Beschrijving & Informatie */}
        <Card>
          <CardHeader>
            <CardTitle>Beschrijving & Informatie</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="beschrijving">Beschrijving</Label>
              <Textarea
                id="beschrijving"
                value={formData.beschrijving}
                onChange={(e) => handleInputChange('beschrijving', e.target.value)}
                placeholder="Uitgebreide beschrijving van de verstrekker..."
                rows={4}
              />
            </div>
            <div>
              <Label htmlFor="doelgroep">Doelgroep</Label>
              <Input
                id="doelgroep"
                value={formData.doelgroep}
                onChange={(e) => handleInputChange('doelgroep', e.target.value)}
                placeholder="Voor wie zijn de regelingen bedoeld?"
              />
            </div>
            <div>
              <Label htmlFor="contact_info">Contact Informatie</Label>
              <Textarea
                id="contact_info"
                value={formData.contact_info}
                onChange={(e) => handleInputChange('contact_info', e.target.value)}
                placeholder="Algemene contact informatie..."
                rows={3}
              />
            </div>
            <div>
              <Label htmlFor="opmerkingen">Interne Opmerkingen</Label>
              <Textarea
                id="opmerkingen"
                value={formData.opmerkingen}
                onChange={(e) => handleInputChange('opmerkingen', e.target.value)}
                placeholder="Interne notities voor admins..."
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        {/* Status & Configuratie */}
        <Card>
          <CardHeader>
            <CardTitle>Status & Configuratie</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="actief"
                checked={formData.actief}
                onCheckedChange={(checked) => handleInputChange('actief', checked)}
              />
              <Label htmlFor="actief">Verstrekker is actief</Label>
            </div>
          </CardContent>
        </Card>

        {/* Form Actions */}
        <div className="flex items-center justify-end gap-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate(isEdit ? `/verstrekkers/${id}` : '/verstrekkers')}
            className="hover:bg-gray-100 hover:border-gray-500 hover:text-gray-800 hover:shadow-md transition-all duration-200"
          >
            <X className="h-4 w-4 mr-2" />
            Annuleren
          </Button>
          <Button
            type="submit"
            disabled={saving}
            className="hover:bg-green-600 hover:shadow-lg transition-all duration-200"
          >
            <Save className="h-4 w-4 mr-2" />
            {saving ? 'Opslaan...' : 'Opslaan'}
          </Button>
        </div>
      </form>
    </div>
  );
}
