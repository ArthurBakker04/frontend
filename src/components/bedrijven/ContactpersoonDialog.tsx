import React, { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../ui/dialog';
import { Checkbox } from '../ui/checkbox';
import { BedrijfContactpersoon, ContactpersoonFormData } from '../../types/bedrijven.types';

interface ContactpersoonDialogProps {
  bedrijfId: string;
  contact?: BedrijfContactpersoon;
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: ContactpersoonFormData) => Promise<void>;
}

export function ContactpersoonDialog({ 
  contact,
  isOpen,
  onClose,
  onSave
}: ContactpersoonDialogProps) {
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formData, setFormData] = useState<ContactpersoonFormData>({
    naam: contact?.naam || '',
    functie: contact?.functie || '',
    telefoon: contact?.telefoon || '',
    email: contact?.email || '',
    primary_contact: contact?.primary_contact || false
  });

  useEffect(() => {
    if (contact) {
      setFormData({
        naam: contact.naam,
        functie: contact.functie || '',
        telefoon: contact.telefoon || '',
        email: contact.email || '',
        primary_contact: contact.primary_contact || false
      });
    } else {
      setFormData({
        naam: '',
        functie: '',
        telefoon: '',
        email: '',
        primary_contact: false
      });
    }
  }, [contact]);

  const handleChange = (field: keyof ContactpersoonFormData, value: any) => {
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
    
    if (!formData.naam.trim()) {
      errors.naam = 'Naam is verplicht';
    }
    
    // At least phone or email must be provided
    if (!(formData.telefoon || '').trim() && !(formData.email || '').trim()) {
      errors.telefoon = 'Telefoon of email is verplicht';
      errors.email = 'Telefoon of email is verplicht';
    }
    
    // Email validation if provided
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Ongeldig email adres';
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
      console.error('Error saving contactpersoon:', error);
      alert('Er is een fout opgetreden bij het opslaan van de contactpersoon.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {contact ? 'Contactpersoon Bewerken' : 'Nieuwe Contactpersoon'}
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="naam">Naam *</Label>
            <Input
              id="naam"
              value={formData.naam}
              onChange={(e) => handleChange('naam', e.target.value)}
              required
              className={errors.naam ? 'border-red-500' : ''}
            />
            {errors.naam && (
              <p className="text-sm text-red-500 mt-1">{errors.naam}</p>
            )}
          </div>
          
          <div>
            <Label htmlFor="functie">Functie</Label>
            <Input
              id="functie"
              value={formData.functie}
              onChange={(e) => handleChange('functie', e.target.value)}
              placeholder="Bijv. Directeur, Manager, etc."
            />
          </div>
          
          <div>
            <Label htmlFor="telefoon">Telefoon</Label>
            <Input
              id="telefoon"
              value={formData.telefoon}
              onChange={(e) => handleChange('telefoon', e.target.value)}
              placeholder="06-12345678"
              className={errors.telefoon ? 'border-red-500' : ''}
            />
            {errors.telefoon && (
              <p className="text-sm text-red-500 mt-1">{errors.telefoon}</p>
            )}
          </div>
          
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              type="email"
              id="email"
              value={formData.email}
              onChange={(e) => handleChange('email', e.target.value)}
              placeholder="naam@bedrijf.nl"
              className={errors.email ? 'border-red-500' : ''}
            />
            {errors.email && (
              <p className="text-sm text-red-500 mt-1">{errors.email}</p>
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            <Checkbox
              id="primary_contact"
              checked={formData.primary_contact}
              onCheckedChange={(checked) => handleChange('primary_contact', checked)}
            />
            <Label htmlFor="primary_contact">Primaire contactpersoon</Label>
          </div>
          
          <DialogFooter>
            <Button 
              type="button" 
              variant="outline" 
              onClick={onClose}
              className="hover:bg-gray-100 hover:border-gray-500 hover:text-gray-800 hover:shadow-md transition-all duration-200"
            >
              Annuleren
            </Button>
            <Button 
              type="submit" 
              disabled={saving}
              className="hover:bg-green-600 hover:shadow-lg transition-all duration-200"
            >
              {saving ? 'Opslaan...' : (contact ? 'Bijwerken' : 'Aanmaken')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
