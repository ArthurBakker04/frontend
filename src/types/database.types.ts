export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      documents_intake: {
        Row: {
          bestandsgrootte: number | null
          bestandsnaam: string
          bestandstype: string
          id: string
          intake_id: string | null
          review_feedback: string | null
          review_status: string | null
          storage_path: string
          uploaded_at: string | null
        }
        Insert: {
          bestandsgrootte?: number | null
          bestandsnaam: string
          bestandstype: string
          id?: string
          intake_id?: string | null
          review_feedback?: string | null
          review_status?: string | null
          storage_path: string
          uploaded_at?: string | null
        }
        Update: {
          bestandsgrootte?: number | null
          bestandsnaam?: string
          bestandstype?: string
          id?: string
          intake_id?: string | null
          review_feedback?: string | null
          review_status?: string | null
          storage_path?: string
          uploaded_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "documents_intake_id_fkey"
            columns: ["intake_id"]
            isOneToOne: false
            referencedRelation: "intakes"
            referencedColumns: ["id"]
          },
        ]
      }
      intakes: {
        Row: {
          case_reference: string
          completed_at: string | null
          created_at: string | null
          familie_naam: string | null
          id: string
          klant_email: string
          klant_naam: string | null
          project_naam: string | null
          quality_scores: Json | null
          reminder_sent_at: string | null
          status: string | null
          subsidie_id: string | null
          updated_at: string | null
          user_id: string | null
          verzamelde_info: Json | null
        }
        Insert: {
          case_reference: string
          completed_at?: string | null
          created_at?: string | null
          familie_naam?: string | null
          id?: string
          klant_email: string
          klant_naam?: string | null
          project_naam?: string | null
          quality_scores?: Json | null
          reminder_sent_at?: string | null
          status?: string | null
          subsidie_id?: string | null
          updated_at?: string | null
          user_id?: string | null
          verzamelde_info?: Json | null
        }
        Update: {
          case_reference?: string
          completed_at?: string | null
          created_at?: string | null
          familie_naam?: string | null
          id?: string
          klant_email?: string
          klant_naam?: string | null
          project_naam?: string | null
          quality_scores?: Json | null
          reminder_sent_at?: string | null
          status?: string | null
          subsidie_id?: string | null
          updated_at?: string | null
          user_id?: string | null
          verzamelde_info?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "intakes_subsidie_id_fkey"
            columns: ["subsidie_id"]
            isOneToOne: false
            referencedRelation: "subsidies_intake"
            referencedColumns: ["id"]
          },
        ]
      }
      messages_intake: {
        Row: {
          content: string
          created_at: string | null
          id: string
          intake_id: string | null
          metadata: Json | null
          role: string
        }
        Insert: {
          content: string
          created_at?: string | null
          id?: string
          intake_id?: string | null
          metadata?: Json | null
          role: string
        }
        Update: {
          content?: string
          created_at?: string | null
          id?: string
          intake_id?: string | null
          metadata?: Json | null
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_intake_id_fkey"
            columns: ["intake_id"]
            isOneToOne: false
            referencedRelation: "intakes"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          organization: string | null
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          organization?: string | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          organization?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      subsidies_intake: {
        Row: {
          bedragen: string | null
          benodigde_documenten: string[] | null
          created_at: string | null
          deadlines: string | null
          doel: string | null
          doelgroep: string | null
          familie_naam: string | null
          id: string
          naam: string
          organisatie: string | null
          updated_at: string | null
          variant_naam: string | null
          vereisten: Json
        }
        Insert: {
          bedragen?: string | null
          benodigde_documenten?: string[] | null
          created_at?: string | null
          deadlines?: string | null
          doel?: string | null
          doelgroep?: string | null
          familie_naam?: string | null
          id?: string
          naam: string
          organisatie?: string | null
          updated_at?: string | null
          variant_naam?: string | null
          vereisten?: Json
        }
        Update: {
          bedragen?: string | null
          benodigde_documenten?: string[] | null
          created_at?: string | null
          deadlines?: string | null
          doel?: string | null
          doelgroep?: string | null
          familie_naam?: string | null
          id?: string
          naam?: string
          organisatie?: string | null
          updated_at?: string | null
          variant_naam?: string | null
          vereisten?: Json
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args:
          | { _role: Database["public"]["Enums"]["app_role"]; _user_id: string }
          | { _role: string; _user_id: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  internal: {
    Tables: {
      bedrijven: {
        Row: {
          id: string
          owner_user_id: string | null
          created_by_admin_id: string | null
          naam: string
          kvk_nummer: string
          sbi_code: string | null
          oprichting_datum: string | null
          beschrijving: string | null
          telefoon_algemeen: string | null
          website: string | null
          straat: string | null
          huisnummer: string | null
          postcode: string | null
          plaats: string | null
          provincie: string | null
          land: string | null
          rechtsvorm: string | null
          werknemers_rechtspersoon: string | null
          mkb_status: boolean | null
          sector: string | null
          bedrijfsgrootte: string | null
          omzet_categorie: string | null
          status: string | null
          created_at: string | null
          updated_at: string | null
          deleted_at: string | null
        }
        Insert: {
          id?: string
          owner_user_id?: string | null
          created_by_admin_id?: string | null
          naam: string
          kvk_nummer: string
          sbi_code?: string | null
          oprichting_datum?: string | null
          beschrijving?: string | null
          telefoon_algemeen?: string | null
          website?: string | null
          straat?: string | null
          huisnummer?: string | null
          postcode?: string | null
          plaats?: string | null
          provincie?: string | null
          land?: string | null
          rechtsvorm?: string | null
          werknemers_rechtspersoon?: string | null
          mkb_status?: boolean | null
          sector?: string | null
          bedrijfsgrootte?: string | null
          omzet_categorie?: string | null
          status?: string | null
          created_at?: string | null
          updated_at?: string | null
          deleted_at?: string | null
        }
        Update: {
          id?: string
          owner_user_id?: string | null
          created_by_admin_id?: string | null
          naam?: string
          kvk_nummer?: string
          sbi_code?: string | null
          oprichting_datum?: string | null
          beschrijving?: string | null
          telefoon_algemeen?: string | null
          website?: string | null
          straat?: string | null
          huisnummer?: string | null
          postcode?: string | null
          plaats?: string | null
          provincie?: string | null
          land?: string | null
          rechtsvorm?: string | null
          werknemers_rechtspersoon?: string | null
          mkb_status?: boolean | null
          sector?: string | null
          bedrijfsgrootte?: string | null
          omzet_categorie?: string | null
          status?: string | null
          created_at?: string | null
          updated_at?: string | null
          deleted_at?: string | null
        }
        Relationships: []
      }
      bedrijf_contactpersonen: {
        Row: {
          id: string
          bedrijf_id: string
          naam: string
          functie: string | null
          telefoon: string | null
          email: string | null
          primary_contact: boolean
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          bedrijf_id: string
          naam: string
          functie?: string | null
          telefoon?: string | null
          email?: string | null
          primary_contact?: boolean
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          bedrijf_id?: string
          naam?: string
          functie?: string | null
          telefoon?: string | null
          email?: string | null
          primary_contact?: boolean
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      klant_matches: {
        Row: {
          id: string
          profile_id: string
          regeling_id: string
          match_score: number | null
          match_reasoning: Json | null
          match_type: string | null
          status: string | null
          matched_by: string | null
          matched_at: string | null
          created_at: string | null
          bedrijf_id: string | null
        }
        Insert: {
          id?: string
          profile_id: string
          regeling_id: string
          match_score?: number | null
          match_reasoning?: Json | null
          match_type?: string | null
          status?: string | null
          matched_by?: string | null
          matched_at?: string | null
          created_at?: string | null
          bedrijf_id?: string | null
        }
        Update: {
          id?: string
          profile_id?: string
          regeling_id?: string
          match_score?: number | null
          match_reasoning?: Json | null
          match_type?: string | null
          status?: string | null
          matched_by?: string | null
          matched_at?: string | null
          created_at?: string | null
          bedrijf_id?: string | null
        }
        Relationships: []
      }
      regelingen: {
        Row: {
          id: string
          external_id: string | null
          titel: string
          samenvatting: string | null
          beschrijving: string | null
          regeling_type: string | null
          status: string | null
          taal: string | null
          regeling_lokalisatie_pagina_url: string | null
          source_url: string | null
          aanvraag_url: string | null
          doelgroep: string | null
          bedrijfsgrootte: string | null
          sector: string[] | null
          themas: string[] | null
          activiteit_type: string[] | null
          voorwaarden: string[] | null
          uitsluitingen: string[] | null
          samenwerkingsverband_vereist: boolean | null
          beoordeling_toelichting: string | null
          beoordelingswijze: string | null
          bedrag_min: number | null
          bedrag_max: number | null
          budget_totaal: number | null
          cofinanciering_verplicht: boolean | null
          financieel_toelichting: string | null
          openingsdatum: string | null
          sluitingsdatum: string | null
          publicatiedatum: string | null
          periodiciteit: string | null
          contact_email: string | null
          contact_telefoon: string | null
          documentatie_urls: string[] | null
          verstrekker_id: string | null
          verstrekker_source_url: string | null
          embedding_json: string | null
          bron_tekst: string | null
          extra: Json | null
          scraped_at: string | null
          actief: boolean | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          external_id?: string | null
          titel: string
          samenvatting?: string | null
          beschrijving?: string | null
          regeling_type?: string | null
          status?: string | null
          taal?: string | null
          regeling_lokalisatie_pagina_url?: string | null
          source_url?: string | null
          aanvraag_url?: string | null
          doelgroep?: string | null
          bedrijfsgrootte?: string | null
          sector?: string[] | null
          themas?: string[] | null
          activiteit_type?: string[] | null
          voorwaarden?: string[] | null
          uitsluitingen?: string[] | null
          samenwerkingsverband_vereist?: boolean | null
          beoordeling_toelichting?: string | null
          beoordelingswijze?: string | null
          bedrag_min?: number | null
          bedrag_max?: number | null
          budget_totaal?: number | null
          cofinanciering_verplicht?: boolean | null
          financieel_toelichting?: string | null
          openingsdatum?: string | null
          sluitingsdatum?: string | null
          publicatiedatum?: string | null
          periodiciteit?: string | null
          contact_email?: string | null
          contact_telefoon?: string | null
          documentatie_urls?: string[] | null
          verstrekker_id?: string | null
          verstrekker_source_url?: string | null
          embedding_json?: string | null
          bron_tekst?: string | null
          extra?: Json | null
          scraped_at?: string | null
          actief?: boolean | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          external_id?: string | null
          titel?: string
          samenvatting?: string | null
          beschrijving?: string | null
          regeling_type?: string | null
          status?: string | null
          taal?: string | null
          regeling_lokalisatie_pagina_url?: string | null
          source_url?: string | null
          aanvraag_url?: string | null
          doelgroep?: string | null
          bedrijfsgrootte?: string | null
          sector?: string[] | null
          themas?: string[] | null
          activiteit_type?: string[] | null
          voorwaarden?: string[] | null
          uitsluitingen?: string[] | null
          samenwerkingsverband_vereist?: boolean | null
          beoordeling_toelichting?: string | null
          beoordelingswijze?: string | null
          bedrag_min?: number | null
          bedrag_max?: number | null
          budget_totaal?: number | null
          cofinanciering_verplicht?: boolean | null
          financieel_toelichting?: string | null
          openingsdatum?: string | null
          sluitingsdatum?: string | null
          publicatiedatum?: string | null
          periodiciteit?: string | null
          contact_email?: string | null
          contact_telefoon?: string | null
          documentatie_urls?: string[] | null
          verstrekker_id?: string | null
          verstrekker_source_url?: string | null
          embedding_json?: string | null
          bron_tekst?: string | null
          extra?: Json | null
          scraped_at?: string | null
          actief?: boolean | null
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      verstrekkers: {
        Row: {
          id: string
          naam: string
          verstrekker_type: string | null
          url: string | null
          source_url: string | null
          geografie_niveau: string | null
          geografie_provincie: string | null
          geografie_land: string | null
          extra: Json | null
          actief: boolean | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          naam: string
          verstrekker_type?: string | null
          url?: string | null
          source_url?: string | null
          geografie_niveau?: string | null
          geografie_provincie?: string | null
          geografie_land?: string | null
          extra?: Json | null
          actief?: boolean | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          naam?: string
          verstrekker_type?: string | null
          url?: string | null
          source_url?: string | null
          geografie_niveau?: string | null
          geografie_provincie?: string | null
          geografie_land?: string | null
          extra?: Json | null
          actief?: boolean | null
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const