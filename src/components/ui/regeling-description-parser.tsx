import React from 'react';
import { Target, Users, DollarSign, FileText, ClipboardList } from 'lucide-react';

interface ParsedDescription {
  doel?: string;
  voorWie?: string;
  watWordtGesubsidieerd?: string;
  belangrijksteVoorwaarden?: string;
  aanvraagprocedure?: string;
  [key: string]: string | undefined;
}

interface RegelingDescriptionParserProps {
  description: string;
  className?: string;
}

export function RegelingDescriptionParser({ description, className = '' }: RegelingDescriptionParserProps) {
  const parsedDescription = parseDescription(description);

  return (
    <div className={`space-y-6 ${className}`}>
      {Object.entries(parsedDescription).map(([key, value]) => {
        if (!value) return null;
        
        const sectionTitle = getSectionTitle(key);
        const icon = getSectionIcon(key);
        
        return (
          <div key={key} className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
            <div className="flex items-start space-x-3 mb-4">
              {icon && (
                <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                  {icon}
                </div>
              )}
              <h3 className="text-lg font-semibold text-gray-900 flex-1">
                {sectionTitle}
              </h3>
            </div>
            <div className="prose prose-sm max-w-none">
              <div 
                className="text-gray-700 leading-relaxed"
                dangerouslySetInnerHTML={{ __html: formatText(value) }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function parseDescription(description: string): ParsedDescription {
  const sections: ParsedDescription = {};
  
  // Split by **bold headers** and process each section
  const parts = description.split(/\*\*(.*?)\*\*:/g);
  
  for (let i = 1; i < parts.length; i += 2) {
    const header = parts[i].trim();
    let content = parts[i + 1]?.trim();
    
    if (content) {
      // Remove bulletpoints from content before storing
      content = content
        .replace(/[•◦▪▫]\s*/g, '')
        .replace(/[\s]*[\-\*\+]\s+/g, ' ')
        .replace(/[\s]*\d+[\.\)]\s+/g, ' ')
        .replace(/[\s]*[a-z][\.\)]\s+/g, ' ')
        .replace(/[\s]*[•◦▪▫\-\*\+][\s]*$/g, '')
        .replace(/\s{2,}/g, ' ')
        .trim();
      
      const key = getSectionKey(header);
      sections[key] = content;
    }
  }
  
  return sections;
}

function getSectionKey(header: string): string {
  const headerMap: { [key: string]: string } = {
    'Doel': 'doel',
    'Voor wie': 'voorWie',
    'Wat wordt gesubsidieerd': 'watWordtGesubsidieerd',
    'Belangrijkste voorwaarden': 'belangrijksteVoorwaarden',
    'Aanvraagprocedure': 'aanvraagprocedure',
    'Wat': 'watWordtGesubsidieerd',
    'Voorwaarden': 'belangrijksteVoorwaarden',
    'Procedure': 'aanvraagprocedure'
  };
  
  return headerMap[header] || header.toLowerCase().replace(/\s+/g, '');
}

function getSectionTitle(key: string): string {
  const titleMap: { [key: string]: string } = {
    'doel': 'Doel',
    'voorWie': 'Voor wie',
    'watWordtGesubsidieerd': 'Wat wordt gesubsidieerd',
    'belangrijksteVoorwaarden': 'Belangrijkste voorwaarden',
    'aanvraagprocedure': 'Aanvraagprocedure'
  };
  
  return titleMap[key] || key;
}

function getSectionIcon(key: string): React.ReactNode {
  const iconMap: { [key: string]: React.ReactNode } = {
    'doel': <Target className="h-4 w-4 text-blue-600" />,
    'voorWie': <Users className="h-4 w-4 text-green-600" />,
    'watWordtGesubsidieerd': <DollarSign className="h-4 w-4 text-yellow-600" />,
    'belangrijksteVoorwaarden': <ClipboardList className="h-4 w-4 text-purple-600" />,
    'aanvraagprocedure': <FileText className="h-4 w-4 text-orange-600" />
  };
  
  return iconMap[key] || <FileText className="h-4 w-4 text-gray-600" />;
}

function formatText(text: string): string {
  let formatted = text
    // Remove HTML list tags first
    .replace(/<\/?[uo]l[^>]*>/gi, '')
    .replace(/<\/?li[^>]*>/gi, '')
    // Remove bulletpoints and list markers everywhere (not just line start)
    .replace(/[•◦▪▫]\s*/g, '') // Remove bullet characters anywhere
    .replace(/[\s]*[\-\*\+]\s+/g, ' ') // Remove dashes, asterisks, plus at start of lines or after spaces
    .replace(/[\s]*\d+[\.\)]\s+/g, ' ') // Remove numbered list markers
    .replace(/[\s]*[a-z][\.\)]\s+/g, ' ') // Remove lettered list markers
    // Remove trailing bulletpoints at end of text
    .replace(/[\s]*[•◦▪▫\-\*\+][\s]*$/g, '')
    // Clean up multiple spaces
    .replace(/\s{2,}/g, ' ')
    // Trim each line
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0)
    .join('\n')
    .trim()
    // Convert line breaks to HTML
    .replace(/\n\n/g, '</p><p>')
    .replace(/\n/g, '<br>')
    // Wrap in paragraphs
    .replace(/^/, '<p>')
    .replace(/$/, '</p>')
    // Highlight important terms
    .replace(/\b(€[\d.,]+)\b/g, '<span class="font-semibold text-green-600">$1</span>')
    .replace(/\b(\d+%)\b/g, '<span class="font-semibold text-blue-600">$1</span>')
    .replace(/\b(maanden?|weken?|dagen?)\b/g, '<span class="font-medium text-orange-600">$1</span>')
    // Highlight dates
    .replace(/\b(\d{1,2}\s+(januari|februari|maart|april|mei|juni|juli|augustus|september|oktober|november|december)\s+\d{4})\b/g, '<span class="font-medium text-purple-600">$1</span>')
    // Highlight percentages and amounts
    .replace(/\b(\d+)\s*(jaar|maanden?|weken?|dagen?)\b/g, '<span class="font-medium text-indigo-600">$1 $2</span>');
  
  // Remove any remaining bulletpoints from HTML (including at end of paragraphs)
  formatted = formatted
    .replace(/[•◦▪▫]\s*/g, '')
    .replace(/[\s]*[•◦▪▫\-\*\+][\s]*(<\/p>|$)/g, '$1')
    .replace(/(<br>|<\/p>)[\s]*[•◦▪▫\-\*\+][\s]*/g, '$1');
  
  return formatted;
}

// Compact version for smaller displays
export function RegelingDescriptionParserCompact({ description, className = '' }: RegelingDescriptionParserProps) {
  const parsedDescription = parseDescription(description);

  return (
    <div className={`space-y-4 ${className}`}>
      {Object.entries(parsedDescription).map(([key, value]) => {
        if (!value) return null;
        
        const sectionTitle = getSectionTitle(key);
        
        return (
          <div key={key} className="border-l-4 border-blue-200 pl-4">
            <h4 className="font-semibold text-gray-900 mb-2 text-sm">
              {sectionTitle}
            </h4>
            <div 
              className="text-gray-600 text-sm leading-relaxed"
              dangerouslySetInnerHTML={{ __html: formatText(value) }}
            />
          </div>
        );
      })}
    </div>
  );
}

// Summary version that shows only key points
export function RegelingDescriptionSummary({ description, className = '' }: RegelingDescriptionParserProps) {
  const parsedDescription = parseDescription(description);

  return (
    <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 ${className}`}>
      {Object.entries(parsedDescription).map(([key, value]) => {
        if (!value) return null;
        
        const sectionTitle = getSectionTitle(key);
        const icon = getSectionIcon(key);
        
        return (
          <div key={key} className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-2">
              <div className="flex-shrink-0">{icon}</div>
              <h5 className="font-medium text-gray-900 text-sm">
                {sectionTitle}
              </h5>
            </div>
            <div 
              className="text-gray-600 text-xs leading-relaxed line-clamp-3"
              dangerouslySetInnerHTML={{ __html: formatText(value) }}
            />
          </div>
        );
      })}
    </div>
  );
}
