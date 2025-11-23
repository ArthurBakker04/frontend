import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function ActivityLogs() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Activity Logs</h1>
        <p className="text-gray-600 mt-1">
          Bekijk activiteiten en logs
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Coming Soon</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-600">
            Deze pagina wordt uitgebouwd met een overzicht van alle activiteiten en logs.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

