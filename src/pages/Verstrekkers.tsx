import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Filter, Edit, Trash2, ExternalLink } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  getVerstrekkers, 
  deleteVerstrekker
} from '@/lib/verstrekkers';
import { 
  VERSTREKKER_TYPE_LABELS, 
  VERSTREKKER_TYPE_COLORS,
  GEOGRAFIE_LABELS,
  GEOGRAFIE_COLORS,
} from '@/lib/constants';
import { VerstrekkerFilters } from '@/types/verstrekkers.types';

export function Verstrekkers() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState<VerstrekkerFilters>({});
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(15);

  const { data: verstrekkers = [], isLoading, error } = useQuery({
    queryKey: ['verstrekkers', filters, searchTerm],
    queryFn: () => getVerstrekkers({ ...filters, search: searchTerm || undefined }),
  });

  const handleDelete = async (id: string, naam: string) => {
    if (window.confirm(`Weet je zeker dat je "${naam}" wilt verwijderen?`)) {
      try {
        await deleteVerstrekker(id);
        queryClient.invalidateQueries({ queryKey: ['verstrekkers'] });
      } catch (error) {
        console.error('Error deleting verstrekker:', error);
        alert('Er is een fout opgetreden bij het verwijderen');
      }
    }
  };

  const handleRowClick = (id: string) => {
    navigate(`/verstrekkers/${id}`);
  };

  // Pagination
  const totalPages = Math.ceil(verstrekkers.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedVerstrekkers = verstrekkers.slice(startIndex, startIndex + itemsPerPage);

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Verstrekkers</h1>
          <p className="text-gray-600 mt-1">Beheer subsidie verstrekkers</p>
        </div>
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-red-600">Er is een fout opgetreden bij het laden van de verstrekkers.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Verstrekkers</h1>
          <p className="text-gray-600 mt-1">Beheer subsidie verstrekkers en hun regelingen</p>
        </div>
        <Button
          onClick={() => navigate('/verstrekkers/new')}
          className="hover:bg-green-600 hover:shadow-lg transition-all duration-200"
        >
          <Plus className="h-4 w-4 mr-2" />
          Nieuwe Verstrekker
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
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Zoek op naam of URL..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Type Filter */}
            <select
              value={filters.verstrekker_type || ''}
              onChange={(e) => setFilters(prev => ({ 
                ...prev, 
                verstrekker_type: e.target.value as any || undefined 
              }))}
              className="px-3 py-2 border border-gray-300 rounded-md"
            >
              <option value="">Alle types</option>
              {Object.entries(VERSTREKKER_TYPE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>

            {/* Geografie Filter */}
            <select
              value={filters.geografie_niveau || ''}
              onChange={(e) => setFilters(prev => ({ 
                ...prev, 
                geografie_niveau: e.target.value as any || undefined 
              }))}
              className="px-3 py-2 border border-gray-300 rounded-md"
            >
              <option value="">Alle niveaus</option>
              {Object.entries(GEOGRAFIE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>

            {/* Status Filter */}
            <select
              value={filters.actief === undefined ? '' : filters.actief.toString()}
              onChange={(e) => setFilters(prev => ({ 
                ...prev, 
                actief: e.target.value === '' ? undefined : e.target.value === 'true'
              }))}
              className="px-3 py-2 border border-gray-300 rounded-md"
            >
              <option value="">Alle statussen</option>
              <option value="true">Alleen actieve</option>
              <option value="false">Alleen inactieve</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="text-center py-12">
              <p className="text-gray-500">Verstrekkers laden...</p>
            </div>
          ) : verstrekkers.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">Geen verstrekkers gevonden</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Naam
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Geografie
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Regelingen
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Laatste Update
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Acties
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {paginatedVerstrekkers.map((verstrekker) => (
                    <tr
                      key={verstrekker.id}
                      onClick={() => handleRowClick(verstrekker.id)}
                      className="hover:bg-gray-50 cursor-pointer transition-colors duration-200"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {verstrekker.naam}
                          </div>
                          {verstrekker.url && (
                            <div className="text-sm text-gray-500 flex items-center gap-1">
                              <ExternalLink className="h-3 w-3" />
                              <a 
                                href={verstrekker.url} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="hover:text-blue-600"
                              >
                                Website
                              </a>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge className={VERSTREKKER_TYPE_COLORS[verstrekker.verstrekker_type]}>
                          {VERSTREKKER_TYPE_LABELS[verstrekker.verstrekker_type]}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          <Badge variant="outline" className={GEOGRAFIE_COLORS[verstrekker.geografie_niveau]}>
                            {GEOGRAFIE_LABELS[verstrekker.geografie_niveau]}
                          </Badge>
                          {verstrekker.geografie_provincie && (
                            <div className="text-xs text-gray-500 mt-1">
                              {verstrekker.geografie_provincie}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge 
                          variant={verstrekker.actief ? "default" : "secondary"}
                          className={verstrekker.actief ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}
                        >
                          {verstrekker.actief ? 'Actief' : 'Inactief'}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {verstrekker.regelingen?.length || 0}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(verstrekker.updated_at).toLocaleDateString('nl-NL')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/verstrekkers/${verstrekker.id}/edit`);
                            }}
                            className="hover:bg-yellow-50 hover:text-yellow-700 transition-all duration-200"
                            title="Bewerken"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(verstrekker.id, verstrekker.naam);
                            }}
                            className="hover:bg-red-50 hover:text-red-700 transition-all duration-200"
                            title="Verwijderen"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {verstrekkers.length > 0 && (
        <Card>
          <CardContent className="py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-700">
                  Toont {startIndex + 1} tot {Math.min(startIndex + itemsPerPage, verstrekkers.length)} van {verstrekkers.length} verstrekkers
                </span>
                <select
                  value={itemsPerPage}
                  onChange={(e) => setItemsPerPage(Number(e.target.value))}
                  className="px-2 py-1 border border-gray-300 rounded text-sm"
                >
                  <option value={10}>10 per pagina</option>
                  <option value={15}>15 per pagina</option>
                  <option value={25}>25 per pagina</option>
                  <option value={50}>50 per pagina</option>
                </select>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition-all duration-200 disabled:hover:bg-transparent disabled:hover:border-gray-300 disabled:hover:text-gray-400"
                >
                  Vorige
                </Button>
                <span className="text-sm text-gray-700">
                  Pagina {currentPage} van {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className="hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition-all duration-200 disabled:hover:bg-transparent disabled:hover:border-gray-300 disabled:hover:text-gray-400"
                >
                  Volgende
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

