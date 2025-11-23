import React, { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../ui/dialog';
import { ThemaDetailsForm } from './ThemaDetailsForm';
import { 
  BedrijfProject, 
  ProjectFormData, 
  ThemaType,
  ProjectStatusType
} from '../../types/bedrijven.types';
import {
  PROJECT_STATUS_TYPES,
  THEMA_TYPES,
  THEMA_LABELS
} from '../../lib/constants';

interface ProjectDialogProps {
  bedrijfId: string;
  project?: BedrijfProject;
  kwartaal: string;
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: ProjectFormData) => Promise<void>;
}

export function ProjectDialog({ 
  project,
  isOpen,
  onClose,
  onSave
}: ProjectDialogProps) {
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formData, setFormData] = useState<ProjectFormData>({
    titel: project?.titel || '',
    beschrijving: project?.beschrijving || '',
    start_datum: project?.start_datum || '',
    eind_datum: project?.eind_datum || '',
    status: project?.status || 'gepland',
    budget: project?.budget?.toString() || '',
    themas: project?.themas || [],
    doelstellingen: project?.doelstellingen || [],
    innovatie_niveau: project?.innovatie_niveau || undefined,
    thema_type: project?.thema_type || undefined,
    thema_details: project?.thema_details || {}
  });

  useEffect(() => {
    if (project) {
      setFormData({
        titel: project.titel,
        beschrijving: project.beschrijving || '',
        start_datum: project.start_datum || '',
        eind_datum: project.eind_datum || '',
        status: project.status || 'gepland',
        budget: project.budget?.toString() || '',
        themas: project.themas || [],
        doelstellingen: project.doelstellingen || [],
        innovatie_niveau: project.innovatie_niveau || undefined,
        thema_type: project.thema_type || undefined,
        thema_details: project.thema_details || {}
      });
    } else {
      setFormData({
        titel: '',
        beschrijving: '',
        start_datum: '',
        eind_datum: '',
        status: 'gepland',
        budget: '',
        themas: [],
        doelstellingen: [],
        innovatie_niveau: undefined,
        thema_type: undefined,
        thema_details: {}
      });
    }
  }, [project]);

  const handleChange = (field: keyof ProjectFormData, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const validateForm = (): Record<string, string> => {
    const errors: Record<string, string> = {};
    
    if (!formData.titel.trim()) {
      errors.titel = 'Titel is verplicht';
    }
    
    // Datum validatie: start_datum < eind_datum
    if (formData.start_datum && formData.eind_datum) {
      const startDate = new Date(formData.start_datum);
      const endDate = new Date(formData.eind_datum);
      
      if (startDate > endDate) {
        errors.eind_datum = 'Einddatum moet na startdatum liggen';
      }
    }
    
    // Budget validatie
    if (formData.budget && parseFloat(formData.budget) < 0) {
      errors.budget = 'Budget moet positief zijn';
    }
    
    return errors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    
    setSaving(true);
    try {
      await onSave(formData);
      onClose();
    } catch (error) {
      console.error('Error saving project:', error);
      alert('Er is een fout opgetreden bij het opslaan.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {project ? 'Project Bewerken' : 'Nieuw Project'}
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basis velden */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="titel">Titel *</Label>
              <Input
                id="titel"
                value={formData.titel}
                onChange={(e) => handleChange('titel', e.target.value)}
                required
                className={errors.titel ? 'border-red-500' : ''}
              />
              {errors.titel && (
                <p className="text-sm text-red-500 mt-1">{errors.titel}</p>
              )}
            </div>
            
            <div>
              <Label htmlFor="beschrijving">Beschrijving</Label>
              <Textarea
                id="beschrijving"
                value={formData.beschrijving}
                onChange={(e) => handleChange('beschrijving', e.target.value)}
                rows={4}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="start_datum">Startdatum</Label>
                <Input
                  type="date"
                  id="start_datum"
                  value={formData.start_datum}
                  onChange={(e) => handleChange('start_datum', e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="eind_datum">Einddatum</Label>
                <Input
                  type="date"
                  id="eind_datum"
                  value={formData.eind_datum}
                  onChange={(e) => handleChange('eind_datum', e.target.value)}
                  className={errors.eind_datum ? 'border-red-500' : ''}
                />
                {errors.eind_datum && (
                  <p className="text-sm text-red-500 mt-1">{errors.eind_datum}</p>
                )}
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="status">Status</Label>
                <select
                  id="status"
                  value={formData.status}
                  onChange={(e) => handleChange('status', e.target.value as ProjectStatusType)}
                  className="w-full px-3 py-2 border rounded-md"
                >
                  {PROJECT_STATUS_TYPES.map(status => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="budget">Budget (€)</Label>
                <Input
                  type="number"
                  id="budget"
                  value={formData.budget}
                  onChange={(e) => handleChange('budget', e.target.value)}
                  placeholder="50000"
                  className={errors.budget ? 'border-red-500' : ''}
                />
                {errors.budget && (
                  <p className="text-sm text-red-500 mt-1">{errors.budget}</p>
                )}
              </div>
            </div>
          </div>

          {/* Thema type selectie */}
          <div>
            <Label htmlFor="thema_type">Thema Type</Label>
            <select
              id="thema_type"
              value={formData.thema_type || ''}
              onChange={(e) => handleChange('thema_type', e.target.value as ThemaType)}
              className="w-full px-3 py-2 border rounded-md"
            >
              <option value="">Selecteer thema</option>
              {THEMA_TYPES.map(type => (
                <option key={type} value={type}>
                  {THEMA_LABELS[type]}
                </option>
              ))}
            </select>
          </div>

          {/* Dynamische thema details sectie */}
          {formData.thema_type && formData.thema_details && (
            <ThemaDetailsForm
              themaType={formData.thema_type}
              details={formData.thema_details}
              onChange={(details) => handleChange('thema_details', details)}
            />
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Annuleren
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Opslaan...' : (project ? 'Bijwerken' : 'Aanmaken')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
