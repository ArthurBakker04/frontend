import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Plus, Search, Filter, Building2, MapPin, Users, Calendar, Eye, Pencil, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { getBedrijven, deleteBedrijf } from '@/lib/bedrijven';
import { NL_PROVINCIES, STATUS_COLORS, PROVINCIE_COLORS } from '@/lib/constants';

export function Bedrijven() {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(50);
  const [filters, setFilters] = useState({
    status: '',
    provincie: '',
    sector: '',
    search: ''
  });

  // Fetch bedrijven with filters
  const { data: bedrijven = [], isLoading, error } = useQuery({
    queryKey: ['bedrijven', filters],
    queryFn: () => getBedrijven(filters),
  });

  // Pagination logic
  const totalPages = Math.ceil(bedrijven.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentBedrijven = bedrijven.slice(startIndex, endIndex);

  // Filter handlers
  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setCurrentPage(1); // Reset to first page when filtering
  };

  const clearFilters = () => {
    setFilters({ status: '', provincie: '', sector: '', search: '' });
    setCurrentPage(1);
  };

  // Delete handler
  const handleDelete = async (id: string, naam: string) => {
    if (window.confirm(`Weet je zeker dat je "${naam}" wilt verwijderen?`)) {
      try {
        await deleteBedrijf(id);
        // Refetch data
        window.location.reload();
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

  if (error) {
    return (
      <div className="space-y-6">
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Fout bij laden</h2>
          <p className="text-gray-600">Er is een fout opgetreden bij het laden van de bedrijven.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Bedrijven</h1>
          <p className="text-gray-600 mt-1">
            Beheer bedrijfsprofielen ({bedrijven.length} totaal)
          </p>
        </div>
        <Button
          onClick={() => navigate('/bedrijven/new')}
          className="hover:bg-green-600 hover:shadow-lg transition-all duration-200"
        >
          <Plus className="h-4 w-4 mr-2" />
          Nieuw Bedrijf
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Status Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select
                value={filters.status}
                onChange={(e) => handleFilterChange('status', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Alle statussen</option>
                <option value="active">Actief</option>
                <option value="inactive">Inactief</option>
                <option value="churned">Churned</option>
              </select>
            </div>

            {/* Provincie Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Provincie
              </label>
              <select
                value={filters.provincie}
                onChange={(e) => handleFilterChange('provincie', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Alle provincies</option>
                {NL_PROVINCIES.map(provincie => (
                  <option key={provincie} value={provincie}>{provincie}</option>
                ))}
              </select>
            </div>

            {/* Sector Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Sector
              </label>
              <Input
                type="text"
                placeholder="Zoek op sector..."
                value={filters.sector}
                onChange={(e) => handleFilterChange('sector', e.target.value)}
              />
            </div>

            {/* Search Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Zoeken
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Naam of KVK..."
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </div>

          {/* Clear Filters */}
          <div className="mt-4 flex justify-end">
            <Button
              variant="outline"
              onClick={clearFilters}
              className="hover:bg-gray-50 hover:border-gray-400 hover:text-gray-700 transition-all duration-200"
            >
              Filters wissen
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Bedrijf
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Locatie
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Topsectoren
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Contactpersonen
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Laatst bijgewerkt
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Acties
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                      Laden...
                    </td>
                  </tr>
                ) : currentBedrijven.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                      Geen bedrijven gevonden
                    </td>
                  </tr>
                ) : (
                  currentBedrijven.map((bedrijf) => (
                    <tr
                      key={bedrijf.id}
                      className="hover:bg-gray-50 cursor-pointer"
                      onClick={() => navigate(`/bedrijven/${bedrijf.id}`)}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <Building2 className="h-8 w-8 text-gray-400 mr-3" />
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {bedrijf.naam}
                            </div>
                            <div className="text-sm text-gray-500">
                              KVK: {bedrijf.kvk_nummer}
                            </div>
                            {bedrijf.sector && (
                              <div className="text-xs text-gray-400">
                                {bedrijf.sector}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center text-sm text-gray-900">
                          <MapPin className="h-4 w-4 text-gray-400 mr-2" />
                          <div>
                            {bedrijf.plaats && bedrijf.provincie ? (
                              <>
                                <div>{bedrijf.plaats}</div>
                                <Badge 
                                  variant="outline" 
                                  className={`text-xs ${PROVINCIE_COLORS[bedrijf.provincie as keyof typeof PROVINCIE_COLORS] || 'bg-gray-100 text-gray-800'}`}
                                >
                                  {bedrijf.provincie}
                                </Badge>
                              </>
                            ) : (
                              <span className="text-gray-400">-</span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <Badge 
                          className={`${STATUS_COLORS[bedrijf.status as keyof typeof STATUS_COLORS] || 'bg-gray-100 text-gray-800'}`}
                        >
                          {bedrijf.status === 'active' ? 'Actief' : 
                           bedrijf.status === 'inactive' ? 'Inactief' : 
                           bedrijf.status === 'churned' ? 'Churned' : bedrijf.status}
                        </Badge>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1">
                          {(bedrijf as any).topsectoren && (bedrijf as any).topsectoren.length > 0 ? (
                            ((bedrijf as any).topsectoren as string[]).slice(0, 2).map((topsector: string, index: number) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {topsector.length > 20 ? `${topsector.substring(0, 20)}...` : topsector}
                              </Badge>
                            ))
                          ) : (
                            <span className="text-sm text-gray-400">-</span>
                          )}
                          {(bedrijf as any).topsectoren && (bedrijf as any).topsectoren.length > 2 && (
                            <Badge variant="secondary" className="text-xs">
                              +{(bedrijf as any).topsectoren.length - 2}
                            </Badge>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center text-sm text-gray-500">
                          <Users className="h-4 w-4 mr-1" />
                          <span>{bedrijf.contactpersonen?.length || 0}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 mr-1" />
                          {formatDate(bedrijf.updated_at)}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right text-sm font-medium">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition-all duration-200"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/bedrijven/${bedrijf.id}`);
                            }}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition-all duration-200"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/bedrijven/${bedrijf.id}/edit`);
                            }}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="hover:bg-red-50 hover:border-red-300 hover:text-red-700 transition-all duration-200"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(bedrijf.id, bedrijf.naam);
                            }}
                          >
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Pagination */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-700">Items per pagina:</span>
              <select
                value={itemsPerPage}
                onChange={(e) => setItemsPerPage(Number(e.target.value))}
                className="px-3 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
                <option value={200}>200</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-700">
                Pagina {currentPage} van {totalPages || 1}
              </span>
              <div className="flex gap-1">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(1)}
                  disabled={currentPage === 1}
                  className="hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition-all duration-200 disabled:hover:bg-transparent disabled:hover:border-gray-300 disabled:hover:text-gray-400"
                >
                  Eerste
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition-all duration-200 disabled:hover:bg-transparent disabled:hover:border-gray-300 disabled:hover:text-gray-400"
                >
                  Vorige
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition-all duration-200 disabled:hover:bg-transparent disabled:hover:border-gray-300 disabled:hover:text-gray-400"
                >
                  Volgende
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(totalPages)}
                  disabled={currentPage === totalPages}
                  className="hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition-all duration-200 disabled:hover:bg-transparent disabled:hover:border-gray-300 disabled:hover:text-gray-400"
                >
                  Laatste
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
