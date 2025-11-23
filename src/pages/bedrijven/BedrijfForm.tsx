import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Save, Building2, MapPin, Users, Link } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { getBedrijf, createBedrijf, updateBedrijf, getProfiles } from '@/lib/bedrijven';
import { 
  NL_PROVINCIES, 
  RECHTSVORMEN, 
  WERKNEMERS_CATEGORIEEN, 
  BEDRIJFSGROOTTE_TYPES,
  BEDRIJF_STATUS_TYPES,
  BANKEN,
  TOPSECTOREN,
  BRANCHES,
  validateKVK,
  validatePostcode,
  validateNLPhone,
  validateWebsite
} from '@/lib/constants';
import { BedrijfFormData } from '@/types/bedrijven.types';

export function BedrijfForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isEditMode = !!id;

  // Form state
  const [formData, setFormData] = useState<BedrijfFormData>({
    naam: '',
    kvk_nummer: '',
    sbi_code: '',
    oprichting_datum: '',
    beschrijving: '',
    telefoon_algemeen: '',
    website: '',
    straat: '',
    huisnummer: '',
    postcode: '',
    plaats: '',
    provincie: '',
    land: 'NL',
    rechtsvorm: undefined,
    werknemers_rechtspersoon: undefined,
    werknemers_groep: undefined,
    mkb_status: false,
    verbondenheid: false,
    fiscale_eenheid_vpb: false,
    erkend_leerbedrijf: false,
    buitenlandse_vestigingen: '',
    banken: [],
    topsectoren: [],
    topsector_details: {},
    branche: '',
    branche_detail: '',
    sector: '',
    bedrijfsgrootte: undefined,
    omzet_categorie: '',
    status: 'active',
    contract_end_date: '',
    data_retention_until: '',
    owner_user_id: undefined
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  // Fetch bedrijf data for edit mode
  const { data: bedrijf, isLoading } = useQuery({
    queryKey: ['bedrijf', id],
    queryFn: () => getBedrijf(id!),
    enabled: isEditMode && !!id,
  });

  // Fetch profiles for linking
  const { data: profiles = [] } = useQuery({
    queryKey: ['profiles'],
    queryFn: () => getProfiles(),
  });

  // Mutations
  const createMutation = useMutation({
    mutationFn: createBedrijf,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bedrijven'] });
      navigate('/bedrijven');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => updateBedrijf(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bedrijven'] });
      queryClient.invalidateQueries({ queryKey: ['bedrijf', id] });
      navigate('/bedrijven');
    },
  });

  // Load bedrijf data for edit mode
  useEffect(() => {
    if (bedrijf && isEditMode) {
      setFormData({
        naam: bedrijf.naam,
        kvk_nummer: bedrijf.kvk_nummer,
        sbi_code: bedrijf.sbi_code || '',
        oprichting_datum: bedrijf.oprichting_datum || '',
        beschrijving: bedrijf.beschrijving || '',
        telefoon_algemeen: bedrijf.telefoon_algemeen || '',
        website: bedrijf.website || '',
        straat: bedrijf.straat || '',
        huisnummer: bedrijf.huisnummer || '',
        postcode: bedrijf.postcode || '',
        plaats: bedrijf.plaats || '',
        provincie: bedrijf.provincie || '',
        land: bedrijf.land || 'NL',
        rechtsvorm: bedrijf.rechtsvorm as any,
        werknemers_rechtspersoon: bedrijf.werknemers_rechtspersoon as any,
        werknemers_groep: (bedrijf as any).werknemers_groep as any,
        mkb_status: bedrijf.mkb_status || false,
        verbondenheid: (bedrijf as any).verbondenheid || false,
        fiscale_eenheid_vpb: (bedrijf as any).fiscale_eenheid_vpb || false,
        erkend_leerbedrijf: (bedrijf as any).erkend_leerbedrijf || false,
        buitenlandse_vestigingen: (bedrijf as any).buitenlandse_vestigingen || '',
        banken: (bedrijf as any).banken || [],
        topsectoren: (bedrijf as any).topsectoren || [],
        topsector_details: (bedrijf as any).topsector_details || {},
        branche: (bedrijf as any).branche || '',
        branche_detail: (bedrijf as any).branche_detail || '',
        sector: bedrijf.sector || '',
        bedrijfsgrootte: bedrijf.bedrijfsgrootte as any,
        omzet_categorie: bedrijf.omzet_categorie || '',
        status: bedrijf.status as any || 'active',
        contract_end_date: (bedrijf as any).contract_end_date || '',
        data_retention_until: (bedrijf as any).data_retention_until || '',
        owner_user_id: bedrijf.owner_user_id || undefined
      });
    }
  }, [bedrijf, isEditMode]);

  // Validation
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.naam.trim()) {
      newErrors.naam = 'Bedrijfsnaam is verplicht';
    }

    if (!formData.kvk_nummer.trim()) {
      newErrors.kvk_nummer = 'KVK nummer is verplicht';
    } else if (!validateKVK(formData.kvk_nummer)) {
      newErrors.kvk_nummer = 'KVK nummer moet 8 cijfers zijn';
    }

    if (formData.telefoon_algemeen && !validateNLPhone(formData.telefoon_algemeen)) {
      newErrors.telefoon_algemeen = 'Ongeldig telefoonnummer';
    }

    if (formData.website && !validateWebsite(formData.website)) {
      newErrors.website = 'Ongeldige website URL';
    }

    if (formData.postcode && !validatePostcode(formData.postcode)) {
      newErrors.postcode = 'Ongeldige postcode (1234AB)';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Submit handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      if (isEditMode) {
        await updateMutation.mutateAsync({ id: id!, data: formData });
      } else {
        await createMutation.mutateAsync(formData);
      }
    } catch (error) {
      console.error('Error saving bedrijf:', error);
      alert('Er is een fout opgetreden bij het opslaan.');
    } finally {
      setLoading(false);
    }
  };

  // Input change handler
  const handleInputChange = (field: keyof BedrijfFormData, value: any) => {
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
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Laden...</h2>
          <p className="text-gray-600">Bedrijfsgegevens worden geladen.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="outline"
          onClick={() => navigate('/bedrijven')}
          className="hover:bg-gray-100 hover:border-gray-500 hover:text-gray-800 hover:shadow-md transition-all duration-200"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Terug
        </Button>
        <h1 className="text-3xl font-bold text-gray-900">
          {isEditMode ? 'Bedrijf Bewerken' : 'Nieuw Bedrijf'}
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section 1: Basis Informatie */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Basis Informatie
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="naam">Bedrijfsnaam *</Label>
                <Input
                  id="naam"
                  value={formData.naam}
                  onChange={(e) => handleInputChange('naam', e.target.value)}
                  className={errors.naam ? 'border-red-500' : ''}
                />
                {errors.naam && <p className="text-sm text-red-500 mt-1">{errors.naam}</p>}
              </div>
              <div>
                <Label htmlFor="kvk_nummer">KVK nummer *</Label>
                <Input
                  id="kvk_nummer"
                  value={formData.kvk_nummer}
                  onChange={(e) => handleInputChange('kvk_nummer', e.target.value)}
                  className={errors.kvk_nummer ? 'border-red-500' : ''}
                  placeholder="12345678"
                />
                {errors.kvk_nummer && <p className="text-sm text-red-500 mt-1">{errors.kvk_nummer}</p>}
              </div>
              <div>
                <Label htmlFor="sbi_code">SBI code</Label>
                <Input
                  id="sbi_code"
                  value={formData.sbi_code}
                  onChange={(e) => handleInputChange('sbi_code', e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="oprichting_datum">Oprichtingsdatum</Label>
                <Input
                  id="oprichting_datum"
                  type="date"
                  value={formData.oprichting_datum}
                  onChange={(e) => handleInputChange('oprichting_datum', e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="telefoon_algemeen">Telefoon</Label>
                <Input
                  id="telefoon_algemeen"
                  value={formData.telefoon_algemeen}
                  onChange={(e) => handleInputChange('telefoon_algemeen', e.target.value)}
                  className={errors.telefoon_algemeen ? 'border-red-500' : ''}
                  placeholder="06-12345678"
                />
                {errors.telefoon_algemeen && <p className="text-sm text-red-500 mt-1">{errors.telefoon_algemeen}</p>}
              </div>
              <div>
                <Label htmlFor="website">Website</Label>
                <Input
                  id="website"
                  value={formData.website}
                  onChange={(e) => handleInputChange('website', e.target.value)}
                  className={errors.website ? 'border-red-500' : ''}
                  placeholder="https://www.voorbeeld.nl"
                />
                {errors.website && <p className="text-sm text-red-500 mt-1">{errors.website}</p>}
              </div>
            </div>
            <div>
              <Label htmlFor="beschrijving">Beschrijving</Label>
              <Textarea
                id="beschrijving"
                value={formData.beschrijving}
                onChange={(e) => handleInputChange('beschrijving', e.target.value)}
                rows={4}
                placeholder="Beschrijf het bedrijf..."
              />
            </div>
          </CardContent>
        </Card>

        {/* Section 2: Adres */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Adresgegevens
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="straat">Straat</Label>
                <Input
                  id="straat"
                  value={formData.straat}
                  onChange={(e) => handleInputChange('straat', e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="huisnummer">Huisnummer</Label>
                <Input
                  id="huisnummer"
                  value={formData.huisnummer}
                  onChange={(e) => handleInputChange('huisnummer', e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="postcode">Postcode</Label>
                <Input
                  id="postcode"
                  value={formData.postcode}
                  onChange={(e) => handleInputChange('postcode', e.target.value.toUpperCase())}
                  className={errors.postcode ? 'border-red-500' : ''}
                  placeholder="1234AB"
                />
                {errors.postcode && <p className="text-sm text-red-500 mt-1">{errors.postcode}</p>}
              </div>
              <div>
                <Label htmlFor="plaats">Plaats</Label>
                <Input
                  id="plaats"
                  value={formData.plaats}
                  onChange={(e) => handleInputChange('plaats', e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="provincie">Provincie</Label>
                <select
                  id="provincie"
                  value={formData.provincie}
                  onChange={(e) => handleInputChange('provincie', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Selecteer provincie</option>
                  {NL_PROVINCIES.map(provincie => (
                    <option key={provincie} value={provincie}>{provincie}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="land">Land</Label>
                <Input
                  id="land"
                  value={formData.land}
                  onChange={(e) => handleInputChange('land', e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Section 3: Organisatie */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Organisatie Structuur
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="rechtsvorm">Rechtsvorm</Label>
                <select
                  id="rechtsvorm"
                  value={formData.rechtsvorm || ''}
                  onChange={(e) => handleInputChange('rechtsvorm', e.target.value || undefined)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Selecteer rechtsvorm</option>
                  {RECHTSVORMEN.map(rechtsvorm => (
                    <option key={rechtsvorm} value={rechtsvorm}>{rechtsvorm}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="werknemers_rechtspersoon">Werknemers rechtspersoon</Label>
                <select
                  id="werknemers_rechtspersoon"
                  value={formData.werknemers_rechtspersoon || ''}
                  onChange={(e) => handleInputChange('werknemers_rechtspersoon', e.target.value || undefined)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Selecteer categorie</option>
                  {WERKNEMERS_CATEGORIEEN.map(categorie => (
                    <option key={categorie} value={categorie}>{categorie}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="werknemers_groep">Werknemers groep</Label>
                <select
                  id="werknemers_groep"
                  value={formData.werknemers_groep || ''}
                  onChange={(e) => handleInputChange('werknemers_groep', e.target.value || undefined)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Selecteer categorie</option>
                  {WERKNEMERS_CATEGORIEEN.map(categorie => (
                    <option key={categorie} value={categorie}>{categorie}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="sector">Sector</Label>
                <Input
                  id="sector"
                  value={formData.sector}
                  onChange={(e) => handleInputChange('sector', e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="bedrijfsgrootte">Bedrijfsgrootte</Label>
                <div className="space-y-2">
                  {BEDRIJFSGROOTTE_TYPES.map(type => (
                    <label key={type} className="flex items-center space-x-2">
                      <input
                        type="radio"
                        name="bedrijfsgrootte"
                        value={type}
                        checked={formData.bedrijfsgrootte === type}
                        onChange={(e) => handleInputChange('bedrijfsgrootte', e.target.value)}
                        className="text-blue-600"
                      />
                      <span className="text-sm capitalize">{type}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <Label htmlFor="omzet_categorie">Omzet categorie</Label>
                <Input
                  id="omzet_categorie"
                  value={formData.omzet_categorie}
                  onChange={(e) => handleInputChange('omzet_categorie', e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="status">Status</Label>
                <select
                  id="status"
                  value={formData.status}
                  onChange={(e) => handleInputChange('status', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {BEDRIJF_STATUS_TYPES.map(status => (
                    <option key={status} value={status}>
                      {status === 'active' ? 'Actief' : 
                       status === 'inactive' ? 'Inactief' : 
                       status === 'churned' ? 'Churned' : status}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="mkb_status"
                  checked={formData.mkb_status}
                  onCheckedChange={(checked) => handleInputChange('mkb_status', checked)}
                />
                <Label htmlFor="mkb_status">MKB Status</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="verbondenheid"
                  checked={formData.verbondenheid}
                  onCheckedChange={(checked) => handleInputChange('verbondenheid', checked)}
                />
                <Label htmlFor="verbondenheid">Verbondenheid met andere ondernemingen</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="fiscale_eenheid_vpb"
                  checked={formData.fiscale_eenheid_vpb}
                  onCheckedChange={(checked) => handleInputChange('fiscale_eenheid_vpb', checked)}
                />
                <Label htmlFor="fiscale_eenheid_vpb">Fiscale eenheid voor de Vpb</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="erkend_leerbedrijf"
                  checked={formData.erkend_leerbedrijf}
                  onCheckedChange={(checked) => handleInputChange('erkend_leerbedrijf', checked)}
                />
                <Label htmlFor="erkend_leerbedrijf">Erkend leerbedrijf</Label>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Section 4: Banking & Vestigingen */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Banking & Vestigingen
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="banken">Banken</Label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-2">
                {BANKEN.map(bank => (
                  <label key={bank} className="flex items-center space-x-2">
                    <Checkbox
                      checked={formData.banken?.includes(bank) || false}
                      onCheckedChange={(checked) => {
                        const currentBanks = formData.banken || [];
                        if (checked) {
                          handleInputChange('banken', [...currentBanks, bank]);
                        } else {
                          handleInputChange('banken', currentBanks.filter(b => b !== bank));
                        }
                      }}
                    />
                    <span className="text-sm">{bank}</span>
                  </label>
                ))}
              </div>
            </div>
            <div>
              <Label htmlFor="buitenlandse_vestigingen">Buitenlandse vestigingen</Label>
              <Textarea
                id="buitenlandse_vestigingen"
                value={formData.buitenlandse_vestigingen}
                onChange={(e) => handleInputChange('buitenlandse_vestigingen', e.target.value)}
                rows={3}
                placeholder="Beschrijf eventuele buitenlandse vestigingen..."
              />
            </div>
          </CardContent>
        </Card>

        {/* Section 5: Topsectoren & Branche */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Topsectoren & Branche
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="topsectoren">Topsectoren</Label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2">
                {TOPSECTOREN.map(topsector => (
                  <label key={topsector} className="flex items-center space-x-2">
                    <Checkbox
                      checked={formData.topsectoren?.includes(topsector) || false}
                      onCheckedChange={(checked) => {
                        const currentTopsectoren = formData.topsectoren || [];
                        if (checked) {
                          handleInputChange('topsectoren', [...currentTopsectoren, topsector]);
                        } else {
                          handleInputChange('topsectoren', currentTopsectoren.filter(t => t !== topsector));
                        }
                      }}
                    />
                    <span className="text-sm">{topsector}</span>
                  </label>
                ))}
              </div>
            </div>
            <div>
              <Label htmlFor="branche">Branche</Label>
              <select
                id="branche"
                value={formData.branche}
                onChange={(e) => handleInputChange('branche', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Selecteer branche</option>
                {BRANCHES.map(branche => (
                  <option key={branche} value={branche}>{branche}</option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="branche_detail">Branche detail</Label>
              <Input
                id="branche_detail"
                value={formData.branche_detail}
                onChange={(e) => handleInputChange('branche_detail', e.target.value)}
                placeholder="Specifieke branche details..."
              />
            </div>
          </CardContent>
        </Card>

        {/* Section 6: Contract & Retentie */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Contract & Retentie
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="contract_end_date">Contract einddatum</Label>
                <Input
                  id="contract_end_date"
                  type="date"
                  value={formData.contract_end_date}
                  onChange={(e) => handleInputChange('contract_end_date', e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="data_retention_until">Data retentie tot</Label>
                <Input
                  id="data_retention_until"
                  type="date"
                  value={formData.data_retention_until}
                  onChange={(e) => handleInputChange('data_retention_until', e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Section 7: Koppeling (alleen voor create) */}
        {!isEditMode && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Link className="h-5 w-5" />
                Koppeling aan Klant
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div>
                <Label htmlFor="owner_user_id">Koppel aan bestaande klant (optioneel)</Label>
                <select
                  id="owner_user_id"
                  value={formData.owner_user_id || ''}
                  onChange={(e) => handleInputChange('owner_user_id', e.target.value || undefined)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Geen koppeling</option>
                  {profiles.map(profile => (
                    <option key={profile.id} value={profile.id}>
                      {profile.email} {profile.full_name && `(${profile.full_name})`}
                    </option>
                  ))}
                </select>
                <p className="text-sm text-gray-500 mt-1">
                  Koppel dit bedrijf aan een bestaande klant uit het intake systeem.
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Submit Buttons */}
        <div className="flex gap-4 justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/bedrijven')}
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
