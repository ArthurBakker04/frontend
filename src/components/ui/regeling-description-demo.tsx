import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  RegelingDescriptionParser, 
  RegelingDescriptionParserCompact, 
  RegelingDescriptionSummary 
} from './regeling-description-parser';

interface RegelingDescriptionDemoProps {
  description: string;
  titel: string;
}

export function RegelingDescriptionDemo({ description, titel }: RegelingDescriptionDemoProps) {
  const [viewMode, setViewMode] = useState<'full' | 'compact' | 'summary'>('full');

  const renderContent = () => {
    switch (viewMode) {
      case 'full':
        return <RegelingDescriptionParser description={description} />;
      case 'compact':
        return <RegelingDescriptionParserCompact description={description} />;
      case 'summary':
        return <RegelingDescriptionSummary description={description} />;
      default:
        return <RegelingDescriptionParser description={description} />;
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>{titel}</CardTitle>
          <div className="flex gap-2">
            <Button
              variant={viewMode === 'full' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('full')}
            >
              Volledig
            </Button>
            <Button
              variant={viewMode === 'compact' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('compact')}
            >
              Compact
            </Button>
            <Button
              variant={viewMode === 'summary' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('summary')}
            >
              Samenvatting
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {renderContent()}
      </CardContent>
    </Card>
  );
}
