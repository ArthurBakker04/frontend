import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { LayoutDashboard, Users, FileText, Building2, TrendingUp, Clock, CheckCircle } from 'lucide-react';
import { getDashboardStats, getRecentActivity } from '@/lib/dashboard';

export function Dashboard() {
  const { user } = useAuth();

  const { data: stats, isLoading: statsLoading, error: statsError } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: getDashboardStats,
  });

  const { data: recentActivity, isLoading: activityLoading } = useQuery({
    queryKey: ['recent-activity'],
    queryFn: () => getRecentActivity(5),
  });

  const statsCards = [
    {
      title: 'Totaal Regelingen',
      value: stats?.totaal_regelingen || 0,
      icon: FileText,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      subtitle: `${stats?.actieve_regelingen || 0} actief`,
    },
    {
      title: 'Totaal Matches',
      value: stats?.totaal_matches || 0,
      icon: Users,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      subtitle: `${stats?.approved_matches || 0} goedgekeurd`,
    },
    {
      title: 'Verstrekkers',
      value: stats?.totaal_verstrekkers || 0,
      icon: Building2,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      subtitle: `${stats?.actieve_verstrekkers || 0} actief`,
    },
    {
      title: 'Bedrijven',
      value: stats?.totaal_bedrijven || 0,
      icon: LayoutDashboard,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      subtitle: `${stats?.actieve_bedrijven || 0} actief`,
    },
  ];

  if (statsError) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-red-600 mt-1">Er is een fout opgetreden bij het laden van de statistieken.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          Welkom terug, {user?.email?.split('@')[0]}!
        </h1>
        <p className="text-gray-600 mt-1">
          Hier is een overzicht van je SubsidieBuddy admin panel
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {statsLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <div className="h-4 bg-gray-200 rounded animate-pulse w-24"></div>
                <div className="h-8 w-8 bg-gray-200 rounded animate-pulse"></div>
              </CardHeader>
              <CardContent>
                <div className="h-8 bg-gray-200 rounded animate-pulse w-16"></div>
              </CardContent>
            </Card>
          ))
        ) : (
          statsCards.map((stat) => (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-sm font-medium text-gray-600">
                  {stat.title}
                </CardTitle>
                <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                  <stat.icon className={`h-5 w-5 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stat.value}</div>
                <p className="text-sm text-gray-500 mt-1">{stat.subtitle}</p>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Quick Stats Row */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              Deze Maand
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Nieuwe matches</span>
                <span className="font-semibold text-green-600">
                  {stats?.matches_deze_maand || 0}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Nieuwe regelingen</span>
                <span className="font-semibold text-blue-600">
                  {stats?.nieuwe_regelingen_deze_week || 0}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-orange-600" />
              In Behandeling
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Pending matches</span>
                <span className="font-semibold text-orange-600">
                  {stats?.pending_matches || 0}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Gesloten regelingen</span>
                <span className="font-semibold text-gray-600">
                  {stats?.gesloten_regelingen || 0}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              Succesvol
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Goedgekeurde matches</span>
                <span className="font-semibold text-green-600">
                  {stats?.approved_matches || 0}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Succesvol (30 dagen)</span>
                <span className="font-semibold text-green-600">
                  {stats?.succesvolle_matches_30_dagen || 0}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recente Activiteit</CardTitle>
        </CardHeader>
        <CardContent>
          {activityLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex items-center space-x-3">
                  <div className="h-8 w-8 bg-gray-200 rounded-full animate-pulse"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4"></div>
                    <div className="h-3 bg-gray-200 rounded animate-pulse w-1/2"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : recentActivity && recentActivity.length > 0 ? (
            <div className="space-y-4">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-center space-x-3">
                  <div className={`p-2 rounded-full ${
                    activity.type === 'regeling' ? 'bg-blue-100' :
                    activity.type === 'verstrekker' ? 'bg-purple-100' :
                    activity.type === 'bedrijf' ? 'bg-orange-100' :
                    'bg-green-100'
                  }`}>
                    {activity.type === 'regeling' && <FileText className="h-4 w-4 text-blue-600" />}
                    {activity.type === 'verstrekker' && <Building2 className="h-4 w-4 text-purple-600" />}
                    {activity.type === 'bedrijf' && <LayoutDashboard className="h-4 w-4 text-orange-600" />}
                    {activity.type === 'match' && <Users className="h-4 w-4 text-green-600" />}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{activity.title}</p>
                    <p className="text-sm text-gray-500">{activity.description}</p>
                    {activity.status && (
                      <Badge 
                        variant="outline" 
                        className={`mt-1 ${
                          activity.status === 'open' || activity.status === 'actief' || activity.status === 'approved' 
                            ? 'bg-green-50 text-green-700' 
                            : activity.status === 'pending'
                            ? 'bg-orange-50 text-orange-700'
                            : 'bg-gray-50 text-gray-700'
                        }`}
                      >
                        {activity.status}
                      </Badge>
                    )}
                  </div>
                  <div className="text-xs text-gray-400">
                    {new Date(activity.timestamp).toLocaleDateString('nl-NL', {
                      day: 'numeric',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Clock className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>Geen recente activiteit</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

