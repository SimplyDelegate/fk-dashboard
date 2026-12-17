export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      activities: {
        Row: {
          author_id: string | null;
          body: string | null;
          call_outcome: Database["public"]["Enums"]["call_outcome"] | null;
          company_id: string;
          created_at: string;
          id: string;
          kind: Database["public"]["Enums"]["activity_kind"];
          occurred_at: string;
        };
        ComputedFields: never;
        Insert: {
          author_id?: string | null;
          body?: string | null;
          call_outcome?: Database["public"]["Enums"]["call_outcome"] | null;
          company_id: string;
          created_at?: string;
          id?: string;
          kind: Database["public"]["Enums"]["activity_kind"];
          occurred_at?: string;
        };
        Update: {
          author_id?: string | null;
          body?: string | null;
          call_outcome?: Database["public"]["Enums"]["call_outcome"] | null;
          company_id?: string;
          created_at?: string;
          id?: string;
          kind?: Database["public"]["Enums"]["activity_kind"];
          occurred_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "activities_author_id_fkey";
            columns: ["author_id"];
            isOneToOne: false;
            referencedRelation: "members";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "activities_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      deadlines: {
        Row: {
          created_at: string;
          done_at: string | null;
          due_on: string;
          due_time: string | null;
          id: string;
          owner_id: string | null;
          title: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          done_at?: string | null;
          due_on: string;
          due_time?: string | null;
          id?: string;
          owner_id?: string | null;
          title: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          done_at?: string | null;
          due_on?: string;
          due_time?: string | null;
          id?: string;
          owner_id?: string | null;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "deadlines_owner_id_fkey";
            columns: ["owner_id"];
            isOneToOne: false;
            referencedRelation: "members";
            referencedColumns: ["id"];
          },
        ];
      };
      companies: {
        Row: {
          call_attempts: number;
          group_id: string | null;
          city: string | null;
          do_not_contact: boolean;
          email: string | null;
          industry: string | null;
          last_activity_at: string | null;
          last_mailed_on: string | null;
          lead_stage: Database["public"]["Enums"]["lead_stage"];
          legal_form: string | null;
          lost_reason: string | null;
          next_step_kind: Database["public"]["Enums"]["next_step_kind"] | null;
          phone: string | null;
          postal_code: string | null;
          priority: string | null;
          size_hint: string | null;
          source: string | null;
          street: string | null;
          website: string | null;
          contact_email: string | null;
          contact_name: string | null;
          created_at: string;
          customer_since: string | null;
          drive_url: string | null;
          id: string;
          is_focus: boolean;
          name: string;
          next_step: string | null;
          next_step_due: string | null;
          note: string | null;
          owner_id: string | null;
          status: Database["public"]["Enums"]["company_status"];
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          call_attempts?: number;
          group_id?: string | null;
          city?: string | null;
          do_not_contact?: boolean;
          email?: string | null;
          industry?: string | null;
          last_activity_at?: string | null;
          last_mailed_on?: string | null;
          lead_stage?: Database["public"]["Enums"]["lead_stage"];
          legal_form?: string | null;
          lost_reason?: string | null;
          next_step_kind?: Database["public"]["Enums"]["next_step_kind"] | null;
          phone?: string | null;
          postal_code?: string | null;
          priority?: string | null;
          size_hint?: string | null;
          source?: string | null;
          street?: string | null;
          website?: string | null;
          contact_email?: string | null;
          contact_name?: string | null;
          created_at?: string;
          customer_since?: string | null;
          drive_url?: string | null;
          id?: string;
          is_focus?: boolean;
          name: string;
          next_step?: string | null;
          next_step_due?: string | null;
          note?: string | null;
          owner_id?: string | null;
          status?: Database["public"]["Enums"]["company_status"];
          updated_at?: string;
        };
        Update: {
          call_attempts?: number;
          group_id?: string | null;
          city?: string | null;
          do_not_contact?: boolean;
          email?: string | null;
          industry?: string | null;
          last_activity_at?: string | null;
          last_mailed_on?: string | null;
          lead_stage?: Database["public"]["Enums"]["lead_stage"];
          legal_form?: string | null;
          lost_reason?: string | null;
          next_step_kind?: Database["public"]["Enums"]["next_step_kind"] | null;
          phone?: string | null;
          postal_code?: string | null;
          priority?: string | null;
          size_hint?: string | null;
          source?: string | null;
          street?: string | null;
          website?: string | null;
          contact_email?: string | null;
          contact_name?: string | null;
          created_at?: string;
          customer_since?: string | null;
          drive_url?: string | null;
          id?: string;
          is_focus?: boolean;
          name?: string;
          next_step?: string | null;
          next_step_due?: string | null;
          note?: string | null;
          owner_id?: string | null;
          status?: Database["public"]["Enums"]["company_status"];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "companies_owner_id_fkey";
            columns: ["owner_id"];
            isOneToOne: false;
            referencedRelation: "members";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "companies_group_id_fkey";
            columns: ["group_id"];
            isOneToOne: false;
            referencedRelation: "lead_groups";
            referencedColumns: ["id"];
          },
        ];
      };
      lead_groups: {
        Row: {
          created_at: string;
          id: string;
          kind: Database["public"]["Enums"]["lead_group_kind"];
          name: string;
          position: number;
          slug: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          kind?: Database["public"]["Enums"]["lead_group_kind"];
          name: string;
          position?: number;
          slug: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          kind?: Database["public"]["Enums"]["lead_group_kind"];
          name?: string;
          position?: number;
          slug?: string;
        };
        Relationships: [];
      };
      contacts: {
        Row: {
          company_id: string;
          created_at: string;
          email: string | null;
          id: string;
          is_primary: boolean;
          name: string | null;
          phone: string | null;
          role: string | null;
          salutation: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          company_id: string;
          created_at?: string;
          email?: string | null;
          id?: string;
          is_primary?: boolean;
          name?: string | null;
          phone?: string | null;
          role?: string | null;
          salutation?: string | null;
          updated_at?: string;
        };
        Update: {
          company_id?: string;
          created_at?: string;
          email?: string | null;
          id?: string;
          is_primary?: boolean;
          name?: string | null;
          phone?: string | null;
          role?: string | null;
          salutation?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "contacts_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      members: {
        Row: {
          created_at: string;
          email: string;
          id: string;
          name: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          email: string;
          id?: string;
          name: string;
        };
        Update: {
          created_at?: string;
          email?: string;
          id?: string;
          name?: string;
        };
        Relationships: [];
      };
      payments: {
        Row: {
          amount_cents: number;
          company_id: string;
          created_at: string;
          id: string;
          note: string | null;
          paid_on: string;
          project_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          amount_cents: number;
          company_id: string;
          created_at?: string;
          id?: string;
          note?: string | null;
          paid_on?: string;
          project_id?: string | null;
        };
        Update: {
          amount_cents?: number;
          company_id?: string;
          created_at?: string;
          id?: string;
          note?: string | null;
          paid_on?: string;
          project_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "payments_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "payments_project_id_fkey";
            columns: ["project_id"];
            isOneToOne: false;
            referencedRelation: "projects";
            referencedColumns: ["id"];
          },
        ];
      };
      projects: {
        Row: {
          company_id: string | null;
          created_at: string;
          deadline: string | null;
          id: string;
          is_focus: boolean;
          name: string | null;
          next_step: string | null;
          next_step_due: string | null;
          owner_id: string | null;
          status: Database["public"]["Enums"]["project_status"];
          updated_at: string;
          value_cents: number | null;
        };
        ComputedFields: never;
        Insert: {
          company_id?: string | null;
          created_at?: string;
          deadline?: string | null;
          id?: string;
          is_focus?: boolean;
          name?: string | null;
          next_step?: string | null;
          next_step_due?: string | null;
          owner_id?: string | null;
          status?: Database["public"]["Enums"]["project_status"];
          updated_at?: string;
          value_cents?: number | null;
        };
        Update: {
          company_id?: string | null;
          created_at?: string;
          deadline?: string | null;
          id?: string;
          is_focus?: boolean;
          name?: string | null;
          next_step?: string | null;
          next_step_due?: string | null;
          owner_id?: string | null;
          status?: Database["public"]["Enums"]["project_status"];
          updated_at?: string;
          value_cents?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "projects_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "projects_owner_id_fkey";
            columns: ["owner_id"];
            isOneToOne: false;
            referencedRelation: "members";
            referencedColumns: ["id"];
          },
        ];
      };
      settings: {
        Row: {
          id: number;
          monthly_revenue_goal_cents: number;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          id?: number;
          monthly_revenue_goal_cents?: number;
          updated_at?: string;
        };
        Update: {
          id?: number;
          monthly_revenue_goal_cents?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
      tasks: {
        Row: {
          created_at: string;
          done_at: string | null;
          due_on: string | null;
          id: string;
          owner_id: string | null;
          project_id: string | null;
          title: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          done_at?: string | null;
          due_on?: string | null;
          id?: string;
          owner_id?: string | null;
          project_id?: string | null;
          title: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          done_at?: string | null;
          due_on?: string | null;
          id?: string;
          owner_id?: string | null;
          project_id?: string | null;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "tasks_owner_id_fkey";
            columns: ["owner_id"];
            isOneToOne: false;
            referencedRelation: "members";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "tasks_project_id_fkey";
            columns: ["project_id"];
            isOneToOne: false;
            referencedRelation: "projects";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      current_member_id: { Args: Record<PropertyKey, never>; Returns: string };
      is_member: { Args: Record<PropertyKey, never>; Returns: boolean };
      local_today: { Args: Record<PropertyKey, never>; Returns: string };
    };
    Enums: {
      activity_kind: "note" | "call" | "email" | "letter" | "meeting" | "stage_change";
      call_outcome: "reached" | "no_answer" | "callback" | "not_interested";
      company_status: "lead" | "customer" | "inactive";
      lead_group_kind: "call" | "mail" | "list";
      lead_stage: "new" | "contacted" | "meeting" | "proposal" | "won" | "lost";
      next_step_kind: "call" | "email" | "meeting" | "other";
      project_status: "planned" | "active" | "waiting" | "done";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  "public"
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      activity_kind: ["note", "call", "email", "letter", "meeting", "stage_change"],
      call_outcome: ["reached", "no_answer", "callback", "not_interested"],
      company_status: ["lead", "customer", "inactive"],
      lead_group_kind: ["call", "mail", "list"],
      lead_stage: ["new", "contacted", "meeting", "proposal", "won", "lost"],
      next_step_kind: ["call", "email", "meeting", "other"],
      project_status: ["planned", "active", "waiting", "done"],
    },
  },
} as const;
