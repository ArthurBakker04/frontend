import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/status-badge';
import { Badge } from '@/components/ui/badge';
import { RegelingDescriptionParser } from '@/components/ui/regeling-description-parser';
import { getRegeling } from '@/lib/regelingen';
import { ArrowLeft, Pencil, ExternalLink, Calendar, Euro, Building2, Users, FileText } from 'lucide-react';

export function RegelingDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [regeling, setRegeling] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadRegeling();
    }
  }, [id]);

  const loadRegeling = async () => {
    if (!id) return;
    
    try {
      setLoading(true);
      const data = await getRegeling(id);
      setRegeling(data);
    } catch (error) {
      console.error('Error loading regeling:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('nl-NL', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatCurrency = (amount: string | null) => {
    if (!amount) return '-';
    return new Intl.NumberFormat('nl-NL', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0,
    }).format(Number(amount));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-gray-600">Regeling laden...</div>
      </div>
    );
  }

  if (!regeling) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-gray-600">Regeling niet gevonden</div>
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
            onClick={() => navigate('/regelingen')}
            className="hover:bg-gray-100 hover:border-gray-500 hover:text-gray-800 hover:shadow-md transition-all duration-200"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Terug
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{regeling.titel}</h1>
            <div className="flex items-center gap-2 mt-2">
              <StatusBadge
                openingsdatum={regeling.openingsdatum}
                sluitingsdatum={regeling.sluitingsdatum}
                status={regeling.status}
              />
              {regeling.regeling_type && (
                <Badge variant="outline">{regeling.regeling_type}</Badge>
              )}
            </div>
          </div>
        </div>
        <Button 
          onClick={() => navigate(`/regelingen/${id}/edit`)}
          className="hover:bg-blue-600 hover:shadow-lg transition-all duration-200"
        >
          <Pencil className="h-4 w-4 mr-2" />
          Bewerken
        </Button>
      </div>

      {/* Samenvatting */}
      {regeling.samenvatting && (
        <Card>
          <CardContent className="pt-6">
            <p className="text-gray-700 text-lg">{regeling.samenvatting}</p>
          </CardContent>
        </Card>
      )}

      {/* Belangrijke Info Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
              <Building2 className="h-4 w-4" />
              Verstrekker
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{regeling.verstrekker_naam || '-'}</div>
            {regeling.verstrekker?.verstrekker_type && (
              <div className="text-sm text-gray-500 mt-1 capitalize">
                {regeling.verstrekker.verstrekker_type}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Periode
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm">
              <div className="font-semibold">Opening:</div>
              <div className="text-gray-600">{formatDate(regeling.openingsdatum)}</div>
              <div className="font-semibold mt-2">Sluiting:</div>
              <div className="text-gray-600">{formatDate(regeling.sluitingsdatum)}</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
              <Euro className="h-4 w-4" />
              Bedragen
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm">
              {regeling.bedrag_min && (
                <>
                  <div className="font-semibold">Min:</div>
                  <div className="text-gray-600">{formatCurrency(regeling.bedrag_min)}</div>
                </>
              )}
              {regeling.bedrag_max && (
                <>
                  <div className="font-semibold mt-2">Max:</div>
                  <div className="text-gray-600">{formatCurrency(regeling.bedrag_max)}</div>
                </>
              )}
              {!regeling.bedrag_min && !regeling.bedrag_max && '-'}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
              <Users className="h-4 w-4" />
              Doelgroep
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-gray-700">{regeling.doelgroep || '-'}</div>
            {regeling.bedrijfsgrootte && (
              <div className="text-sm text-gray-500 mt-2">
                Bedrijfsgrootte: {regeling.bedrijfsgrootte}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Links */}
      {(regeling.regeling_lokalisatie_pagina_url || regeling.aanvraag_url) && (
        <Card>
          <CardHeader>
            <CardTitle>Links</CardTitle>
          </CardHeader>
          <CardContent className="flex gap-3">
            {regeling.regeling_lokalisatie_pagina_url && (
              <Button
                variant="outline"
                onClick={() => window.open(regeling.regeling_lokalisatie_pagina_url, '_blank')}
                className="hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition-all duration-200"
              >
                <ExternalLink className="h-4 w-4 mr-2" />
                Regeling Info
              </Button>
            )}
            {regeling.aanvraag_url && (
              <Button
                onClick={() => window.open(regeling.aanvraag_url, '_blank')}
                className="hover:bg-green-600 hover:shadow-lg transition-all duration-200"
              >
                <ExternalLink className="h-4 w-4 mr-2" />
                Naar Aanvraag
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Beschrijving */}
      {regeling.beschrijving && (
        <Card>
          <CardHeader>
            <CardTitle>Beschrijving</CardTitle>
          </CardHeader>
          <CardContent>
            <RegelingDescriptionParser description={regeling.beschrijving} />
          </CardContent>
        </Card>
      )}

      {/* Categorisatie */}
      <div className="grid gap-6 md:grid-cols-2">
        {regeling.sector && regeling.sector.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Sectoren</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {regeling.sector.map((s: string, i: number) => (
                  <Badge key={i} variant="secondary">{s}</Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {regeling.themas && regeling.themas.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Thema's</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {regeling.themas.map((t: string, i: number) => (
                  <Badge key={i} variant="secondary">{t}</Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {regeling.activiteit_type && regeling.activiteit_type.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Activiteit Types</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {regeling.activiteit_type.map((a: string, i: number) => (
                  <Badge key={i} variant="secondary">{a}</Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Voorwaarden & Uitsluitingen */}
      <div className="grid gap-6 md:grid-cols-2">
        {regeling.voorwaarden && regeling.voorwaarden.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Voorwaarden
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="list-disc list-inside space-y-2 text-sm text-gray-700">
                {regeling.voorwaarden.map((v: string, i: number) => (
                  <li key={i}>{v}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

        {regeling.uitsluitingen && regeling.uitsluitingen.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-red-600">
                <FileText className="h-5 w-5" />
                Uitsluitingen
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="list-disc list-inside space-y-2 text-sm text-gray-700">
                {regeling.uitsluitingen.map((u: string, i: number) => (
                  <li key={i}>{u}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Financiële Details */}
      {(regeling.budget_totaal || regeling.financieel_toelichting || regeling.cofinanciering_verplicht !== null) && (
        <Card>
          <CardHeader>
            <CardTitle>Financiële Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {regeling.budget_totaal && (
              <div>
                <span className="font-semibold">Totaal Budget: </span>
                <span className="text-gray-700">{formatCurrency(regeling.budget_totaal)}</span>
              </div>
            )}
            {regeling.cofinanciering_verplicht !== null && (
              <div>
                <span className="font-semibold">Cofinanciering Verplicht: </span>
                <span className="text-gray-700">
                  {regeling.cofinanciering_verplicht ? 'Ja' : 'Nee'}
                </span>
              </div>
            )}
            {regeling.financieel_toelichting && (
              <div>
                <div className="font-semibold mb-1">Toelichting:</div>
                <p className="text-gray-700 text-sm">{regeling.financieel_toelichting}</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Beoordeling */}
      {(regeling.beoordelingswijze || regeling.beoordeling_toelichting) && (
        <Card>
          <CardHeader>
            <CardTitle>Beoordeling</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {regeling.beoordelingswijze && (
              <div>
                <span className="font-semibold">Wijze: </span>
                <span className="text-gray-700">{regeling.beoordelingswijze}</span>
              </div>
            )}
            {regeling.beoordeling_toelichting && (
              <div>
                <div className="font-semibold mb-1">Toelichting:</div>
                <p className="text-gray-700 text-sm">{regeling.beoordeling_toelichting}</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Contact */}
      {(regeling.contact_email || regeling.contact_telefoon) && (
        <Card>
          <CardHeader>
            <CardTitle>Contact</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {regeling.contact_email && (
              <div>
                <span className="font-semibold">Email: </span>
                <a href={`mailto:${regeling.contact_email}`} className="text-blue-600 hover:underline">
                  {regeling.contact_email}
                </a>
              </div>
            )}
            {regeling.contact_telefoon && (
              <div>
                <span className="font-semibold">Telefoon: </span>
                <a href={`tel:${regeling.contact_telefoon}`} className="text-blue-600 hover:underline">
                  {regeling.contact_telefoon}
                </a>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Metadata */}
      <Card>
        <CardHeader>
          <CardTitle>Metadata</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-gray-600 space-y-1">
          <div>
            <span className="font-semibold">Aangemaakt: </span>
            {formatDate(regeling.created_at)}
          </div>
          <div>
            <span className="font-semibold">Laatst gewijzigd: </span>
            {formatDate(regeling.updated_at)}
          </div>
          {regeling.periodiciteit && (
            <div>
              <span className="font-semibold">Periodiciteit: </span>
              {regeling.periodiciteit}
            </div>
          )}
          {regeling.taal && (
            <div>
              <span className="font-semibold">Taal: </span>
              {regeling.taal.toUpperCase()}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

