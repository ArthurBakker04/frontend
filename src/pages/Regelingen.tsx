import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/status-badge';
import { getRegelingen, deleteRegeling } from '@/lib/regelingen';
import { Pencil, Trash2, Plus, Search } from 'lucide-react';

export function Regelingen() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(15);

  // Use React Query for caching - data blijft 5 minuten cached
  // Haal regelingen op met count in één query voor betere performance
  const { data: regelingenData, isLoading, error } = useQuery({
    queryKey: ['regelingen'],
    queryFn: getRegelingen,
    staleTime: 5 * 60 * 1000, // 5 minuten - data wordt als "fresh" beschouwd
    gcTime: 10 * 60 * 1000, // 10 minuten - data blijft in cache
  });

  const regelingen = regelingenData?.regelingen ?? [];
  const totalCount = regelingenData?.totalCount ?? 0;

  const handleDelete = async (id: string, titel: string) => {
    if (!confirm(`Weet je zeker dat je "${titel}" wilt verwijderen?`)) return;

    try {
      await deleteRegeling(id);
      // Invalidate en refetch regelingen (count zit erbij)
      await queryClient.invalidateQueries({ queryKey: ['regelingen'] });
    } catch (error) {
      console.error('Error deleting regeling:', error);
      alert('Er is een fout opgetreden bij het verwijderen.');
    }
  };

  // Filter regelingen
  const filteredRegelingen = regelingen.filter((regeling) => {
    const matchesSearch = regeling.titel.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || regeling.status?.toLowerCase() === statusFilter;
    
    const matchesType = typeFilter === 'all' || regeling.regeling_type === typeFilter;
    
    return matchesSearch && matchesStatus && matchesType;
  });

  // Paginering
  const totalPages = Math.ceil(filteredRegelingen.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentRegelingen = filteredRegelingen.slice(startIndex, endIndex);

  // Reset naar pagina 1 bij filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter, typeFilter, itemsPerPage]);

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('nl-NL', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-red-600">
          Er is een fout opgetreden bij het laden van regelingen. Controleer de console voor details.
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-gray-600">Regelingen laden...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Regelingen</h1>
          <p className="text-gray-600 mt-1">
            Beheer subsidie-regelingen ({totalCount || filteredRegelingen.length} totaal{filteredRegelingen.length < totalCount && totalCount > 0 ? `, ${filteredRegelingen.length} getoond` : ''})
          </p>
        </div>
        <Button 
          onClick={() => navigate('/regelingen/new')}
          className="hover:bg-green-600 hover:shadow-lg transition-all duration-200"
        >
          <Plus className="h-4 w-4 mr-2" />
          Nieuwe Regeling
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid gap-4 md:grid-cols-4">
            {/* Zoeken */}
            <div className="md:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Zoek op titel..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Status Filter */}
            <div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">Alle statussen</option>
                <option value="open">Open</option>
                <option value="tijdelijk gesloten">Tijdelijk gesloten</option>
                <option value="gesloten">Gesloten</option>
                <option value="concept">Concept</option>
              </select>
            </div>

            {/* Type Filter */}
            <div>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">Alle types</option>
                <option value="subsidie">Subsidie</option>
                <option value="lening">Lening</option>
                <option value="garantie">Garantie</option>
                <option value="fiscaal">Fiscaal</option>
                <option value="overig">Overig</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabel */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Titel
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Verstrekker
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Opening
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Sluiting
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Acties
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {currentRegelingen.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                      Geen regelingen gevonden
                    </td>
                  </tr>
                ) : (
                  currentRegelingen.map((regeling) => (
                    <tr 
                      key={regeling.id} 
                      className="hover:bg-gray-50 cursor-pointer"
                      onClick={() => navigate(`/regelingen/${regeling.id}`)}
                    >
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">
                          {regeling.titel}
                        </div>
                        {regeling.samenvatting && (
                          <div className="text-sm text-gray-500 mt-1 max-w-md truncate">
                            {regeling.samenvatting.length > 120 
                              ? `${regeling.samenvatting.substring(0, 120)}...` 
                              : regeling.samenvatting
                            }
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge
                          openingsdatum={regeling.openingsdatum}
                          sluitingsdatum={regeling.sluitingsdatum}
                          status={regeling.status}
                        />
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {regeling.verstrekker_naam || '-'}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {formatDate(regeling.openingsdatum)}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {formatDate(regeling.sluitingsdatum)}
                      </td>
                      <td className="px-6 py-4 text-right text-sm font-medium">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition-all duration-200"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/regelingen/${regeling.id}/edit`);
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
                              handleDelete(regeling.id, regeling.titel);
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

      {/* Paginering */}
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
                <option value={10}>10</option>
                <option value={15}>15</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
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

