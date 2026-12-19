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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      academy_lessons: {
        Row: {
          academy_slug: string
          content_ar: string
          content_en: string
          created_at: string
          duration_min: number
          id: string
          order_idx: number
          title_ar: string
          title_en: string
        }
        ComputedFields: never
        Insert: {
          academy_slug: string
          content_ar: string
          content_en: string
          created_at?: string
          duration_min?: number
          id?: string
          order_idx: number
          title_ar: string
          title_en: string
        }
        Update: {
          academy_slug?: string
          content_ar?: string
          content_en?: string
          created_at?: string
          duration_min?: number
          id?: string
          order_idx?: number
          title_ar?: string
          title_en?: string
        }
        Relationships: []
      }
      academy_progress: {
        Row: {
          completed_at: string
          id: string
          lesson_id: string
          score: number
          total: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string
          id?: string
          lesson_id: string
          score?: number
          total?: number
          user_id: string
        }
        Update: {
          completed_at?: string
          id?: string
          lesson_id?: string
          score?: number
          total?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "academy_progress_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "academy_lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      academy_quizzes: {
        Row: {
          correct_index: number
          explanation_ar: string | null
          explanation_en: string | null
          id: string
          lesson_id: string
          options: NonNullable<Json>
          position: number
          question_ar: string
          question_en: string
        }
        ComputedFields: never
        Insert: {
          correct_index: number
          explanation_ar?: string | null
          explanation_en?: string | null
          id?: string
          lesson_id: string
          options: NonNullable<Json>
          position?: number
          question_ar: string
          question_en: string
        }
        Update: {
          correct_index?: number
          explanation_ar?: string | null
          explanation_en?: string | null
          id?: string
          lesson_id?: string
          options?: NonNullable<Json>
          position?: number
          question_ar?: string
          question_en?: string
        }
        Relationships: [
          {
            foreignKeyName: "academy_quizzes_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "academy_lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      accounting_periods: {
        Row: {
          created_at: string
          end_date: string
          fiscal_year_id: string
          id: string
          name: string
          period_number: number
          start_date: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          end_date: string
          fiscal_year_id: string
          id?: string
          name: string
          period_number: number
          start_date: string
          status?: string
        }
        Update: {
          created_at?: string
          end_date?: string
          fiscal_year_id?: string
          id?: string
          name?: string
          period_number?: number
          start_date?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "accounting_periods_fiscal_year_id_fkey"
            columns: ["fiscal_year_id"]
            isOneToOne: false
            referencedRelation: "fiscal_years"
            referencedColumns: ["id"]
          },
        ]
      }
      achievement_types: {
        Row: {
          category: string
          code: string
          icon: string | null
          id: string
          name_ar: string
          name_en: string
          unit: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          code: string
          icon?: string | null
          id?: string
          name_ar: string
          name_en: string
          unit?: string
        }
        Update: {
          category?: string
          code?: string
          icon?: string | null
          id?: string
          name_ar?: string
          name_en?: string
          unit?: string
        }
        Relationships: []
      }
      ai_agent_skills: {
        Row: {
          agent_id: string
          skill_id: string
        }
        ComputedFields: never
        Insert: {
          agent_id: string
          skill_id: string
        }
        Update: {
          agent_id?: string
          skill_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_agent_skills_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "ai_agents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_agent_skills_skill_id_fkey"
            columns: ["skill_id"]
            isOneToOne: false
            referencedRelation: "ai_skills"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_agents: {
        Row: {
          avatar_url: string | null
          config: NonNullable<Json>
          created_at: string
          description: string | null
          enabled: boolean
          id: string
          model: string
          name_ar: string
          name_en: string
          persona: string | null
          provider: string
          slug: string
          system_prompt: string | null
          updated_at: string
          version: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          config?: NonNullable<Json>
          created_at?: string
          description?: string | null
          enabled?: boolean
          id?: string
          model?: string
          name_ar: string
          name_en: string
          persona?: string | null
          provider?: string
          slug: string
          system_prompt?: string | null
          updated_at?: string
          version?: string
        }
        Update: {
          avatar_url?: string | null
          config?: NonNullable<Json>
          created_at?: string
          description?: string | null
          enabled?: boolean
          id?: string
          model?: string
          name_ar?: string
          name_en?: string
          persona?: string | null
          provider?: string
          slug?: string
          system_prompt?: string | null
          updated_at?: string
          version?: string
        }
        Relationships: []
      }
      ai_gateway_logs: {
        Row: {
          agent_code: string | null
          completion_tokens: number | null
          cost_credits: number | null
          created_at: string
          error_message: string | null
          id: string
          latency_ms: number | null
          metadata: Json | null
          model: string
          operation: string | null
          prompt_tokens: number | null
          provider: string
          status: string | null
          total_tokens: number | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          agent_code?: string | null
          completion_tokens?: number | null
          cost_credits?: number | null
          created_at?: string
          error_message?: string | null
          id?: string
          latency_ms?: number | null
          metadata?: Json | null
          model: string
          operation?: string | null
          prompt_tokens?: number | null
          provider: string
          status?: string | null
          total_tokens?: number | null
          user_id?: string | null
        }
        Update: {
          agent_code?: string | null
          completion_tokens?: number | null
          cost_credits?: number | null
          created_at?: string
          error_message?: string | null
          id?: string
          latency_ms?: number | null
          metadata?: Json | null
          model?: string
          operation?: string | null
          prompt_tokens?: number | null
          provider?: string
          status?: string | null
          total_tokens?: number | null
          user_id?: string | null
        }
        Relationships: []
      }
      ai_manager_memory: {
        Row: {
          agent_role: string
          content: string
          created_at: string
          id: string
          importance: number
          memory_type: string
          metadata: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          agent_role: string
          content: string
          created_at?: string
          id?: string
          importance?: number
          memory_type?: string
          metadata?: NonNullable<Json>
          user_id: string
        }
        Update: {
          agent_role?: string
          content?: string
          created_at?: string
          id?: string
          importance?: number
          memory_type?: string
          metadata?: NonNullable<Json>
          user_id?: string
        }
        Relationships: []
      }
      ai_provider_keys: {
        Row: {
          api_key: string
          code: string
          id: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          api_key: string
          code: string
          id?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          api_key?: string
          code?: string
          id?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      ai_providers: {
        Row: {
          base_url: string | null
          code: string
          config: NonNullable<Json>
          created_at: string
          default_model: string | null
          id: string
          last_health_check: string | null
          last_health_latency_ms: number | null
          last_health_status: string | null
          name: string
          priority: number
          status: string
        }
        ComputedFields: never
        Insert: {
          base_url?: string | null
          code: string
          config?: NonNullable<Json>
          created_at?: string
          default_model?: string | null
          id?: string
          last_health_check?: string | null
          last_health_latency_ms?: number | null
          last_health_status?: string | null
          name: string
          priority?: number
          status?: string
        }
        Update: {
          base_url?: string | null
          code?: string
          config?: NonNullable<Json>
          created_at?: string
          default_model?: string | null
          id?: string
          last_health_check?: string | null
          last_health_latency_ms?: number | null
          last_health_status?: string | null
          name?: string
          priority?: number
          status?: string
        }
        Relationships: []
      }
      ai_skill_categories: {
        Row: {
          created_at: string
          description: string | null
          id: string
          name_ar: string
          name_en: string
          slug: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          name_ar: string
          name_en: string
          slug: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          name_ar?: string
          name_en?: string
          slug?: string
          sort_order?: number
        }
        Relationships: []
      }
      ai_skill_usage: {
        Row: {
          agent_id: string | null
          cost_credits: number
          created_at: string
          id: string
          latency_ms: number
          metadata: NonNullable<Json>
          skill_id: string | null
          status: string
          tokens_in: number
          tokens_out: number
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          agent_id?: string | null
          cost_credits?: number
          created_at?: string
          id?: string
          latency_ms?: number
          metadata?: NonNullable<Json>
          skill_id?: string | null
          status?: string
          tokens_in?: number
          tokens_out?: number
          user_id?: string | null
        }
        Update: {
          agent_id?: string | null
          cost_credits?: number
          created_at?: string
          id?: string
          latency_ms?: number
          metadata?: NonNullable<Json>
          skill_id?: string | null
          status?: string
          tokens_in?: number
          tokens_out?: number
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_skill_usage_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "ai_agents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_skill_usage_skill_id_fkey"
            columns: ["skill_id"]
            isOneToOne: false
            referencedRelation: "ai_skills"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_skills: {
        Row: {
          allowed_roles: string[]
          category_id: string | null
          config: NonNullable<Json>
          cost_per_call_credits: number
          created_at: string
          description: string | null
          enabled: boolean
          id: string
          model: string
          name_ar: string
          name_en: string
          prompt_template: string | null
          provider: string
          slug: string
          updated_at: string
          version: string
        }
        ComputedFields: never
        Insert: {
          allowed_roles?: string[]
          category_id?: string | null
          config?: NonNullable<Json>
          cost_per_call_credits?: number
          created_at?: string
          description?: string | null
          enabled?: boolean
          id?: string
          model?: string
          name_ar: string
          name_en: string
          prompt_template?: string | null
          provider?: string
          slug: string
          updated_at?: string
          version?: string
        }
        Update: {
          allowed_roles?: string[]
          category_id?: string | null
          config?: NonNullable<Json>
          cost_per_call_credits?: number
          created_at?: string
          description?: string | null
          enabled?: boolean
          id?: string
          model?: string
          name_ar?: string
          name_en?: string
          prompt_template?: string | null
          provider?: string
          slug?: string
          updated_at?: string
          version?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_skills_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "ai_skill_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_usage_daily: {
        Row: {
          call_count: number
          day: string
          token_count: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          call_count?: number
          day?: string
          token_count?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          call_count?: number
          day?: string
          token_count?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      ai_workforce: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string
          id: string
          persona_prompt: string
          personality: string | null
          role_code: string
          title_ar: string
          title_en: string
          virtual_company_id: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name: string
          id?: string
          persona_prompt: string
          personality?: string | null
          role_code: string
          title_ar: string
          title_en: string
          virtual_company_id?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string
          id?: string
          persona_prompt?: string
          personality?: string | null
          role_code?: string
          title_ar?: string
          title_en?: string
          virtual_company_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_workforce_virtual_company_id_fkey"
            columns: ["virtual_company_id"]
            isOneToOne: false
            referencedRelation: "virtual_companies"
            referencedColumns: ["id"]
          },
        ]
      }
      analytics_events: {
        Row: {
          created_at: string
          event_category: string | null
          event_type: string
          id: string
          meta: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_category?: string | null
          event_type: string
          id?: string
          meta?: NonNullable<Json>
          user_id: string
        }
        Update: {
          created_at?: string
          event_category?: string | null
          event_type?: string
          id?: string
          meta?: NonNullable<Json>
          user_id?: string
        }
        Relationships: []
      }
      approval_matrix: {
        Row: {
          approval_level: number
          approver_role: Database["public"]["Enums"]["app_role"]
          created_at: string
          id: string
          is_active: boolean
          max_amount: number | null
          min_amount: number
          module: string
        }
        ComputedFields: never
        Insert: {
          approval_level?: number
          approver_role: Database["public"]["Enums"]["app_role"]
          created_at?: string
          id?: string
          is_active?: boolean
          max_amount?: number | null
          min_amount?: number
          module: string
        }
        Update: {
          approval_level?: number
          approver_role?: Database["public"]["Enums"]["app_role"]
          created_at?: string
          id?: string
          is_active?: boolean
          max_amount?: number | null
          min_amount?: number
          module?: string
        }
        Relationships: []
      }
      assistant_conversations: {
        Row: {
          agent_id: string | null
          created_at: string
          id: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          agent_id?: string | null
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          agent_id?: string | null
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "assistant_conversations_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "ai_agents"
            referencedColumns: ["id"]
          },
        ]
      }
      assistant_messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string
          id: string
          model: string | null
          role: string
          tokens_in: number | null
          tokens_out: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          conversation_id: string
          created_at?: string
          id?: string
          model?: string | null
          role: string
          tokens_in?: number | null
          tokens_out?: number | null
          user_id: string
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          model?: string | null
          role?: string
          tokens_in?: number | null
          tokens_out?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "assistant_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "assistant_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          entity: string
          entity_id: string | null
          id: string
          metadata: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          entity: string
          entity_id?: string | null
          id?: string
          metadata?: NonNullable<Json>
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          entity?: string
          entity_id?: string | null
          id?: string
          metadata?: NonNullable<Json>
        }
        Relationships: []
      }
      automation_runs: {
        Row: {
          error: string | null
          finished_at: string | null
          id: string
          items_processed: number
          job_key: string
          report: NonNullable<Json>
          started_at: string
          status: string
        }
        ComputedFields: never
        Insert: {
          error?: string | null
          finished_at?: string | null
          id?: string
          items_processed?: number
          job_key: string
          report?: NonNullable<Json>
          started_at?: string
          status?: string
        }
        Update: {
          error?: string | null
          finished_at?: string | null
          id?: string
          items_processed?: number
          job_key?: string
          report?: NonNullable<Json>
          started_at?: string
          status?: string
        }
        Relationships: []
      }
      automation_settings: {
        Row: {
          auto_publish_standards: boolean
          auto_translation: boolean
          id: number
          is_paused: boolean
          last_run_at: string | null
          lease_until: string | null
          low_risk_auto_updates: boolean
          notifications: boolean
          pause_reason: string | null
          seo_improvements: boolean
          standards_monitoring: boolean
          updated_at: string
          weekly_content_review: boolean
          weekly_report: boolean
        }
        ComputedFields: never
        Insert: {
          auto_publish_standards?: boolean
          auto_translation?: boolean
          id?: number
          is_paused?: boolean
          last_run_at?: string | null
          lease_until?: string | null
          low_risk_auto_updates?: boolean
          notifications?: boolean
          pause_reason?: string | null
          seo_improvements?: boolean
          standards_monitoring?: boolean
          updated_at?: string
          weekly_content_review?: boolean
          weekly_report?: boolean
        }
        Update: {
          auto_publish_standards?: boolean
          auto_translation?: boolean
          id?: number
          is_paused?: boolean
          last_run_at?: string | null
          lease_until?: string | null
          low_risk_auto_updates?: boolean
          notifications?: boolean
          pause_reason?: string | null
          seo_improvements?: boolean
          standards_monitoring?: boolean
          updated_at?: string
          weekly_content_review?: boolean
          weekly_report?: boolean
        }
        Relationships: []
      }
      bank_statement_lines: {
        Row: {
          created_at: string
          credit: number | null
          debit: number | null
          description: string | null
          id: string
          line_date: string
          matched: boolean
          matched_entry_id: string | null
          reference: string | null
          statement_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          credit?: number | null
          debit?: number | null
          description?: string | null
          id?: string
          line_date: string
          matched?: boolean
          matched_entry_id?: string | null
          reference?: string | null
          statement_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          credit?: number | null
          debit?: number | null
          description?: string | null
          id?: string
          line_date?: string
          matched?: boolean
          matched_entry_id?: string | null
          reference?: string | null
          statement_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bank_statement_lines_statement_id_fkey"
            columns: ["statement_id"]
            isOneToOne: false
            referencedRelation: "bank_statements"
            referencedColumns: ["id"]
          },
        ]
      }
      bank_statements: {
        Row: {
          account_id: string | null
          closing_balance: number | null
          created_at: string
          currency: string | null
          id: string
          notes: string | null
          opening_balance: number | null
          statement_date: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_id?: string | null
          closing_balance?: number | null
          created_at?: string
          currency?: string | null
          id?: string
          notes?: string | null
          opening_balance?: number | null
          statement_date: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          account_id?: string | null
          closing_balance?: number | null
          created_at?: string
          currency?: string | null
          id?: string
          notes?: string | null
          opening_balance?: number | null
          statement_date?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bank_statements_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "treasury_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      billing_invoices: {
        Row: {
          created_at: string
          currency: string
          id: string
          issued_at: string | null
          number: string
          paid_at: string | null
          pdf_url: string | null
          status: string
          subtotal_cents: number
          tax_cents: number
          total_cents: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          currency?: string
          id?: string
          issued_at?: string | null
          number: string
          paid_at?: string | null
          pdf_url?: string | null
          status?: string
          subtotal_cents?: number
          tax_cents?: number
          total_cents?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          currency?: string
          id?: string
          issued_at?: string | null
          number?: string
          paid_at?: string | null
          pdf_url?: string | null
          status?: string
          subtotal_cents?: number
          tax_cents?: number
          total_cents?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      bmk_modules: {
        Row: {
          category: string
          created_at: string
          description_ar: string | null
          description_en: string | null
          enabled: boolean
          id: string
          name_ar: string
          name_en: string
          owner: string | null
          slug: string
          sort_order: number
          status: string
          updated_at: string
          version: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          description_ar?: string | null
          description_en?: string | null
          enabled?: boolean
          id?: string
          name_ar: string
          name_en: string
          owner?: string | null
          slug: string
          sort_order?: number
          status?: string
          updated_at?: string
          version?: string
        }
        Update: {
          category?: string
          created_at?: string
          description_ar?: string | null
          description_en?: string | null
          enabled?: boolean
          id?: string
          name_ar?: string
          name_en?: string
          owner?: string | null
          slug?: string
          sort_order?: number
          status?: string
          updated_at?: string
          version?: string
        }
        Relationships: []
      }
      bom_headers: {
        Row: {
          created_at: string
          id: string
          labor_cost: number | null
          notes: string | null
          output_qty: number
          overhead_cost: number | null
          product_code: string
          product_name: string
          status: string
          unit: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          labor_cost?: number | null
          notes?: string | null
          output_qty?: number
          overhead_cost?: number | null
          product_code: string
          product_name: string
          status?: string
          unit?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          labor_cost?: number | null
          notes?: string | null
          output_qty?: number
          overhead_cost?: number | null
          product_code?: string
          product_name?: string
          status?: string
          unit?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      bom_lines: {
        Row: {
          bom_id: string
          created_at: string
          id: string
          material: string
          quantity: number
          unit_cost: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          bom_id: string
          created_at?: string
          id?: string
          material: string
          quantity?: number
          unit_cost?: number
          user_id: string
        }
        Update: {
          bom_id?: string
          created_at?: string
          id?: string
          material?: string
          quantity?: number
          unit_cost?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bom_lines_bom_id_fkey"
            columns: ["bom_id"]
            isOneToOne: false
            referencedRelation: "bom_headers"
            referencedColumns: ["id"]
          },
        ]
      }
      branches: {
        Row: {
          address: string | null
          city: string | null
          code: string
          company_id: string | null
          country_id: string | null
          created_at: string
          created_by: string | null
          id: string
          is_active: boolean | null
          manager_name: string | null
          name: string
          name_ar: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          city?: string | null
          code: string
          company_id?: string | null
          country_id?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean | null
          manager_name?: string | null
          name: string
          name_ar?: string | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          city?: string | null
          code?: string
          company_id?: string | null
          country_id?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean | null
          manager_name?: string | null
          name?: string
          name_ar?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "branches_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "virtual_companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "branches_country_id_fkey"
            columns: ["country_id"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["id"]
          },
        ]
      }
      budget_appropriations: {
        Row: {
          created_at: string
          entity_id: string
          fiscal_year: string
          gfs_account_code: string
          id: string
          original_budget: number
          revised_budget: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          entity_id: string
          fiscal_year: string
          gfs_account_code: string
          id?: string
          original_budget?: number
          revised_budget?: number
          user_id: string
        }
        Update: {
          created_at?: string
          entity_id?: string
          fiscal_year?: string
          gfs_account_code?: string
          id?: string
          original_budget?: number
          revised_budget?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "budget_appropriations_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "gov_entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "budget_appropriations_gfs_account_code_fkey"
            columns: ["gfs_account_code"]
            isOneToOne: false
            referencedRelation: "gfs_coa_accounts"
            referencedColumns: ["code"]
          },
        ]
      }
      budget_execution: {
        Row: {
          actual_amount: number
          appropriation_id: string
          committed_amount: number
          created_at: string
          id: string
          period: string
          user_id: string
          variance_note: string | null
        }
        ComputedFields: never
        Insert: {
          actual_amount?: number
          appropriation_id: string
          committed_amount?: number
          created_at?: string
          id?: string
          period: string
          user_id: string
          variance_note?: string | null
        }
        Update: {
          actual_amount?: number
          appropriation_id?: string
          committed_amount?: number
          created_at?: string
          id?: string
          period?: string
          user_id?: string
          variance_note?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "budget_execution_appropriation_id_fkey"
            columns: ["appropriation_id"]
            isOneToOne: false
            referencedRelation: "budget_appropriations"
            referencedColumns: ["id"]
          },
        ]
      }
      budgets: {
        Row: {
          account: string
          actual: number
          category: string | null
          created_at: string
          fiscal_year: number
          id: string
          notes: string | null
          planned: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account: string
          actual?: number
          category?: string | null
          created_at?: string
          fiscal_year: number
          id?: string
          notes?: string | null
          planned?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          account?: string
          actual?: number
          category?: string | null
          created_at?: string
          fiscal_year?: number
          id?: string
          notes?: string | null
          planned?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      business_units: {
        Row: {
          company_id: string
          created_at: string
          description: string | null
          id: string
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          description?: string | null
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          company_id?: string
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_units_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "virtual_companies"
            referencedColumns: ["id"]
          },
        ]
      }
      career_levels: {
        Row: {
          code: string
          created_at: string
          description: string | null
          id: string
          min_competency_score: number | null
          min_transactions: number | null
          min_work_hours: number | null
          name_ar: string
          name_en: string
          rank: number
          unlocks: Json | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          description?: string | null
          id?: string
          min_competency_score?: number | null
          min_transactions?: number | null
          min_work_hours?: number | null
          name_ar: string
          name_en: string
          rank: number
          unlocks?: Json | null
          updated_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          description?: string | null
          id?: string
          min_competency_score?: number | null
          min_transactions?: number | null
          min_work_hours?: number | null
          name_ar?: string
          name_en?: string
          rank?: number
          unlocks?: Json | null
          updated_at?: string
        }
        Relationships: []
      }
      certificates: {
        Row: {
          id: string
          issued_at: string
          kind: string
          metadata: NonNullable<Json>
          recipient_name: string
          reference_no: string
          title_ar: string
          title_en: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          issued_at?: string
          kind: string
          metadata?: NonNullable<Json>
          recipient_name: string
          reference_no: string
          title_ar: string
          title_en: string
          user_id: string
        }
        Update: {
          id?: string
          issued_at?: string
          kind?: string
          metadata?: NonNullable<Json>
          recipient_name?: string
          reference_no?: string
          title_ar?: string
          title_en?: string
          user_id?: string
        }
        Relationships: []
      }
      cohort_enrollments: {
        Row: {
          cohort_id: string
          id: string
          joined_at: string
          user_id: string
          weekly_xp: number | null
        }
        ComputedFields: never
        Insert: {
          cohort_id: string
          id?: string
          joined_at?: string
          user_id: string
          weekly_xp?: number | null
        }
        Update: {
          cohort_id?: string
          id?: string
          joined_at?: string
          user_id?: string
          weekly_xp?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "cohort_enrollments_cohort_id_fkey"
            columns: ["cohort_id"]
            isOneToOne: false
            referencedRelation: "live_cohorts"
            referencedColumns: ["id"]
          },
        ]
      }
      commitments: {
        Row: {
          amount: number
          budget_id: string | null
          commitment_type: string
          committed_at: string
          cost_center_id: string | null
          created_at: string
          description: string | null
          id: string
          reference: string
          released_at: string | null
          status: string
          used_amount: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          budget_id?: string | null
          commitment_type?: string
          committed_at?: string
          cost_center_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          reference: string
          released_at?: string | null
          status?: string
          used_amount?: number
          user_id: string
        }
        Update: {
          amount?: number
          budget_id?: string | null
          commitment_type?: string
          committed_at?: string
          cost_center_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          reference?: string
          released_at?: string | null
          status?: string
          used_amount?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "commitments_budget_id_fkey"
            columns: ["budget_id"]
            isOneToOne: false
            referencedRelation: "budgets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "commitments_cost_center_id_fkey"
            columns: ["cost_center_id"]
            isOneToOne: false
            referencedRelation: "cost_centers"
            referencedColumns: ["id"]
          },
        ]
      }
      company_documents: {
        Row: {
          access_role: string
          category: string
          company_id: string
          content: string | null
          created_at: string
          description: string | null
          id: string
          name: string
          updated_at: string
          url: string | null
        }
        ComputedFields: never
        Insert: {
          access_role?: string
          category?: string
          company_id: string
          content?: string | null
          created_at?: string
          description?: string | null
          id?: string
          name: string
          updated_at?: string
          url?: string | null
        }
        Update: {
          access_role?: string
          category?: string
          company_id?: string
          content?: string | null
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          updated_at?: string
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "company_documents_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "virtual_companies"
            referencedColumns: ["id"]
          },
        ]
      }
      competencies: {
        Row: {
          category: string
          code: string
          created_at: string
          description: string | null
          id: string
          name_ar: string
          name_en: string
        }
        ComputedFields: never
        Insert: {
          category: string
          code: string
          created_at?: string
          description?: string | null
          id?: string
          name_ar: string
          name_en: string
        }
        Update: {
          category?: string
          code?: string
          created_at?: string
          description?: string | null
          id?: string
          name_ar?: string
          name_en?: string
        }
        Relationships: []
      }
      compliance_checks: {
        Row: {
          control_ref: string
          control_title: string
          created_at: string
          evidence: string | null
          framework: string
          id: string
          last_reviewed_at: string | null
          notes: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          control_ref: string
          control_title: string
          created_at?: string
          evidence?: string | null
          framework: string
          id?: string
          last_reviewed_at?: string | null
          notes?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          control_ref?: string
          control_title?: string
          created_at?: string
          evidence?: string | null
          framework?: string
          id?: string
          last_reviewed_at?: string | null
          notes?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      contact_submissions: {
        Row: {
          created_at: string
          email: string
          handled_at: string | null
          handled_by: string | null
          id: string
          locale: string
          message: string
          name: string
          organization: string | null
          plan_code: string | null
          sender_hash: string | null
          source_path: string | null
          status: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          handled_at?: string | null
          handled_by?: string | null
          id?: string
          locale?: string
          message: string
          name: string
          organization?: string | null
          plan_code?: string | null
          sender_hash?: string | null
          source_path?: string | null
          status?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          handled_at?: string | null
          handled_by?: string | null
          id?: string
          locale?: string
          message?: string
          name?: string
          organization?: string | null
          plan_code?: string | null
          sender_hash?: string | null
          source_path?: string | null
          status?: string
          user_id?: string | null
        }
        Relationships: []
      }
      content_activity_log: {
        Row: {
          action: string
          actor_id: string | null
          content_id: string | null
          created_at: string
          details: NonNullable<Json>
          id: string
          new_status: string | null
          old_status: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          content_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          new_status?: string | null
          old_status?: string | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          content_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          new_status?: string | null
          old_status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "content_activity_log_content_id_fkey"
            columns: ["content_id"]
            isOneToOne: false
            referencedRelation: "content_items"
            referencedColumns: ["id"]
          },
        ]
      }
      content_items: {
        Row: {
          ar_enabled: boolean
          body_ar: string | null
          body_en: string | null
          content_type: string
          created_at: string
          created_by: string | null
          display_order: number
          en_enabled: boolean
          freshness_score: number
          id: string
          is_featured: boolean
          is_visible: boolean
          last_reviewed_at: string | null
          og_image_url: string | null
          publish_at: string | null
          route_path: string | null
          search_index: boolean
          seo_description_ar: string | null
          seo_description_en: string | null
          seo_title_ar: string | null
          seo_title_en: string | null
          show_in_nav: boolean
          show_on_homepage: boolean
          slug: string
          source_url: string | null
          standard_code: string | null
          status: string
          summary_ar: string | null
          summary_en: string | null
          title_ar: string
          title_en: string
          unpublish_at: string | null
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          ar_enabled?: boolean
          body_ar?: string | null
          body_en?: string | null
          content_type: string
          created_at?: string
          created_by?: string | null
          display_order?: number
          en_enabled?: boolean
          freshness_score?: number
          id?: string
          is_featured?: boolean
          is_visible?: boolean
          last_reviewed_at?: string | null
          og_image_url?: string | null
          publish_at?: string | null
          route_path?: string | null
          search_index?: boolean
          seo_description_ar?: string | null
          seo_description_en?: string | null
          seo_title_ar?: string | null
          seo_title_en?: string | null
          show_in_nav?: boolean
          show_on_homepage?: boolean
          slug: string
          source_url?: string | null
          standard_code?: string | null
          status?: string
          summary_ar?: string | null
          summary_en?: string | null
          title_ar?: string
          title_en?: string
          unpublish_at?: string | null
          updated_at?: string
          version?: number
        }
        Update: {
          ar_enabled?: boolean
          body_ar?: string | null
          body_en?: string | null
          content_type?: string
          created_at?: string
          created_by?: string | null
          display_order?: number
          en_enabled?: boolean
          freshness_score?: number
          id?: string
          is_featured?: boolean
          is_visible?: boolean
          last_reviewed_at?: string | null
          og_image_url?: string | null
          publish_at?: string | null
          route_path?: string | null
          search_index?: boolean
          seo_description_ar?: string | null
          seo_description_en?: string | null
          seo_title_ar?: string | null
          seo_title_en?: string | null
          show_in_nav?: boolean
          show_on_homepage?: boolean
          slug?: string
          source_url?: string | null
          standard_code?: string | null
          status?: string
          summary_ar?: string | null
          summary_en?: string | null
          title_ar?: string
          title_en?: string
          unpublish_at?: string | null
          updated_at?: string
          version?: number
        }
        Relationships: []
      }
      content_versions: {
        Row: {
          content_id: string
          created_at: string
          created_by: string | null
          id: string
          note: string | null
          snapshot: NonNullable<Json>
          version: number
        }
        ComputedFields: never
        Insert: {
          content_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          note?: string | null
          snapshot: NonNullable<Json>
          version: number
        }
        Update: {
          content_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          note?: string | null
          snapshot?: NonNullable<Json>
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "content_versions_content_id_fkey"
            columns: ["content_id"]
            isOneToOne: false
            referencedRelation: "content_items"
            referencedColumns: ["id"]
          },
        ]
      }
      contract_obligations: {
        Row: {
          contract_id: string
          created_at: string
          description: string
          due_date: string | null
          id: string
          party: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          contract_id: string
          created_at?: string
          description: string
          due_date?: string | null
          id?: string
          party?: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          contract_id?: string
          created_at?: string
          description?: string
          due_date?: string | null
          id?: string
          party?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "contract_obligations_contract_id_fkey"
            columns: ["contract_id"]
            isOneToOne: false
            referencedRelation: "contracts"
            referencedColumns: ["id"]
          },
        ]
      }
      contracts: {
        Row: {
          ai_clauses: Json | null
          ai_risk_flags: Json | null
          ai_summary: string | null
          auto_renew: boolean
          contract_type: string
          counterparty: string
          created_at: string
          currency: string
          end_date: string | null
          id: string
          notice_days: number
          source_text: string | null
          start_date: string | null
          status: string
          title: string
          updated_at: string
          user_id: string
          value: number | null
        }
        ComputedFields: never
        Insert: {
          ai_clauses?: Json | null
          ai_risk_flags?: Json | null
          ai_summary?: string | null
          auto_renew?: boolean
          contract_type?: string
          counterparty: string
          created_at?: string
          currency?: string
          end_date?: string | null
          id?: string
          notice_days?: number
          source_text?: string | null
          start_date?: string | null
          status?: string
          title: string
          updated_at?: string
          user_id: string
          value?: number | null
        }
        Update: {
          ai_clauses?: Json | null
          ai_risk_flags?: Json | null
          ai_summary?: string | null
          auto_renew?: boolean
          contract_type?: string
          counterparty?: string
          created_at?: string
          currency?: string
          end_date?: string | null
          id?: string
          notice_days?: number
          source_text?: string | null
          start_date?: string | null
          status?: string
          title?: string
          updated_at?: string
          user_id?: string
          value?: number | null
        }
        Relationships: []
      }
      corporate_events: {
        Row: {
          body_ar: string | null
          body_en: string | null
          created_at: string
          due_at: string | null
          event_type: string
          id: string
          resolved_at: string | null
          session_id: string | null
          severity: string
          status: string
          title_ar: string
          title_en: string
          updated_at: string
          user_id: string
          xp_reward: number
        }
        ComputedFields: never
        Insert: {
          body_ar?: string | null
          body_en?: string | null
          created_at?: string
          due_at?: string | null
          event_type: string
          id?: string
          resolved_at?: string | null
          session_id?: string | null
          severity?: string
          status?: string
          title_ar: string
          title_en: string
          updated_at?: string
          user_id: string
          xp_reward?: number
        }
        Update: {
          body_ar?: string | null
          body_en?: string | null
          created_at?: string
          due_at?: string | null
          event_type?: string
          id?: string
          resolved_at?: string | null
          session_id?: string | null
          severity?: string
          status?: string
          title_ar?: string
          title_en?: string
          updated_at?: string
          user_id?: string
          xp_reward?: number
        }
        Relationships: []
      }
      cost_centers: {
        Row: {
          budget: number
          code: string
          company_id: string
          created_at: string
          id: string
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          budget?: number
          code: string
          company_id: string
          created_at?: string
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          budget?: number
          code?: string
          company_id?: string
          created_at?: string
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cost_centers_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "virtual_companies"
            referencedColumns: ["id"]
          },
        ]
      }
      countries: {
        Row: {
          code: string
          created_at: string
          currency_code: string
          currency_symbol: string
          id: string
          is_active: boolean
          name_ar: string
          name_en: string
          vat_rate: number | null
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          currency_code: string
          currency_symbol: string
          id?: string
          is_active?: boolean
          name_ar: string
          name_en: string
          vat_rate?: number | null
        }
        Update: {
          code?: string
          created_at?: string
          currency_code?: string
          currency_symbol?: string
          id?: string
          is_active?: boolean
          name_ar?: string
          name_en?: string
          vat_rate?: number | null
        }
        Relationships: []
      }
      crm_customers: {
        Row: {
          created_at: string
          email: string | null
          id: string
          lifetime_value: number
          name: string
          notes: string | null
          phone: string | null
          segment: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          id?: string
          lifetime_value?: number
          name: string
          notes?: string | null
          phone?: string | null
          segment?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string | null
          id?: string
          lifetime_value?: number
          name?: string
          notes?: string | null
          phone?: string | null
          segment?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      currencies: {
        Row: {
          code: string
          created_at: string
          is_active: boolean
          name_ar: string
          name_en: string
          symbol: string | null
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          is_active?: boolean
          name_ar: string
          name_en: string
          symbol?: string | null
        }
        Update: {
          code?: string
          created_at?: string
          is_active?: boolean
          name_ar?: string
          name_en?: string
          symbol?: string | null
        }
        Relationships: []
      }
      cv_analyses: {
        Row: {
          ai_feedback: string | null
          ai_score: number | null
          created_at: string
          fields: Json | null
          file_name: string | null
          id: string
          language: string | null
          raw_text: string | null
          recommended_level: string | null
          skills: Json | null
          summary: string | null
          user_id: string
          years_experience: number | null
        }
        ComputedFields: never
        Insert: {
          ai_feedback?: string | null
          ai_score?: number | null
          created_at?: string
          fields?: Json | null
          file_name?: string | null
          id?: string
          language?: string | null
          raw_text?: string | null
          recommended_level?: string | null
          skills?: Json | null
          summary?: string | null
          user_id: string
          years_experience?: number | null
        }
        Update: {
          ai_feedback?: string | null
          ai_score?: number | null
          created_at?: string
          fields?: Json | null
          file_name?: string | null
          id?: string
          language?: string | null
          raw_text?: string | null
          recommended_level?: string | null
          skills?: Json | null
          summary?: string | null
          user_id?: string
          years_experience?: number | null
        }
        Relationships: []
      }
      cv_drafts: {
        Row: {
          created_at: string
          data: NonNullable<Json>
          id: string
          name: string
          template: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          name?: string
          template?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          name?: string
          template?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      daily_case_studies: {
        Row: {
          case_date: string
          created_at: string
          difficulty: string | null
          id: string
          ifrs_topics: string[] | null
          industry: string | null
          questions: NonNullable<Json>
          scenario: string
          title: string
        }
        ComputedFields: never
        Insert: {
          case_date: string
          created_at?: string
          difficulty?: string | null
          id?: string
          ifrs_topics?: string[] | null
          industry?: string | null
          questions?: NonNullable<Json>
          scenario: string
          title: string
        }
        Update: {
          case_date?: string
          created_at?: string
          difficulty?: string | null
          id?: string
          ifrs_topics?: string[] | null
          industry?: string | null
          questions?: NonNullable<Json>
          scenario?: string
          title?: string
        }
        Relationships: []
      }
      daily_schedules: {
        Row: {
          created_at: string
          generated_by: string
          id: string
          items: NonNullable<Json>
          schedule_date: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          generated_by?: string
          id?: string
          items?: NonNullable<Json>
          schedule_date: string
          user_id: string
        }
        Update: {
          created_at?: string
          generated_by?: string
          id?: string
          items?: NonNullable<Json>
          schedule_date?: string
          user_id?: string
        }
        Relationships: []
      }
      departments: {
        Row: {
          code: string
          company_id: string
          created_at: string
          id: string
          manager_name: string | null
          name_ar: string
          name_en: string
          parent_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code: string
          company_id: string
          created_at?: string
          id?: string
          manager_name?: string | null
          name_ar: string
          name_en: string
          parent_id?: string | null
          updated_at?: string
        }
        Update: {
          code?: string
          company_id?: string
          created_at?: string
          id?: string
          manager_name?: string | null
          name_ar?: string
          name_en?: string
          parent_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "departments_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "virtual_companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "departments_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
        ]
      }
      document_analyses: {
        Row: {
          ai_summary: string | null
          created_at: string
          doc_type: string
          extracted: Json | null
          id: string
          risk_flags: Json | null
          source_text: string
          title: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ai_summary?: string | null
          created_at?: string
          doc_type?: string
          extracted?: Json | null
          id?: string
          risk_flags?: Json | null
          source_text: string
          title?: string | null
          user_id: string
        }
        Update: {
          ai_summary?: string | null
          created_at?: string
          doc_type?: string
          extracted?: Json | null
          id?: string
          risk_flags?: Json | null
          source_text?: string
          title?: string | null
          user_id?: string
        }
        Relationships: []
      }
      documents_registry: {
        Row: {
          created_at: string
          doc_date: string
          doc_no: string
          doc_type: string
          expiry_date: string | null
          file_url: string | null
          id: string
          notes: string | null
          party: string | null
          status: string
          tags: string | null
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          doc_date?: string
          doc_no: string
          doc_type: string
          expiry_date?: string | null
          file_url?: string | null
          id?: string
          notes?: string | null
          party?: string | null
          status?: string
          tags?: string | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          doc_date?: string
          doc_no?: string
          doc_type?: string
          expiry_date?: string | null
          file_url?: string | null
          id?: string
          notes?: string | null
          party?: string | null
          status?: string
          tags?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      employee_identities: {
        Row: {
          badge_no: string
          corp_email: string
          created_at: string
          department_name: string
          employee_no: string
          hire_date: string
          id: string
          laptop_id: string
          manager_email: string
          manager_name: string
          office_location: string | null
          session_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          badge_no: string
          corp_email: string
          created_at?: string
          department_name: string
          employee_no: string
          hire_date?: string
          id?: string
          laptop_id: string
          manager_email: string
          manager_name: string
          office_location?: string | null
          session_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          badge_no?: string
          corp_email?: string
          created_at?: string
          department_name?: string
          employee_no?: string
          hire_date?: string
          id?: string
          laptop_id?: string
          manager_email?: string
          manager_name?: string
          office_location?: string | null
          session_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "employee_identities_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: true
            referencedRelation: "workspace_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      employment_contracts: {
        Row: {
          benefits: Json | null
          contract_html: string | null
          created_at: string
          currency: string | null
          daily_end_time: string | null
          daily_start_time: string | null
          end_date: string | null
          id: string
          job_title: string
          job_title_ar: string | null
          notice_period_days: number | null
          offer_id: string | null
          probation_months: number | null
          salary: number | null
          signature_name: string | null
          signed_at: string | null
          special_terms: Json | null
          start_date: string | null
          status: string
          training_completion_required: boolean | null
          training_path: Json | null
          updated_at: string
          user_id: string
          virtual_company_id: string | null
          working_days: string | null
          working_hours_per_week: number | null
        }
        ComputedFields: never
        Insert: {
          benefits?: Json | null
          contract_html?: string | null
          created_at?: string
          currency?: string | null
          daily_end_time?: string | null
          daily_start_time?: string | null
          end_date?: string | null
          id?: string
          job_title: string
          job_title_ar?: string | null
          notice_period_days?: number | null
          offer_id?: string | null
          probation_months?: number | null
          salary?: number | null
          signature_name?: string | null
          signed_at?: string | null
          special_terms?: Json | null
          start_date?: string | null
          status?: string
          training_completion_required?: boolean | null
          training_path?: Json | null
          updated_at?: string
          user_id: string
          virtual_company_id?: string | null
          working_days?: string | null
          working_hours_per_week?: number | null
        }
        Update: {
          benefits?: Json | null
          contract_html?: string | null
          created_at?: string
          currency?: string | null
          daily_end_time?: string | null
          daily_start_time?: string | null
          end_date?: string | null
          id?: string
          job_title?: string
          job_title_ar?: string | null
          notice_period_days?: number | null
          offer_id?: string | null
          probation_months?: number | null
          salary?: number | null
          signature_name?: string | null
          signed_at?: string | null
          special_terms?: Json | null
          start_date?: string | null
          status?: string
          training_completion_required?: boolean | null
          training_path?: Json | null
          updated_at?: string
          user_id?: string
          virtual_company_id?: string | null
          working_days?: string | null
          working_hours_per_week?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "employment_contracts_offer_id_fkey"
            columns: ["offer_id"]
            isOneToOne: false
            referencedRelation: "virtual_offers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employment_contracts_virtual_company_id_fkey"
            columns: ["virtual_company_id"]
            isOneToOne: false
            referencedRelation: "virtual_companies"
            referencedColumns: ["id"]
          },
        ]
      }
      entitlements: {
        Row: {
          created_at: string
          expires_at: string | null
          granted_at: string
          id: string
          resource_code: string
          source: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at?: string | null
          granted_at?: string
          id?: string
          resource_code: string
          source?: string
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string | null
          granted_at?: string
          id?: string
          resource_code?: string
          source?: string
          user_id?: string
        }
        Relationships: []
      }
      equity_movements: {
        Row: {
          created_at: string
          description: string | null
          id: string
          movement_date: string
          movement_type: string
          other_comprehensive: number
          period: string
          reserves: number
          retained_earnings: number
          share_capital: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          movement_date?: string
          movement_type: string
          other_comprehensive?: number
          period: string
          reserves?: number
          retained_earnings?: number
          share_capital?: number
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          movement_date?: string
          movement_type?: string
          other_comprehensive?: number
          period?: string
          reserves?: number
          retained_earnings?: number
          share_capital?: number
          user_id?: string
        }
        Relationships: []
      }
      erp_accounts: {
        Row: {
          code: string
          created_at: string
          id: string
          ifrs_reference: string | null
          ipsas_reference: string | null
          is_active: boolean
          name_ar: string
          name_en: string
          session_id: string | null
          type: Database["public"]["Enums"]["account_type"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          id?: string
          ifrs_reference?: string | null
          ipsas_reference?: string | null
          is_active?: boolean
          name_ar: string
          name_en: string
          session_id?: string | null
          type: Database["public"]["Enums"]["account_type"]
          user_id: string
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          ifrs_reference?: string | null
          ipsas_reference?: string | null
          is_active?: boolean
          name_ar?: string
          name_en?: string
          session_id?: string | null
          type?: Database["public"]["Enums"]["account_type"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "erp_accounts_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "workspace_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      erp_customer_invoices: {
        Row: {
          created_at: string
          customer_id: string
          doc_number: string
          gross_amount: number
          id: string
          invoice_date: string
          journal_entry_id: string | null
          net_amount: number
          posting_date: string
          tax_amount: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_id: string
          doc_number: string
          gross_amount?: number
          id?: string
          invoice_date?: string
          journal_entry_id?: string | null
          net_amount?: number
          posting_date?: string
          tax_amount?: number
          user_id: string
        }
        Update: {
          created_at?: string
          customer_id?: string
          doc_number?: string
          gross_amount?: number
          id?: string
          invoice_date?: string
          journal_entry_id?: string | null
          net_amount?: number
          posting_date?: string
          tax_amount?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "erp_customer_invoices_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "erp_customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "erp_customer_invoices_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "erp_journal_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      erp_customers: {
        Row: {
          code: string
          country: string | null
          created_at: string
          credit_limit: number | null
          id: string
          name: string
          session_id: string | null
          tax_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          country?: string | null
          created_at?: string
          credit_limit?: number | null
          id?: string
          name: string
          session_id?: string | null
          tax_id?: string | null
          user_id: string
        }
        Update: {
          code?: string
          country?: string | null
          created_at?: string
          credit_limit?: number | null
          id?: string
          name?: string
          session_id?: string | null
          tax_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "erp_customers_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "workspace_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      erp_dynamics_invoices: {
        Row: {
          amount: number
          created_at: string
          doc_number: string
          id: string
          invoice_date: string
          journal_entry_id: string | null
          legal_entity: string | null
          tax: number
          user_id: string
          vendor_name: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          doc_number: string
          id?: string
          invoice_date: string
          journal_entry_id?: string | null
          legal_entity?: string | null
          tax?: number
          user_id: string
          vendor_name: string
        }
        Update: {
          amount?: number
          created_at?: string
          doc_number?: string
          id?: string
          invoice_date?: string
          journal_entry_id?: string | null
          legal_entity?: string | null
          tax?: number
          user_id?: string
          vendor_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "erp_dynamics_invoices_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "erp_journal_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      erp_goods_receipts: {
        Row: {
          created_at: string
          gr_number: string
          id: string
          journal_entry_id: string | null
          po_id: string | null
          receipt_date: string
          session_id: string | null
          total_amount: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          gr_number: string
          id?: string
          journal_entry_id?: string | null
          po_id?: string | null
          receipt_date?: string
          session_id?: string | null
          total_amount?: number
          user_id: string
        }
        Update: {
          created_at?: string
          gr_number?: string
          id?: string
          journal_entry_id?: string | null
          po_id?: string | null
          receipt_date?: string
          session_id?: string | null
          total_amount?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "erp_goods_receipts_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "erp_journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "erp_goods_receipts_po_id_fkey"
            columns: ["po_id"]
            isOneToOne: false
            referencedRelation: "erp_purchase_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "erp_goods_receipts_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "workspace_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      erp_journal_entries: {
        Row: {
          company_id: string | null
          created_at: string
          currency_code: string | null
          description: string
          entry_date: string
          entry_no: number
          exchange_rate: number | null
          id: string
          posted_at: string | null
          profit_center_id: string | null
          session_id: string | null
          status: Database["public"]["Enums"]["journal_status"]
          total_amount: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          company_id?: string | null
          created_at?: string
          currency_code?: string | null
          description: string
          entry_date?: string
          entry_no?: number
          exchange_rate?: number | null
          id?: string
          posted_at?: string | null
          profit_center_id?: string | null
          session_id?: string | null
          status?: Database["public"]["Enums"]["journal_status"]
          total_amount?: number
          user_id: string
        }
        Update: {
          company_id?: string | null
          created_at?: string
          currency_code?: string | null
          description?: string
          entry_date?: string
          entry_no?: number
          exchange_rate?: number | null
          id?: string
          posted_at?: string | null
          profit_center_id?: string | null
          session_id?: string | null
          status?: Database["public"]["Enums"]["journal_status"]
          total_amount?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "erp_journal_entries_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "virtual_companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "erp_journal_entries_profit_center_id_fkey"
            columns: ["profit_center_id"]
            isOneToOne: false
            referencedRelation: "profit_centers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "erp_journal_entries_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "workspace_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      erp_journal_lines: {
        Row: {
          account_id: string
          credit: number
          debit: number
          entry_id: string
          id: string
          line_description: string | null
          position: number
        }
        ComputedFields: never
        Insert: {
          account_id: string
          credit?: number
          debit?: number
          entry_id: string
          id?: string
          line_description?: string | null
          position?: number
        }
        Update: {
          account_id?: string
          credit?: number
          debit?: number
          entry_id?: string
          id?: string
          line_description?: string | null
          position?: number
        }
        Relationships: [
          {
            foreignKeyName: "erp_journal_lines_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "erp_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "erp_journal_lines_entry_id_fkey"
            columns: ["entry_id"]
            isOneToOne: false
            referencedRelation: "erp_journal_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      erp_netsuite_invoices: {
        Row: {
          amount: number
          created_at: string
          doc_number: string
          id: string
          invoice_date: string
          journal_entry_id: string | null
          party_name: string
          subsidiary: string | null
          tax: number
          txn_type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          doc_number: string
          id?: string
          invoice_date: string
          journal_entry_id?: string | null
          party_name: string
          subsidiary?: string | null
          tax?: number
          txn_type?: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          doc_number?: string
          id?: string
          invoice_date?: string
          journal_entry_id?: string | null
          party_name?: string
          subsidiary?: string | null
          tax?: number
          txn_type?: string
          user_id?: string
        }
        Relationships: []
      }
      erp_odoo_invoices: {
        Row: {
          amount: number
          company_name: string | null
          created_at: string
          doc_number: string
          id: string
          invoice_date: string
          journal_entry_id: string | null
          move_type: string
          partner_name: string
          tax: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          company_name?: string | null
          created_at?: string
          doc_number: string
          id?: string
          invoice_date: string
          journal_entry_id?: string | null
          move_type?: string
          partner_name: string
          tax?: number
          user_id: string
        }
        Update: {
          amount?: number
          company_name?: string | null
          created_at?: string
          doc_number?: string
          id?: string
          invoice_date?: string
          journal_entry_id?: string | null
          move_type?: string
          partner_name?: string
          tax?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "erp_odoo_invoices_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "erp_journal_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      erp_oracle_invoices: {
        Row: {
          amount: number
          business_unit: string | null
          created_at: string
          doc_number: string
          id: string
          invoice_date: string
          journal_entry_id: string | null
          supplier_name: string
          tax: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          business_unit?: string | null
          created_at?: string
          doc_number: string
          id?: string
          invoice_date: string
          journal_entry_id?: string | null
          supplier_name: string
          tax?: number
          user_id: string
        }
        Update: {
          amount?: number
          business_unit?: string | null
          created_at?: string
          doc_number?: string
          id?: string
          invoice_date?: string
          journal_entry_id?: string | null
          supplier_name?: string
          tax?: number
          user_id?: string
        }
        Relationships: []
      }
      erp_po_lines: {
        Row: {
          gl_account_id: string | null
          id: string
          material: string
          net_amount: number
          po_id: string
          position: number
          quantity: number
          tax_rate: number | null
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          gl_account_id?: string | null
          id?: string
          material: string
          net_amount: number
          po_id: string
          position: number
          quantity: number
          tax_rate?: number | null
          unit_price: number
        }
        Update: {
          gl_account_id?: string | null
          id?: string
          material?: string
          net_amount?: number
          po_id?: string
          position?: number
          quantity?: number
          tax_rate?: number | null
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "erp_po_lines_gl_account_id_fkey"
            columns: ["gl_account_id"]
            isOneToOne: false
            referencedRelation: "erp_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "erp_po_lines_po_id_fkey"
            columns: ["po_id"]
            isOneToOne: false
            referencedRelation: "erp_purchase_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      erp_purchase_orders: {
        Row: {
          created_at: string
          currency: string | null
          id: string
          notes: string | null
          po_date: string
          po_number: string
          session_id: string | null
          status: string
          total_amount: number
          user_id: string
          vendor_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          currency?: string | null
          id?: string
          notes?: string | null
          po_date?: string
          po_number: string
          session_id?: string | null
          status?: string
          total_amount?: number
          user_id: string
          vendor_id: string
        }
        Update: {
          created_at?: string
          currency?: string | null
          id?: string
          notes?: string | null
          po_date?: string
          po_number?: string
          session_id?: string | null
          status?: string
          total_amount?: number
          user_id?: string
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "erp_purchase_orders_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "workspace_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "erp_purchase_orders_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "erp_vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      erp_qb_invoices: {
        Row: {
          amount: number
          created_at: string
          doc_number: string
          id: string
          journal_entry_id: string | null
          memo: string | null
          party_name: string
          tax: number
          txn_date: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          doc_number: string
          id?: string
          journal_entry_id?: string | null
          memo?: string | null
          party_name: string
          tax?: number
          txn_date: string
          type?: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          doc_number?: string
          id?: string
          journal_entry_id?: string | null
          memo?: string | null
          party_name?: string
          tax?: number
          txn_date?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      erp_sage_invoices: {
        Row: {
          amount: number
          created_at: string
          doc_number: string
          id: string
          invoice_date: string
          journal_entry_id: string | null
          site: string | null
          supplier_name: string
          tax: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          doc_number: string
          id?: string
          invoice_date: string
          journal_entry_id?: string | null
          site?: string | null
          supplier_name: string
          tax?: number
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          doc_number?: string
          id?: string
          invoice_date?: string
          journal_entry_id?: string | null
          site?: string | null
          supplier_name?: string
          tax?: number
          user_id?: string
        }
        Relationships: []
      }
      erp_vendor_invoices: {
        Row: {
          created_at: string
          doc_number: string
          gross_amount: number
          id: string
          invoice_date: string
          journal_entry_id: string | null
          net_amount: number
          po_id: string | null
          posting_date: string
          reference: string | null
          session_id: string | null
          status: string
          tax_amount: number
          user_id: string
          vendor_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          doc_number: string
          gross_amount?: number
          id?: string
          invoice_date?: string
          journal_entry_id?: string | null
          net_amount?: number
          po_id?: string | null
          posting_date?: string
          reference?: string | null
          session_id?: string | null
          status?: string
          tax_amount?: number
          user_id: string
          vendor_id: string
        }
        Update: {
          created_at?: string
          doc_number?: string
          gross_amount?: number
          id?: string
          invoice_date?: string
          journal_entry_id?: string | null
          net_amount?: number
          po_id?: string | null
          posting_date?: string
          reference?: string | null
          session_id?: string | null
          status?: string
          tax_amount?: number
          user_id?: string
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "erp_vendor_invoices_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "erp_journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "erp_vendor_invoices_po_id_fkey"
            columns: ["po_id"]
            isOneToOne: false
            referencedRelation: "erp_purchase_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "erp_vendor_invoices_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "workspace_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "erp_vendor_invoices_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "erp_vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      erp_vendors: {
        Row: {
          code: string
          country: string | null
          created_at: string
          id: string
          name: string
          payment_terms: string | null
          session_id: string | null
          tax_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          country?: string | null
          created_at?: string
          id?: string
          name: string
          payment_terms?: string | null
          session_id?: string | null
          tax_id?: string | null
          user_id: string
        }
        Update: {
          code?: string
          country?: string | null
          created_at?: string
          id?: string
          name?: string
          payment_terms?: string | null
          session_id?: string | null
          tax_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "erp_vendors_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "workspace_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      erp_vi_lines: {
        Row: {
          amount: number
          cost_center: string | null
          description: string | null
          gl_account_id: string
          id: string
          invoice_id: string
          position: number
          tax_rate: number | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          cost_center?: string | null
          description?: string | null
          gl_account_id: string
          id?: string
          invoice_id: string
          position: number
          tax_rate?: number | null
        }
        Update: {
          amount?: number
          cost_center?: string | null
          description?: string | null
          gl_account_id?: string
          id?: string
          invoice_id?: string
          position?: number
          tax_rate?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "erp_vi_lines_gl_account_id_fkey"
            columns: ["gl_account_id"]
            isOneToOne: false
            referencedRelation: "erp_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "erp_vi_lines_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "erp_vendor_invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      erp_workday_invoices: {
        Row: {
          amount: number
          company: string | null
          created_at: string
          doc_number: string
          id: string
          invoice_date: string
          journal_entry_id: string | null
          supplier_name: string
          tax: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          company?: string | null
          created_at?: string
          doc_number: string
          id?: string
          invoice_date: string
          journal_entry_id?: string | null
          supplier_name: string
          tax?: number
          user_id: string
        }
        Update: {
          amount?: number
          company?: string | null
          created_at?: string
          doc_number?: string
          id?: string
          invoice_date?: string
          journal_entry_id?: string | null
          supplier_name?: string
          tax?: number
          user_id?: string
        }
        Relationships: []
      }
      esg_metrics: {
        Row: {
          category: string
          created_at: string
          id: string
          metric: string
          notes: string | null
          period: string
          unit: string | null
          user_id: string
          value: number
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          id?: string
          metric: string
          notes?: string | null
          period: string
          unit?: string | null
          user_id: string
          value?: number
        }
        Update: {
          category?: string
          created_at?: string
          id?: string
          metric?: string
          notes?: string | null
          period?: string
          unit?: string | null
          user_id?: string
          value?: number
        }
        Relationships: []
      }
      exchange_rates: {
        Row: {
          base_currency: string
          created_at: string
          id: string
          quote_currency: string
          rate: number
          rate_date: string
          source: string | null
        }
        ComputedFields: never
        Insert: {
          base_currency: string
          created_at?: string
          id?: string
          quote_currency: string
          rate: number
          rate_date?: string
          source?: string | null
        }
        Update: {
          base_currency?: string
          created_at?: string
          id?: string
          quote_currency?: string
          rate?: number
          rate_date?: string
          source?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "exchange_rates_base_currency_fkey"
            columns: ["base_currency"]
            isOneToOne: false
            referencedRelation: "currencies"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "exchange_rates_quote_currency_fkey"
            columns: ["quote_currency"]
            isOneToOne: false
            referencedRelation: "currencies"
            referencedColumns: ["code"]
          },
        ]
      }
      fiscal_years: {
        Row: {
          company_id: string | null
          created_at: string
          created_by: string | null
          end_date: string
          id: string
          is_current: boolean | null
          name: string
          start_date: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          company_id?: string | null
          created_at?: string
          created_by?: string | null
          end_date: string
          id?: string
          is_current?: boolean | null
          name: string
          start_date: string
          status?: string
          updated_at?: string
        }
        Update: {
          company_id?: string | null
          created_at?: string
          created_by?: string | null
          end_date?: string
          id?: string
          is_current?: boolean | null
          name?: string
          start_date?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fiscal_years_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "virtual_companies"
            referencedColumns: ["id"]
          },
        ]
      }
      fixed_assets: {
        Row: {
          accumulated_depreciation: number
          acquisition_date: string
          asset_code: string
          category: string | null
          cost: number
          created_at: string
          id: string
          name: string
          salvage_value: number
          status: string
          updated_at: string
          useful_life_years: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          accumulated_depreciation?: number
          acquisition_date?: string
          asset_code: string
          category?: string | null
          cost?: number
          created_at?: string
          id?: string
          name: string
          salvage_value?: number
          status?: string
          updated_at?: string
          useful_life_years?: number
          user_id: string
        }
        Update: {
          accumulated_depreciation?: number
          acquisition_date?: string
          asset_code?: string
          category?: string | null
          cost?: number
          created_at?: string
          id?: string
          name?: string
          salvage_value?: number
          status?: string
          updated_at?: string
          useful_life_years?: number
          user_id?: string
        }
        Relationships: []
      }
      fl_announcements: {
        Row: {
          body: string | null
          company_id: string
          created_at: string
          id: string
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          company_id: string
          created_at?: string
          id?: string
          title: string
          user_id: string
        }
        Update: {
          body?: string | null
          company_id?: string
          created_at?: string
          id?: string
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fl_announcements_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "fl_companies"
            referencedColumns: ["id"]
          },
        ]
      }
      fl_companies: {
        Row: {
          brand_color: string | null
          cash: number
          created_at: string
          goal: string | null
          id: string
          industry: string
          level: number
          logo_url: string | null
          mission: string | null
          name: string
          owner_id: string
          reputation: number
          slug: string
          updated_at: string
          xp: number
        }
        ComputedFields: never
        Insert: {
          brand_color?: string | null
          cash?: number
          created_at?: string
          goal?: string | null
          id?: string
          industry: string
          level?: number
          logo_url?: string | null
          mission?: string | null
          name: string
          owner_id: string
          reputation?: number
          slug: string
          updated_at?: string
          xp?: number
        }
        Update: {
          brand_color?: string | null
          cash?: number
          created_at?: string
          goal?: string | null
          id?: string
          industry?: string
          level?: number
          logo_url?: string | null
          mission?: string | null
          name?: string
          owner_id?: string
          reputation?: number
          slug?: string
          updated_at?: string
          xp?: number
        }
        Relationships: []
      }
      fl_invites: {
        Row: {
          code: string
          company_id: string
          created_at: string
          created_by: string
          expires_at: string
          id: string
          role: string
          used_at: string | null
          used_by: string | null
        }
        ComputedFields: never
        Insert: {
          code: string
          company_id: string
          created_at?: string
          created_by: string
          expires_at?: string
          id?: string
          role?: string
          used_at?: string | null
          used_by?: string | null
        }
        Update: {
          code?: string
          company_id?: string
          created_at?: string
          created_by?: string
          expires_at?: string
          id?: string
          role?: string
          used_at?: string | null
          used_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fl_invites_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "fl_companies"
            referencedColumns: ["id"]
          },
        ]
      }
      fl_members: {
        Row: {
          company_id: string
          id: string
          joined_at: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          id?: string
          joined_at?: string
          role?: string
          user_id: string
        }
        Update: {
          company_id?: string
          id?: string
          joined_at?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fl_members_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "fl_companies"
            referencedColumns: ["id"]
          },
        ]
      }
      fl_messages: {
        Row: {
          body: string
          company_id: string
          created_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          company_id: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          body?: string
          company_id?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fl_messages_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "fl_companies"
            referencedColumns: ["id"]
          },
        ]
      }
      fl_missions: {
        Row: {
          cash_reward: number
          company_id: string
          completed_at: string | null
          completed_by: string | null
          created_at: string
          description_ar: string | null
          description_en: string | null
          id: string
          mission_key: string
          status: string
          title_ar: string
          title_en: string
          xp_reward: number
        }
        ComputedFields: never
        Insert: {
          cash_reward?: number
          company_id: string
          completed_at?: string | null
          completed_by?: string | null
          created_at?: string
          description_ar?: string | null
          description_en?: string | null
          id?: string
          mission_key: string
          status?: string
          title_ar: string
          title_en: string
          xp_reward?: number
        }
        Update: {
          cash_reward?: number
          company_id?: string
          completed_at?: string | null
          completed_by?: string | null
          created_at?: string
          description_ar?: string | null
          description_en?: string | null
          id?: string
          mission_key?: string
          status?: string
          title_ar?: string
          title_en?: string
          xp_reward?: number
        }
        Relationships: [
          {
            foreignKeyName: "fl_missions_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "fl_companies"
            referencedColumns: ["id"]
          },
        ]
      }
      fl_products: {
        Row: {
          company_id: string
          cost: number
          created_at: string
          id: string
          name: string
          price: number
          sku: string | null
          stock: number
        }
        ComputedFields: never
        Insert: {
          company_id: string
          cost?: number
          created_at?: string
          id?: string
          name: string
          price?: number
          sku?: string | null
          stock?: number
        }
        Update: {
          company_id?: string
          cost?: number
          created_at?: string
          id?: string
          name?: string
          price?: number
          sku?: string | null
          stock?: number
        }
        Relationships: [
          {
            foreignKeyName: "fl_products_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "fl_companies"
            referencedColumns: ["id"]
          },
        ]
      }
      fl_transactions: {
        Row: {
          cash_delta: number
          company_id: string
          id: string
          meta: NonNullable<Json>
          note: string | null
          occurred_at: string
          product_id: string | null
          quantity: number | null
          reputation_delta: number
          txn_type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cash_delta?: number
          company_id: string
          id?: string
          meta?: NonNullable<Json>
          note?: string | null
          occurred_at?: string
          product_id?: string | null
          quantity?: number | null
          reputation_delta?: number
          txn_type: string
          user_id: string
        }
        Update: {
          cash_delta?: number
          company_id?: string
          id?: string
          meta?: NonNullable<Json>
          note?: string | null
          occurred_at?: string
          product_id?: string | null
          quantity?: number | null
          reputation_delta?: number
          txn_type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fl_transactions_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "fl_companies"
            referencedColumns: ["id"]
          },
        ]
      }
      fraud_alerts: {
        Row: {
          created_at: string
          details: Json | null
          entry_id: string | null
          finding: string
          id: string
          rule: string
          severity: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          details?: Json | null
          entry_id?: string | null
          finding: string
          id?: string
          rule: string
          severity?: string
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          details?: Json | null
          entry_id?: string | null
          finding?: string
          id?: string
          rule?: string
          severity?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fraud_alerts_entry_id_fkey"
            columns: ["entry_id"]
            isOneToOne: false
            referencedRelation: "erp_journal_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      gfs_coa_accounts: {
        Row: {
          classification: string
          code: string
          cofog_code: string | null
          created_at: string
          economic_code: string | null
          id: string
          name_ar: string
          name_en: string
          parent_code: string | null
        }
        ComputedFields: never
        Insert: {
          classification: string
          code: string
          cofog_code?: string | null
          created_at?: string
          economic_code?: string | null
          id?: string
          name_ar: string
          name_en: string
          parent_code?: string | null
        }
        Update: {
          classification?: string
          code?: string
          cofog_code?: string | null
          created_at?: string
          economic_code?: string | null
          id?: string
          name_ar?: string
          name_en?: string
          parent_code?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "gfs_coa_accounts_parent_code_fkey"
            columns: ["parent_code"]
            isOneToOne: false
            referencedRelation: "gfs_coa_accounts"
            referencedColumns: ["code"]
          },
        ]
      }
      gov_entities: {
        Row: {
          country: string | null
          created_at: string
          entity_type: string
          id: string
          is_controlling: boolean
          name_ar: string
          name_en: string
          parent_entity_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          country?: string | null
          created_at?: string
          entity_type: string
          id?: string
          is_controlling?: boolean
          name_ar: string
          name_en: string
          parent_entity_id?: string | null
          user_id: string
        }
        Update: {
          country?: string | null
          created_at?: string
          entity_type?: string
          id?: string
          is_controlling?: boolean
          name_ar?: string
          name_en?: string
          parent_entity_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "gov_entities_parent_entity_id_fkey"
            columns: ["parent_entity_id"]
            isOneToOne: false
            referencedRelation: "gov_entities"
            referencedColumns: ["id"]
          },
        ]
      }
      gov_entity_members: {
        Row: {
          created_at: string
          entity_id: string
          id: string
          role: Database["public"]["Enums"]["gov_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          entity_id: string
          id?: string
          role?: Database["public"]["Enums"]["gov_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          entity_id?: string
          id?: string
          role?: Database["public"]["Enums"]["gov_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "gov_entity_members_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "gov_entities"
            referencedColumns: ["id"]
          },
        ]
      }
      industries: {
        Row: {
          created_at: string
          description_ar: string | null
          description_en: string | null
          icon: string | null
          id: string
          is_active: boolean
          name_ar: string
          name_en: string
          slug: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description_ar?: string | null
          description_en?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean
          name_ar: string
          name_en: string
          slug: string
        }
        Update: {
          created_at?: string
          description_ar?: string | null
          description_en?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean
          name_ar?: string
          name_en?: string
          slug?: string
        }
        Relationships: []
      }
      industry_coa_templates: {
        Row: {
          account_code: string
          account_name_ar: string
          account_name_en: string
          account_type: string
          id: string
          ifrs_reference: string | null
          industry_code: string
          industry_name_ar: string
          industry_name_en: string
          ipsas_reference: string | null
          notes: string | null
        }
        ComputedFields: never
        Insert: {
          account_code: string
          account_name_ar: string
          account_name_en: string
          account_type: string
          id?: string
          ifrs_reference?: string | null
          industry_code: string
          industry_name_ar: string
          industry_name_en: string
          ipsas_reference?: string | null
          notes?: string | null
        }
        Update: {
          account_code?: string
          account_name_ar?: string
          account_name_en?: string
          account_type?: string
          id?: string
          ifrs_reference?: string | null
          industry_code?: string
          industry_name_ar?: string
          industry_name_en?: string
          ipsas_reference?: string | null
          notes?: string | null
        }
        Relationships: []
      }
      industry_je_templates: {
        Row: {
          created_at: string
          framework: string
          id: string
          industry_code: string
          lines: NonNullable<Json>
          name_ar: string
          name_en: string
          scenario_ar: string | null
          scenario_en: string | null
          standard_ref: string | null
          template_code: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          framework?: string
          id?: string
          industry_code: string
          lines?: NonNullable<Json>
          name_ar: string
          name_en: string
          scenario_ar?: string | null
          scenario_en?: string | null
          standard_ref?: string | null
          template_code: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          framework?: string
          id?: string
          industry_code?: string
          lines?: NonNullable<Json>
          name_ar?: string
          name_en?: string
          scenario_ar?: string | null
          scenario_en?: string | null
          standard_ref?: string | null
          template_code?: string
          updated_at?: string
        }
        Relationships: []
      }
      integration_keys: {
        Row: {
          api_key: string | null
          config: NonNullable<Json>
          created_at: string
          enabled: boolean
          id: string
          label: string | null
          provider: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          api_key?: string | null
          config?: NonNullable<Json>
          created_at?: string
          enabled?: boolean
          id?: string
          label?: string | null
          provider: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          api_key?: string | null
          config?: NonNullable<Json>
          created_at?: string
          enabled?: boolean
          id?: string
          label?: string | null
          provider?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      internal_emails: {
        Row: {
          body: string
          created_at: string
          direction: string
          from_name: string
          from_role: string | null
          id: string
          is_read: boolean
          related_task_id: string | null
          session_id: string
          subject: string
          to_name: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          direction: string
          from_name: string
          from_role?: string | null
          id?: string
          is_read?: boolean
          related_task_id?: string | null
          session_id: string
          subject: string
          to_name: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          direction?: string
          from_name?: string
          from_role?: string | null
          id?: string
          is_read?: boolean
          related_task_id?: string | null
          session_id?: string
          subject?: string
          to_name?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "internal_emails_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "workspace_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      interview_messages: {
        Row: {
          content: string
          created_at: string
          explanation_ar: string | null
          explanation_en: string | null
          id: string
          interview_id: string
          persona: string | null
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          explanation_ar?: string | null
          explanation_en?: string | null
          id?: string
          interview_id: string
          persona?: string | null
          role: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          explanation_ar?: string | null
          explanation_en?: string | null
          id?: string
          interview_id?: string
          persona?: string | null
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "interview_messages_interview_id_fkey"
            columns: ["interview_id"]
            isOneToOne: false
            referencedRelation: "interviews"
            referencedColumns: ["id"]
          },
        ]
      }
      interview_scorecards: {
        Row: {
          accounting_score: number
          behavioral_score: number
          communication_score: number
          created_at: string
          erp_score: number
          id: string
          ifrs_score: number
          interview_id: string
          ipsas_score: number
          language_score: number
          overall_score: number
          recommendation: string | null
          recommended_path: Json | null
          strengths: string[] | null
          technical_score: number
          user_id: string
          weaknesses: string[] | null
        }
        ComputedFields: never
        Insert: {
          accounting_score?: number
          behavioral_score?: number
          communication_score?: number
          created_at?: string
          erp_score?: number
          id?: string
          ifrs_score?: number
          interview_id: string
          ipsas_score?: number
          language_score?: number
          overall_score?: number
          recommendation?: string | null
          recommended_path?: Json | null
          strengths?: string[] | null
          technical_score?: number
          user_id: string
          weaknesses?: string[] | null
        }
        Update: {
          accounting_score?: number
          behavioral_score?: number
          communication_score?: number
          created_at?: string
          erp_score?: number
          id?: string
          ifrs_score?: number
          interview_id?: string
          ipsas_score?: number
          language_score?: number
          overall_score?: number
          recommendation?: string | null
          recommended_path?: Json | null
          strengths?: string[] | null
          technical_score?: number
          user_id?: string
          weaknesses?: string[] | null
        }
        Relationships: [
          {
            foreignKeyName: "interview_scorecards_interview_id_fkey"
            columns: ["interview_id"]
            isOneToOne: true
            referencedRelation: "interviews"
            referencedColumns: ["id"]
          },
        ]
      }
      interviews: {
        Row: {
          communication_score: number | null
          completed_at: string | null
          created_at: string
          decision: string | null
          id: string
          job_level_id: string | null
          language: string
          overall_score: number | null
          panel_members: Json | null
          started_at: string
          status: string
          strengths: Json | null
          summary: string | null
          technical_score: number | null
          training_plan: Json | null
          updated_at: string
          user_id: string
          virtual_company_id: string | null
          weaknesses: Json | null
        }
        ComputedFields: never
        Insert: {
          communication_score?: number | null
          completed_at?: string | null
          created_at?: string
          decision?: string | null
          id?: string
          job_level_id?: string | null
          language?: string
          overall_score?: number | null
          panel_members?: Json | null
          started_at?: string
          status?: string
          strengths?: Json | null
          summary?: string | null
          technical_score?: number | null
          training_plan?: Json | null
          updated_at?: string
          user_id: string
          virtual_company_id?: string | null
          weaknesses?: Json | null
        }
        Update: {
          communication_score?: number | null
          completed_at?: string | null
          created_at?: string
          decision?: string | null
          id?: string
          job_level_id?: string | null
          language?: string
          overall_score?: number | null
          panel_members?: Json | null
          started_at?: string
          status?: string
          strengths?: Json | null
          summary?: string | null
          technical_score?: number | null
          training_plan?: Json | null
          updated_at?: string
          user_id?: string
          virtual_company_id?: string | null
          weaknesses?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "interviews_job_level_id_fkey"
            columns: ["job_level_id"]
            isOneToOne: false
            referencedRelation: "job_levels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "interviews_virtual_company_id_fkey"
            columns: ["virtual_company_id"]
            isOneToOne: false
            referencedRelation: "virtual_companies"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_issues: {
        Row: {
          cogs_amount: number
          created_at: string
          id: string
          issue_date: string
          item_id: string
          method: string
          quantity: number
          reference: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cogs_amount?: number
          created_at?: string
          id?: string
          issue_date?: string
          item_id: string
          method?: string
          quantity: number
          reference?: string | null
          user_id: string
        }
        Update: {
          cogs_amount?: number
          created_at?: string
          id?: string
          issue_date?: string
          item_id?: string
          method?: string
          quantity?: number
          reference?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_issues_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "inventory_items"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_items: {
        Row: {
          category: string | null
          created_at: string
          id: string
          name: string
          quantity: number
          reorder_level: number
          sku: string
          unit_cost: number
          updated_at: string
          user_id: string
          warehouse: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          id?: string
          name: string
          quantity?: number
          reorder_level?: number
          sku: string
          unit_cost?: number
          updated_at?: string
          user_id: string
          warehouse?: string | null
        }
        Update: {
          category?: string | null
          created_at?: string
          id?: string
          name?: string
          quantity?: number
          reorder_level?: number
          sku?: string
          unit_cost?: number
          updated_at?: string
          user_id?: string
          warehouse?: string | null
        }
        Relationships: []
      }
      inventory_layers: {
        Row: {
          created_at: string
          id: string
          item_id: string
          quantity: number
          receipt_date: string
          reference: string | null
          remaining_qty: number
          unit_cost: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          item_id: string
          quantity: number
          receipt_date?: string
          reference?: string | null
          remaining_qty: number
          unit_cost: number
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          item_id?: string
          quantity?: number
          receipt_date?: string
          reference?: string | null
          remaining_qty?: number
          unit_cost?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_layers_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "inventory_items"
            referencedColumns: ["id"]
          },
        ]
      }
      investments: {
        Row: {
          amount_invested: number
          asset_class: string
          created_at: string
          currency: string | null
          current_value: number | null
          expected_return: number | null
          id: string
          instrument: string
          maturity_date: string | null
          notes: string | null
          purchase_date: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount_invested: number
          asset_class?: string
          created_at?: string
          currency?: string | null
          current_value?: number | null
          expected_return?: number | null
          id?: string
          instrument: string
          maturity_date?: string | null
          notes?: string | null
          purchase_date?: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          amount_invested?: number
          asset_class?: string
          created_at?: string
          currency?: string | null
          current_value?: number | null
          expected_return?: number | null
          id?: string
          instrument?: string
          maturity_date?: string | null
          notes?: string | null
          purchase_date?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      ipsas_disclosure_notes: {
        Row: {
          created_at: string
          id: string
          note_body_ar: string | null
          note_body_en: string | null
          note_title_ar: string | null
          note_title_en: string | null
          standard_ref: string
          statement_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          note_body_ar?: string | null
          note_body_en?: string | null
          note_title_ar?: string | null
          note_title_en?: string | null
          standard_ref: string
          statement_id: string
        }
        Update: {
          created_at?: string
          id?: string
          note_body_ar?: string | null
          note_body_en?: string | null
          note_title_ar?: string | null
          note_title_en?: string | null
          standard_ref?: string
          statement_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ipsas_disclosure_notes_statement_id_fkey"
            columns: ["statement_id"]
            isOneToOne: false
            referencedRelation: "ipsas_financial_statements"
            referencedColumns: ["id"]
          },
        ]
      }
      ipsas_financial_statements: {
        Row: {
          basis: string
          created_at: string
          entity_id: string
          fiscal_year: string
          generated_at: string | null
          id: string
          period: string
          statement_type: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          basis?: string
          created_at?: string
          entity_id: string
          fiscal_year: string
          generated_at?: string | null
          id?: string
          period: string
          statement_type: string
          status?: string
          user_id: string
        }
        Update: {
          basis?: string
          created_at?: string
          entity_id?: string
          fiscal_year?: string
          generated_at?: string | null
          id?: string
          period?: string
          statement_type?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ipsas_financial_statements_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "gov_entities"
            referencedColumns: ["id"]
          },
        ]
      }
      ipsas_reports: {
        Row: {
          basis: string
          created_at: string
          data: NonNullable<Json>
          entity_name: string
          id: string
          period: string
          report_type: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          basis?: string
          created_at?: string
          data?: NonNullable<Json>
          entity_name: string
          id?: string
          period: string
          report_type: string
          status?: string
          user_id: string
        }
        Update: {
          basis?: string
          created_at?: string
          data?: NonNullable<Json>
          entity_name?: string
          id?: string
          period?: string
          report_type?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      ipsas_statement_lines: {
        Row: {
          amount: number
          comparative_amount: number | null
          created_at: string
          gfs_account_code: string | null
          id: string
          line_label_ar: string | null
          line_label_en: string | null
          sort_order: number
          statement_id: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          comparative_amount?: number | null
          created_at?: string
          gfs_account_code?: string | null
          id?: string
          line_label_ar?: string | null
          line_label_en?: string | null
          sort_order?: number
          statement_id: string
        }
        Update: {
          amount?: number
          comparative_amount?: number | null
          created_at?: string
          gfs_account_code?: string | null
          id?: string
          line_label_ar?: string | null
          line_label_en?: string | null
          sort_order?: number
          statement_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ipsas_statement_lines_gfs_account_code_fkey"
            columns: ["gfs_account_code"]
            isOneToOne: false
            referencedRelation: "gfs_coa_accounts"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "ipsas_statement_lines_statement_id_fkey"
            columns: ["statement_id"]
            isOneToOne: false
            referencedRelation: "ipsas_financial_statements"
            referencedColumns: ["id"]
          },
        ]
      }
      job_applications: {
        Row: {
          ai_analysis: Json | null
          ai_score: number | null
          cover_letter: string | null
          created_at: string
          id: string
          interview_id: string | null
          resume_text: string | null
          status: string
          updated_at: string
          user_id: string
          vacancy_id: string
        }
        ComputedFields: never
        Insert: {
          ai_analysis?: Json | null
          ai_score?: number | null
          cover_letter?: string | null
          created_at?: string
          id?: string
          interview_id?: string | null
          resume_text?: string | null
          status?: string
          updated_at?: string
          user_id: string
          vacancy_id: string
        }
        Update: {
          ai_analysis?: Json | null
          ai_score?: number | null
          cover_letter?: string | null
          created_at?: string
          id?: string
          interview_id?: string | null
          resume_text?: string | null
          status?: string
          updated_at?: string
          user_id?: string
          vacancy_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "job_applications_interview_id_fkey"
            columns: ["interview_id"]
            isOneToOne: false
            referencedRelation: "interviews"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_applications_vacancy_id_fkey"
            columns: ["vacancy_id"]
            isOneToOne: false
            referencedRelation: "job_vacancies"
            referencedColumns: ["id"]
          },
        ]
      }
      job_competency_requirements: {
        Row: {
          competency_id: string
          created_at: string
          id: string
          job_level_id: string
          required_level: number
        }
        ComputedFields: never
        Insert: {
          competency_id: string
          created_at?: string
          id?: string
          job_level_id: string
          required_level?: number
        }
        Update: {
          competency_id?: string
          created_at?: string
          id?: string
          job_level_id?: string
          required_level?: number
        }
        Relationships: [
          {
            foreignKeyName: "job_competency_requirements_competency_id_fkey"
            columns: ["competency_id"]
            isOneToOne: false
            referencedRelation: "competencies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_competency_requirements_job_level_id_fkey"
            columns: ["job_level_id"]
            isOneToOne: false
            referencedRelation: "job_levels"
            referencedColumns: ["id"]
          },
        ]
      }
      job_grades: {
        Row: {
          company_id: string | null
          created_at: string
          description: string | null
          id: string
          level: number
          max_salary: number
          min_salary: number
          title_ar: string
          title_en: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          company_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          level: number
          max_salary?: number
          min_salary?: number
          title_ar: string
          title_en: string
          updated_at?: string
        }
        Update: {
          company_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          level?: number
          max_salary?: number
          min_salary?: number
          title_ar?: string
          title_en?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "job_grades_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "virtual_companies"
            referencedColumns: ["id"]
          },
        ]
      }
      job_levels: {
        Row: {
          category: string | null
          created_at: string
          description_ar: string | null
          description_en: string | null
          id: string
          is_active: boolean
          name_ar: string
          name_en: string
          rank: number
          slug: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          description_ar?: string | null
          description_en?: string | null
          id?: string
          is_active?: boolean
          name_ar: string
          name_en: string
          rank?: number
          slug: string
        }
        Update: {
          category?: string | null
          created_at?: string
          description_ar?: string | null
          description_en?: string | null
          id?: string
          is_active?: boolean
          name_ar?: string
          name_en?: string
          rank?: number
          slug?: string
        }
        Relationships: []
      }
      job_vacancies: {
        Row: {
          closes_at: string | null
          company_id: string
          created_at: string
          description: string | null
          id: string
          job_level_id: string | null
          posted_at: string
          requirements: string[] | null
          responsibilities: string[] | null
          status: string
          title_ar: string
          title_en: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          closes_at?: string | null
          company_id: string
          created_at?: string
          description?: string | null
          id?: string
          job_level_id?: string | null
          posted_at?: string
          requirements?: string[] | null
          responsibilities?: string[] | null
          status?: string
          title_ar: string
          title_en: string
          updated_at?: string
        }
        Update: {
          closes_at?: string | null
          company_id?: string
          created_at?: string
          description?: string | null
          id?: string
          job_level_id?: string | null
          posted_at?: string
          requirements?: string[] | null
          responsibilities?: string[] | null
          status?: string
          title_ar?: string
          title_en?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "job_vacancies_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "virtual_companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_vacancies_job_level_id_fkey"
            columns: ["job_level_id"]
            isOneToOne: false
            referencedRelation: "job_levels"
            referencedColumns: ["id"]
          },
        ]
      }
      journey_quest_progress: {
        Row: {
          completed_at: string
          id: string
          stage_key: string
          task_key: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string
          id?: string
          stage_key: string
          task_key: string
          user_id: string
        }
        Update: {
          completed_at?: string
          id?: string
          stage_key?: string
          task_key?: string
          user_id?: string
        }
        Relationships: []
      }
      kb_documents: {
        Row: {
          chunk_index: number
          content: string
          created_at: string
          embedding: string | null
          framework: string
          id: string
          metadata: NonNullable<Json>
          source: string
          title: string
        }
        ComputedFields: never
        Insert: {
          chunk_index?: number
          content: string
          created_at?: string
          embedding?: string | null
          framework: string
          id?: string
          metadata?: NonNullable<Json>
          source: string
          title: string
        }
        Update: {
          chunk_index?: number
          content?: string
          created_at?: string
          embedding?: string | null
          framework?: string
          id?: string
          metadata?: NonNullable<Json>
          source?: string
          title?: string
        }
        Relationships: []
      }
      knowledge_documents: {
        Row: {
          category: string | null
          content: string
          created_at: string
          id: string
          source_url: string | null
          tags: string[] | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          content: string
          created_at?: string
          id?: string
          source_url?: string | null
          tags?: string[] | null
          title: string
          user_id: string
        }
        Update: {
          category?: string | null
          content?: string
          created_at?: string
          id?: string
          source_url?: string | null
          tags?: string[] | null
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      live_cohorts: {
        Row: {
          capacity: number | null
          created_at: string
          curriculum_slug: string | null
          description: string | null
          ends_at: string
          id: string
          instructor_id: string | null
          starts_at: string
          title: string
        }
        ComputedFields: never
        Insert: {
          capacity?: number | null
          created_at?: string
          curriculum_slug?: string | null
          description?: string | null
          ends_at: string
          id?: string
          instructor_id?: string | null
          starts_at: string
          title: string
        }
        Update: {
          capacity?: number | null
          created_at?: string
          curriculum_slug?: string | null
          description?: string | null
          ends_at?: string
          id?: string
          instructor_id?: string | null
          starts_at?: string
          title?: string
        }
        Relationships: []
      }
      loans: {
        Row: {
          created_at: string
          currency: string | null
          id: string
          interest_rate: number | null
          lender: string
          loan_type: string
          notes: string | null
          outstanding: number | null
          principal: number
          start_date: string
          status: string
          term_months: number | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          currency?: string | null
          id?: string
          interest_rate?: number | null
          lender: string
          loan_type?: string
          notes?: string | null
          outstanding?: number | null
          principal: number
          start_date?: string
          status?: string
          term_months?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          currency?: string | null
          id?: string
          interest_rate?: number | null
          lender?: string
          loan_type?: string
          notes?: string | null
          outstanding?: number | null
          principal?: number
          start_date?: string
          status?: string
          term_months?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      manager_messages: {
        Row: {
          content: string
          created_at: string
          id: string
          role: string
          session_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          role: string
          session_id: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          role?: string
          session_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "manager_messages_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "workspace_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      marketplace_listings: {
        Row: {
          cover_url: string | null
          created_at: string
          description: string | null
          downloads: number | null
          id: string
          is_published: boolean
          kind: string
          owner_id: string
          payload: NonNullable<Json>
          price_credits: number
          rating: number | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cover_url?: string | null
          created_at?: string
          description?: string | null
          downloads?: number | null
          id?: string
          is_published?: boolean
          kind: string
          owner_id: string
          payload?: NonNullable<Json>
          price_credits?: number
          rating?: number | null
          title: string
          updated_at?: string
        }
        Update: {
          cover_url?: string | null
          created_at?: string
          description?: string | null
          downloads?: number | null
          id?: string
          is_published?: boolean
          kind?: string
          owner_id?: string
          payload?: NonNullable<Json>
          price_credits?: number
          rating?: number | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      marketplace_purchases: {
        Row: {
          buyer_id: string
          created_at: string
          id: string
          listing_id: string
          price_credits: number
        }
        ComputedFields: never
        Insert: {
          buyer_id: string
          created_at?: string
          id?: string
          listing_id: string
          price_credits?: number
        }
        Update: {
          buyer_id?: string
          created_at?: string
          id?: string
          listing_id?: string
          price_credits?: number
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_purchases_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "marketplace_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      mentor_sessions: {
        Row: {
          created_at: string
          duration_minutes: number
          id: string
          mentee_id: string | null
          mentor_id: string
          notes: string | null
          price_credits: number
          scheduled_at: string
          status: string
          topic: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          duration_minutes?: number
          id?: string
          mentee_id?: string | null
          mentor_id: string
          notes?: string | null
          price_credits?: number
          scheduled_at: string
          status?: string
          topic: string
        }
        Update: {
          created_at?: string
          duration_minutes?: number
          id?: string
          mentee_id?: string | null
          mentor_id?: string
          notes?: string | null
          price_credits?: number
          scheduled_at?: string
          status?: string
          topic?: string
        }
        Relationships: []
      }
      mini_challenge_attempts: {
        Row: {
          challenge_key: string
          challenge_type: string
          created_at: string
          feedback: string | null
          id: string
          max_score: number
          passed: boolean
          payload: NonNullable<Json>
          score: number
          stage_key: string | null
          strengths: NonNullable<Json>
          user_id: string
          weak_areas: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          challenge_key: string
          challenge_type: string
          created_at?: string
          feedback?: string | null
          id?: string
          max_score?: number
          passed?: boolean
          payload?: NonNullable<Json>
          score?: number
          stage_key?: string | null
          strengths?: NonNullable<Json>
          user_id: string
          weak_areas?: NonNullable<Json>
        }
        Update: {
          challenge_key?: string
          challenge_type?: string
          created_at?: string
          feedback?: string | null
          id?: string
          max_score?: number
          passed?: boolean
          payload?: NonNullable<Json>
          score?: number
          stage_key?: string | null
          strengths?: NonNullable<Json>
          user_id?: string
          weak_areas?: NonNullable<Json>
        }
        Relationships: []
      }
      nft_certificates: {
        Row: {
          certificate_id: string | null
          chain: string
          contract_address: string | null
          created_at: string
          error: string | null
          id: string
          metadata: NonNullable<Json>
          metadata_uri: string | null
          status: string
          token_id: string | null
          tx_hash: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          certificate_id?: string | null
          chain?: string
          contract_address?: string | null
          created_at?: string
          error?: string | null
          id?: string
          metadata?: NonNullable<Json>
          metadata_uri?: string | null
          status?: string
          token_id?: string | null
          tx_hash?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          certificate_id?: string | null
          chain?: string
          contract_address?: string | null
          created_at?: string
          error?: string | null
          id?: string
          metadata?: NonNullable<Json>
          metadata_uri?: string | null
          status?: string
          token_id?: string | null
          tx_hash?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "nft_certificates_certificate_id_fkey"
            columns: ["certificate_id"]
            isOneToOne: false
            referencedRelation: "certificates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "nft_certificates_certificate_id_fkey"
            columns: ["certificate_id"]
            isOneToOne: false
            referencedRelation: "certificates_public"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string | null
          created_at: string
          id: string
          is_read: boolean
          link: string | null
          read_at: string | null
          title: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          link?: string | null
          read_at?: string | null
          title: string
          type?: string
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          link?: string | null
          read_at?: string | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      offer_letters: {
        Row: {
          application_id: string
          created_at: string
          currency: string
          id: string
          reference_no: string
          salary: number
          signed_at: string | null
          start_date: string
          status: string
          terms: Json | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          application_id: string
          created_at?: string
          currency?: string
          id?: string
          reference_no: string
          salary: number
          signed_at?: string | null
          start_date: string
          status?: string
          terms?: Json | null
          updated_at?: string
          user_id: string
        }
        Update: {
          application_id?: string
          created_at?: string
          currency?: string
          id?: string
          reference_no?: string
          salary?: number
          signed_at?: string | null
          start_date?: string
          status?: string
          terms?: Json | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "offer_letters_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "job_applications"
            referencedColumns: ["id"]
          },
        ]
      }
      office_calendar_events: {
        Row: {
          company_id: string | null
          created_at: string
          description: string | null
          ends_at: string
          event_type: string
          id: string
          location: string | null
          starts_at: string
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          company_id?: string | null
          created_at?: string
          description?: string | null
          ends_at: string
          event_type?: string
          id?: string
          location?: string | null
          starts_at: string
          title: string
          user_id: string
        }
        Update: {
          company_id?: string | null
          created_at?: string
          description?: string | null
          ends_at?: string
          event_type?: string
          id?: string
          location?: string | null
          starts_at?: string
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "office_calendar_events_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "virtual_companies"
            referencedColumns: ["id"]
          },
        ]
      }
      office_exercises: {
        Row: {
          app: string
          brief_ar: string
          brief_en: string
          competency_code: string | null
          difficulty: string
          estimated_minutes: number
          id: string
          slug: string
          sort_order: number
          title_ar: string
          title_en: string
        }
        ComputedFields: never
        Insert: {
          app: string
          brief_ar: string
          brief_en: string
          competency_code?: string | null
          difficulty?: string
          estimated_minutes?: number
          id?: string
          slug: string
          sort_order?: number
          title_ar: string
          title_en: string
        }
        Update: {
          app?: string
          brief_ar?: string
          brief_en?: string
          competency_code?: string | null
          difficulty?: string
          estimated_minutes?: number
          id?: string
          slug?: string
          sort_order?: number
          title_ar?: string
          title_en?: string
        }
        Relationships: [
          {
            foreignKeyName: "office_exercises_competency_code_fkey"
            columns: ["competency_code"]
            isOneToOne: false
            referencedRelation: "competencies"
            referencedColumns: ["code"]
          },
        ]
      }
      office_submissions: {
        Row: {
          ai_feedback: string | null
          ai_score: number | null
          created_at: string
          exercise_id: string
          id: string
          status: string
          submission: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ai_feedback?: string | null
          ai_score?: number | null
          created_at?: string
          exercise_id: string
          id?: string
          status?: string
          submission: string
          user_id: string
        }
        Update: {
          ai_feedback?: string | null
          ai_score?: number | null
          created_at?: string
          exercise_id?: string
          id?: string
          status?: string
          submission?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "office_submissions_exercise_id_fkey"
            columns: ["exercise_id"]
            isOneToOne: false
            referencedRelation: "office_exercises"
            referencedColumns: ["id"]
          },
        ]
      }
      page_visibility: {
        Row: {
          available_at: string | null
          category: string
          id: string
          is_visible: boolean
          label_ar: string
          label_en: string
          maintenance_mode: boolean
          message_ar: string | null
          message_en: string | null
          path: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          available_at?: string | null
          category?: string
          id?: string
          is_visible?: boolean
          label_ar: string
          label_en: string
          maintenance_mode?: boolean
          message_ar?: string | null
          message_en?: string | null
          path: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          available_at?: string | null
          category?: string
          id?: string
          is_visible?: boolean
          label_ar?: string
          label_en?: string
          maintenance_mode?: boolean
          message_ar?: string | null
          message_en?: string | null
          path?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      payment_transactions: {
        Row: {
          amount_cents: number
          created_at: string
          currency: string
          gateway: string
          gateway_txn_id: string | null
          id: string
          metadata: NonNullable<Json>
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          created_at?: string
          currency?: string
          gateway: string
          gateway_txn_id?: string | null
          id?: string
          metadata?: NonNullable<Json>
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          amount_cents?: number
          created_at?: string
          currency?: string
          gateway?: string
          gateway_txn_id?: string | null
          id?: string
          metadata?: NonNullable<Json>
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      paypal_settings: {
        Row: {
          enabled: boolean
          environment: string
          id: number
          last_sync_error: string | null
          plan_code: string
          plan_id_month: string | null
          plan_id_year: string | null
          product_id: string | null
          synced_currency: string | null
          synced_month_cents: number | null
          synced_year_cents: number | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          enabled?: boolean
          environment?: string
          id?: number
          last_sync_error?: string | null
          plan_code?: string
          plan_id_month?: string | null
          plan_id_year?: string | null
          product_id?: string | null
          synced_currency?: string | null
          synced_month_cents?: number | null
          synced_year_cents?: number | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          enabled?: boolean
          environment?: string
          id?: number
          last_sync_error?: string | null
          plan_code?: string
          plan_id_month?: string | null
          plan_id_year?: string | null
          product_id?: string | null
          synced_currency?: string | null
          synced_month_cents?: number | null
          synced_year_cents?: number | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      payroll_items: {
        Row: {
          allowances: number
          basic_salary: number
          created_at: string
          deductions: number
          employee_name: string
          id: string
          job_title: string | null
          net_pay: number
          run_id: string
          tax: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          allowances?: number
          basic_salary?: number
          created_at?: string
          deductions?: number
          employee_name: string
          id?: string
          job_title?: string | null
          net_pay?: number
          run_id: string
          tax?: number
          user_id: string
        }
        Update: {
          allowances?: number
          basic_salary?: number
          created_at?: string
          deductions?: number
          employee_name?: string
          id?: string
          job_title?: string | null
          net_pay?: number
          run_id?: string
          tax?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payroll_items_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "payroll_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      payroll_runs: {
        Row: {
          created_at: string
          deductions_total: number
          gross_total: number
          id: string
          net_total: number
          period: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deductions_total?: number
          gross_total?: number
          id?: string
          net_total?: number
          period: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          deductions_total?: number
          gross_total?: number
          id?: string
          net_total?: number
          period?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      performance_reviews: {
        Row: {
          ai_assessment: string | null
          created_at: string
          id: string
          manager_feedback: string | null
          next_level: number | null
          overall_score: number | null
          period_end: string
          period_start: string
          promotion_recommended: boolean
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ai_assessment?: string | null
          created_at?: string
          id?: string
          manager_feedback?: string | null
          next_level?: number | null
          overall_score?: number | null
          period_end: string
          period_start: string
          promotion_recommended?: boolean
          user_id: string
        }
        Update: {
          ai_assessment?: string | null
          created_at?: string
          id?: string
          manager_feedback?: string | null
          next_level?: number | null
          overall_score?: number | null
          period_end?: string
          period_start?: string
          promotion_recommended?: boolean
          user_id?: string
        }
        Relationships: []
      }
      permissions: {
        Row: {
          category: string
          code: string
          created_at: string
          description: string | null
          id: string
          name_ar: string
          name_en: string
        }
        ComputedFields: never
        Insert: {
          category: string
          code: string
          created_at?: string
          description?: string | null
          id?: string
          name_ar: string
          name_en: string
        }
        Update: {
          category?: string
          code?: string
          created_at?: string
          description?: string | null
          id?: string
          name_ar?: string
          name_en?: string
        }
        Relationships: []
      }
      points_ledger: {
        Row: {
          created_at: string
          delta: number
          id: string
          metadata: Json | null
          reason: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          delta: number
          id?: string
          metadata?: Json | null
          reason: string
          user_id: string
        }
        Update: {
          created_at?: string
          delta?: number
          id?: string
          metadata?: Json | null
          reason?: string
          user_id?: string
        }
        Relationships: []
      }
      points_shop_items: {
        Row: {
          active: boolean
          cost_points: number
          created_at: string
          description_ar: string | null
          description_en: string | null
          id: string
          item_type: string
          metadata: NonNullable<Json>
          name_ar: string
          name_en: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          cost_points: number
          created_at?: string
          description_ar?: string | null
          description_en?: string | null
          id?: string
          item_type: string
          metadata?: NonNullable<Json>
          name_ar: string
          name_en: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          cost_points?: number
          created_at?: string
          description_ar?: string | null
          description_en?: string | null
          id?: string
          item_type?: string
          metadata?: NonNullable<Json>
          name_ar?: string
          name_en?: string
          updated_at?: string
        }
        Relationships: []
      }
      pos_sale_lines: {
        Row: {
          created_at: string
          id: string
          item: string
          line_total: number
          qty: number
          sale_id: string
          unit_price: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          item: string
          line_total?: number
          qty?: number
          sale_id: string
          unit_price?: number
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          item?: string
          line_total?: number
          qty?: number
          sale_id?: string
          unit_price?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pos_sale_lines_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: false
            referencedRelation: "pos_sales"
            referencedColumns: ["id"]
          },
        ]
      }
      pos_sales: {
        Row: {
          created_at: string
          currency: string | null
          customer: string | null
          id: string
          payment_method: string | null
          receipt_no: string
          sale_date: string
          subtotal: number
          tax: number
          total: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          currency?: string | null
          customer?: string | null
          id?: string
          payment_method?: string | null
          receipt_no: string
          sale_date?: string
          subtotal?: number
          tax?: number
          total?: number
          user_id: string
        }
        Update: {
          created_at?: string
          currency?: string | null
          customer?: string | null
          id?: string
          payment_method?: string | null
          receipt_no?: string
          sale_date?: string
          subtotal?: number
          tax?: number
          total?: number
          user_id?: string
        }
        Relationships: []
      }
      procurement_requests: {
        Row: {
          created_at: string
          currency: string
          description: string | null
          id: string
          request_no: string
          status: string
          total: number
          updated_at: string
          user_id: string
          vendor: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          currency?: string
          description?: string | null
          id?: string
          request_no: string
          status?: string
          total?: number
          updated_at?: string
          user_id: string
          vendor: string
        }
        Update: {
          created_at?: string
          currency?: string
          description?: string | null
          id?: string
          request_no?: string
          status?: string
          total?: number
          updated_at?: string
          user_id?: string
          vendor?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          country: string | null
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          is_public: boolean
          professional_title: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          country?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          is_public?: boolean
          professional_title?: string | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          country?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          is_public?: boolean
          professional_title?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      profit_centers: {
        Row: {
          budget: number | null
          code: string
          company_id: string | null
          created_at: string
          id: string
          is_active: boolean
          manager_name: string | null
          name: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          budget?: number | null
          code: string
          company_id?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          manager_name?: string | null
          name: string
          user_id: string
        }
        Update: {
          budget?: number | null
          code?: string
          company_id?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          manager_name?: string | null
          name?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "profit_centers_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "virtual_companies"
            referencedColumns: ["id"]
          },
        ]
      }
      project_transactions: {
        Row: {
          amount: number
          created_at: string
          description: string | null
          id: string
          project_id: string
          txn_date: string
          txn_type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          created_at?: string
          description?: string | null
          id?: string
          project_id: string
          txn_date?: string
          txn_type: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          description?: string | null
          id?: string
          project_id?: string
          txn_date?: string
          txn_type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_transactions_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          actual_cost: number | null
          actual_revenue: number | null
          budget_amount: number | null
          client: string | null
          code: string
          created_at: string
          currency: string | null
          description: string | null
          end_date: string | null
          id: string
          name: string
          start_date: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          actual_cost?: number | null
          actual_revenue?: number | null
          budget_amount?: number | null
          client?: string | null
          code: string
          created_at?: string
          currency?: string | null
          description?: string | null
          end_date?: string | null
          id?: string
          name: string
          start_date?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          actual_cost?: number | null
          actual_revenue?: number | null
          budget_amount?: number | null
          client?: string | null
          code?: string
          created_at?: string
          currency?: string | null
          description?: string | null
          end_date?: string | null
          id?: string
          name?: string
          start_date?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      public_holidays: {
        Row: {
          company_id: string
          created_at: string
          holiday_date: string
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          holiday_date: string
          id?: string
          name: string
        }
        Update: {
          company_id?: string
          created_at?: string
          holiday_date?: string
          id?: string
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "public_holidays_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "virtual_companies"
            referencedColumns: ["id"]
          },
        ]
      }
      push_subscriptions: {
        Row: {
          created_at: string
          endpoint: string
          id: string
          keys: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          endpoint: string
          id?: string
          keys: NonNullable<Json>
          user_id: string
        }
        Update: {
          created_at?: string
          endpoint?: string
          id?: string
          keys?: NonNullable<Json>
          user_id?: string
        }
        Relationships: []
      }
      referrals: {
        Row: {
          created_at: string
          id: string
          referred_id: string
          referrer_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          referred_id: string
          referrer_id: string
        }
        Update: {
          created_at?: string
          id?: string
          referred_id?: string
          referrer_id?: string
        }
        Relationships: []
      }
      risk_register: {
        Row: {
          ai_assessment: Json | null
          category: string
          created_at: string
          description: string | null
          due_date: string | null
          id: string
          impact: number
          likelihood: number
          mitigation: string | null
          owner: string | null
          risk_score: number | null
          status: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ai_assessment?: Json | null
          category?: string
          created_at?: string
          description?: string | null
          due_date?: string | null
          id?: string
          impact?: number
          likelihood?: number
          mitigation?: string | null
          owner?: string | null
          risk_score?: never
          status?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          ai_assessment?: Json | null
          category?: string
          created_at?: string
          description?: string | null
          due_date?: string | null
          id?: string
          impact?: number
          likelihood?: number
          mitigation?: string | null
          owner?: string | null
          risk_score?: never
          status?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      role_permissions: {
        Row: {
          created_at: string
          id: string
          permission_id: string
          role: Database["public"]["Enums"]["app_role"]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          permission_id: string
          role: Database["public"]["Enums"]["app_role"]
        }
        Update: {
          created_at?: string
          id?: string
          permission_id?: string
          role?: Database["public"]["Enums"]["app_role"]
        }
        Relationships: [
          {
            foreignKeyName: "role_permissions_permission_id_fkey"
            columns: ["permission_id"]
            isOneToOne: false
            referencedRelation: "permissions"
            referencedColumns: ["id"]
          },
        ]
      }
      sales_invoices: {
        Row: {
          created_at: string
          customer: string
          id: string
          invoice_date: string
          invoice_no: string
          payment_method: string
          status: string
          subtotal: number
          tax: number
          total: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer: string
          id?: string
          invoice_date?: string
          invoice_no: string
          payment_method?: string
          status?: string
          subtotal?: number
          tax?: number
          total?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          customer?: string
          id?: string
          invoice_date?: string
          invoice_no?: string
          payment_method?: string
          status?: string
          subtotal?: number
          tax?: number
          total?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      seo_findings: {
        Row: {
          detected_at: string
          id: string
          issue_key: string
          message_ar: string
          message_en: string
          page_path: string
          severity: string
          status: string
        }
        ComputedFields: never
        Insert: {
          detected_at?: string
          id?: string
          issue_key: string
          message_ar?: string
          message_en?: string
          page_path: string
          severity?: string
          status?: string
        }
        Update: {
          detected_at?: string
          id?: string
          issue_key?: string
          message_ar?: string
          message_en?: string
          page_path?: string
          severity?: string
          status?: string
        }
        Relationships: []
      }
      seo_keywords: {
        Row: {
          created_at: string
          difficulty: number | null
          id: string
          intent: string
          keyword: string
          language: string
          notes: string | null
          priority: string
          status: string
          target_page: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          difficulty?: number | null
          id?: string
          intent?: string
          keyword: string
          language?: string
          notes?: string | null
          priority?: string
          status?: string
          target_page?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          difficulty?: number | null
          id?: string
          intent?: string
          keyword?: string
          language?: string
          notes?: string | null
          priority?: string
          status?: string
          target_page?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      simulation_scenarios: {
        Row: {
          category: string
          code: string
          competencies_tested: string[] | null
          created_at: string
          description: string | null
          difficulty: string
          duration_minutes: number | null
          expected_outcomes: Json | null
          id: string
          is_active: boolean
          steps: NonNullable<Json>
          title_ar: string
          title_en: string
          trigger_conditions: Json | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category: string
          code: string
          competencies_tested?: string[] | null
          created_at?: string
          description?: string | null
          difficulty?: string
          duration_minutes?: number | null
          expected_outcomes?: Json | null
          id?: string
          is_active?: boolean
          steps?: NonNullable<Json>
          title_ar: string
          title_en: string
          trigger_conditions?: Json | null
          updated_at?: string
        }
        Update: {
          category?: string
          code?: string
          competencies_tested?: string[] | null
          created_at?: string
          description?: string | null
          difficulty?: string
          duration_minutes?: number | null
          expected_outcomes?: Json | null
          id?: string
          is_active?: boolean
          steps?: NonNullable<Json>
          title_ar?: string
          title_en?: string
          trigger_conditions?: Json | null
          updated_at?: string
        }
        Relationships: []
      }
      site_content: {
        Row: {
          key: string
          page: string
          type: string
          updated_at: string
          updated_by: string | null
          value_ar: string | null
          value_en: string | null
        }
        ComputedFields: never
        Insert: {
          key: string
          page?: string
          type?: string
          updated_at?: string
          updated_by?: string | null
          value_ar?: string | null
          value_en?: string | null
        }
        Update: {
          key?: string
          page?: string
          type?: string
          updated_at?: string
          updated_by?: string | null
          value_ar?: string | null
          value_en?: string | null
        }
        Relationships: []
      }
      site_theme_settings: {
        Row: {
          active_theme: string
          id: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          active_theme?: string
          id?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          active_theme?: string
          id?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      standard_videos: {
        Row: {
          academy_slug: string
          created_at: string
          created_by: string | null
          duration_sec: number | null
          id: string
          language: string
          provider: string | null
          rights: string | null
          sort_order: number
          source: string | null
          standard_code: string
          status: string
          title: string
          transcript: string | null
          updated_at: string
          url: string
        }
        ComputedFields: never
        Insert: {
          academy_slug: string
          created_at?: string
          created_by?: string | null
          duration_sec?: number | null
          id?: string
          language?: string
          provider?: string | null
          rights?: string | null
          sort_order?: number
          source?: string | null
          standard_code: string
          status?: string
          title: string
          transcript?: string | null
          updated_at?: string
          url: string
        }
        Update: {
          academy_slug?: string
          created_at?: string
          created_by?: string | null
          duration_sec?: number | null
          id?: string
          language?: string
          provider?: string | null
          rights?: string | null
          sort_order?: number
          source?: string | null
          standard_code?: string
          status?: string
          title?: string
          transcript?: string | null
          updated_at?: string
          url?: string
        }
        Relationships: []
      }
      standards_config: {
        Row: {
          framework: string
          id: string
          is_active: boolean
          rule_json: NonNullable<Json>
          standard_code: string
          standard_name_ar: string
          standard_name_en: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          framework: string
          id?: string
          is_active?: boolean
          rule_json?: NonNullable<Json>
          standard_code: string
          standard_name_ar: string
          standard_name_en: string
          updated_at?: string
        }
        Update: {
          framework?: string
          id?: string
          is_active?: boolean
          rule_json?: NonNullable<Json>
          standard_code?: string
          standard_name_ar?: string
          standard_name_en?: string
          updated_at?: string
        }
        Relationships: []
      }
      standards_registry: {
        Row: {
          created_at: string
          current_version: string
          effective_date: string | null
          framework: string
          id: string
          last_checked_at: string | null
          name_ar: string
          name_en: string
          official_source_url: string | null
          published_date: string | null
          standard_code: string
          status: string
          summary_ar: string | null
          summary_en: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          current_version?: string
          effective_date?: string | null
          framework: string
          id?: string
          last_checked_at?: string | null
          name_ar?: string
          name_en?: string
          official_source_url?: string | null
          published_date?: string | null
          standard_code: string
          status?: string
          summary_ar?: string | null
          summary_en?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          current_version?: string
          effective_date?: string | null
          framework?: string
          id?: string
          last_checked_at?: string | null
          name_ar?: string
          name_en?: string
          official_source_url?: string | null
          published_date?: string | null
          standard_code?: string
          status?: string
          summary_ar?: string | null
          summary_en?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      standards_sources: {
        Row: {
          country: string | null
          created_at: string
          framework: string | null
          id: string
          is_active: boolean
          language: string
          last_checked_at: string | null
          last_success_at: string | null
          organization: string
          priority: number
          source_type: string
          updated_at: string
          url: string
        }
        ComputedFields: never
        Insert: {
          country?: string | null
          created_at?: string
          framework?: string | null
          id?: string
          is_active?: boolean
          language?: string
          last_checked_at?: string | null
          last_success_at?: string | null
          organization: string
          priority?: number
          source_type?: string
          updated_at?: string
          url: string
        }
        Update: {
          country?: string | null
          created_at?: string
          framework?: string | null
          id?: string
          is_active?: boolean
          language?: string
          last_checked_at?: string | null
          last_success_at?: string | null
          organization?: string
          priority?: number
          source_type?: string
          updated_at?: string
          url?: string
        }
        Relationships: []
      }
      standards_versions: {
        Row: {
          archived_at: string | null
          change_summary_ar: string | null
          change_summary_en: string | null
          created_at: string
          effective_date: string | null
          id: string
          is_current: boolean
          source_url: string | null
          standard_id: string
          version: string
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          change_summary_ar?: string | null
          change_summary_en?: string | null
          created_at?: string
          effective_date?: string | null
          id?: string
          is_current?: boolean
          source_url?: string | null
          standard_id: string
          version: string
        }
        Update: {
          archived_at?: string | null
          change_summary_ar?: string | null
          change_summary_en?: string | null
          created_at?: string
          effective_date?: string | null
          id?: string
          is_current?: boolean
          source_url?: string | null
          standard_id?: string
          version?: string
        }
        Relationships: [
          {
            foreignKeyName: "standards_versions_standard_id_fkey"
            columns: ["standard_id"]
            isOneToOne: false
            referencedRelation: "standards_registry"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_consents: {
        Row: {
          accepted_auto_renew: boolean
          accepted_no_refund: boolean
          billing: string
          created_at: string
          currency: string
          gateway: string
          gateway_subscription_id: string | null
          id: string
          paypal_environment: string | null
          paypal_plan_id: string | null
          plan_code: string
          price_cents: number
          terms_version: string
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          accepted_auto_renew: boolean
          accepted_no_refund: boolean
          billing: string
          created_at?: string
          currency: string
          gateway?: string
          gateway_subscription_id?: string | null
          id?: string
          paypal_environment?: string | null
          paypal_plan_id?: string | null
          plan_code: string
          price_cents: number
          terms_version: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          accepted_auto_renew?: boolean
          accepted_no_refund?: boolean
          billing?: string
          created_at?: string
          currency?: string
          gateway?: string
          gateway_subscription_id?: string | null
          id?: string
          paypal_environment?: string | null
          paypal_plan_id?: string | null
          plan_code?: string
          price_cents?: number
          terms_version?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      subscription_plans: {
        Row: {
          code: string
          created_at: string
          currency: string
          description_ar: string | null
          description_en: string | null
          features: NonNullable<Json>
          id: string
          is_active: boolean
          name_ar: string
          name_en: string
          price_month_cents: number
          price_year_cents: number
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          currency?: string
          description_ar?: string | null
          description_en?: string | null
          features?: NonNullable<Json>
          id?: string
          is_active?: boolean
          name_ar: string
          name_en: string
          price_month_cents?: number
          price_year_cents?: number
          sort_order?: number
          updated_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          currency?: string
          description_ar?: string | null
          description_en?: string | null
          features?: NonNullable<Json>
          id?: string
          is_active?: boolean
          name_ar?: string
          name_en?: string
          price_month_cents?: number
          price_year_cents?: number
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      tax_returns: {
        Row: {
          created_at: string
          id: string
          notes: string | null
          period: string
          status: string
          tax_due: number
          tax_rate: number
          tax_type: string
          taxable_amount: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          notes?: string | null
          period: string
          status?: string
          tax_due?: number
          tax_rate?: number
          tax_type: string
          taxable_amount?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          notes?: string | null
          period?: string
          status?: string
          tax_due?: number
          tax_rate?: number
          tax_type?: string
          taxable_amount?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      tenant_branding: {
        Row: {
          created_at: string
          custom_domain: string | null
          display_name: string
          hero_tagline: string | null
          hero_tagline_ar: string | null
          id: string
          logo_url: string | null
          primary_color: string | null
          tenant_slug: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          custom_domain?: string | null
          display_name: string
          hero_tagline?: string | null
          hero_tagline_ar?: string | null
          id?: string
          logo_url?: string | null
          primary_color?: string | null
          tenant_slug: string
        }
        Update: {
          created_at?: string
          custom_domain?: string | null
          display_name?: string
          hero_tagline?: string | null
          hero_tagline_ar?: string | null
          id?: string
          logo_url?: string | null
          primary_color?: string | null
          tenant_slug?: string
        }
        Relationships: []
      }
      training_industry_links: {
        Row: {
          academy_slug: string
          created_at: string
          id: string
          industry_code: string
          priority: number
        }
        ComputedFields: never
        Insert: {
          academy_slug: string
          created_at?: string
          id?: string
          industry_code: string
          priority?: number
        }
        Update: {
          academy_slug?: string
          created_at?: string
          id?: string
          industry_code?: string
          priority?: number
        }
        Relationships: []
      }
      treasury_accounts: {
        Row: {
          balance: number
          bank: string | null
          created_at: string
          currency: string
          id: string
          name: string
          opening_balance: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          balance?: number
          bank?: string | null
          created_at?: string
          currency?: string
          id?: string
          name: string
          opening_balance?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          balance?: number
          bank?: string | null
          created_at?: string
          currency?: string
          id?: string
          name?: string
          opening_balance?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      treasury_transactions: {
        Row: {
          account_id: string
          amount: number
          created_at: string
          description: string | null
          direction: string
          id: string
          tx_date: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          amount: number
          created_at?: string
          description?: string | null
          direction: string
          id?: string
          tx_date?: string
          user_id: string
        }
        Update: {
          account_id?: string
          amount?: number
          created_at?: string
          description?: string | null
          direction?: string
          id?: string
          tx_date?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "treasury_transactions_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "treasury_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      update_queue: {
        Row: {
          ai_draft: string | null
          confidence: number | null
          content_id: string | null
          created_at: string
          id: string
          priority: string
          reason_ar: string
          reason_en: string
          reviewed_at: string | null
          reviewed_by: string | null
          risk_level: string
          source_url: string | null
          standard_code: string | null
          status: string
          target_ref: string | null
        }
        ComputedFields: never
        Insert: {
          ai_draft?: string | null
          confidence?: number | null
          content_id?: string | null
          created_at?: string
          id?: string
          priority?: string
          reason_ar?: string
          reason_en?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          risk_level?: string
          source_url?: string | null
          standard_code?: string | null
          status?: string
          target_ref?: string | null
        }
        Update: {
          ai_draft?: string | null
          confidence?: number | null
          content_id?: string | null
          created_at?: string
          id?: string
          priority?: string
          reason_ar?: string
          reason_en?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          risk_level?: string
          source_url?: string | null
          standard_code?: string | null
          status?: string
          target_ref?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "update_queue_content_id_fkey"
            columns: ["content_id"]
            isOneToOne: false
            referencedRelation: "content_items"
            referencedColumns: ["id"]
          },
        ]
      }
      user_achievements: {
        Row: {
          achievement_code: string
          amount: number
          created_at: string
          evidence_ref: string | null
          evidence_type: string | null
          id: string
          occurred_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          achievement_code: string
          amount?: number
          created_at?: string
          evidence_ref?: string | null
          evidence_type?: string | null
          id?: string
          occurred_at?: string
          user_id: string
        }
        Update: {
          achievement_code?: string
          amount?: number
          created_at?: string
          evidence_ref?: string | null
          evidence_type?: string | null
          id?: string
          occurred_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_achievements_achievement_code_fkey"
            columns: ["achievement_code"]
            isOneToOne: false
            referencedRelation: "achievement_types"
            referencedColumns: ["code"]
          },
        ]
      }
      user_career_history: {
        Row: {
          company_id: string | null
          created_at: string
          end_date: string | null
          grade_id: string | null
          id: string
          job_level_id: string | null
          notes: string | null
          performance_score: number | null
          start_date: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          company_id?: string | null
          created_at?: string
          end_date?: string | null
          grade_id?: string | null
          id?: string
          job_level_id?: string | null
          notes?: string | null
          performance_score?: number | null
          start_date?: string
          user_id: string
        }
        Update: {
          company_id?: string | null
          created_at?: string
          end_date?: string | null
          grade_id?: string | null
          id?: string
          job_level_id?: string | null
          notes?: string | null
          performance_score?: number | null
          start_date?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_career_history_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "virtual_companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_career_history_grade_id_fkey"
            columns: ["grade_id"]
            isOneToOne: false
            referencedRelation: "job_grades"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_career_history_job_level_id_fkey"
            columns: ["job_level_id"]
            isOneToOne: false
            referencedRelation: "job_levels"
            referencedColumns: ["id"]
          },
        ]
      }
      user_career_progression: {
        Row: {
          competency_snapshot: Json | null
          created_at: string
          id: string
          level_code: string
          promoted_at: string
          promoted_by: string | null
          reason: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          competency_snapshot?: Json | null
          created_at?: string
          id?: string
          level_code: string
          promoted_at?: string
          promoted_by?: string | null
          reason?: string | null
          user_id: string
        }
        Update: {
          competency_snapshot?: Json | null
          created_at?: string
          id?: string
          level_code?: string
          promoted_at?: string
          promoted_by?: string | null
          reason?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_competency_scores: {
        Row: {
          accuracy_score: number
          competency_id: string
          current_level: number
          evidence_count: number
          id: string
          last_updated: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          accuracy_score?: number
          competency_id: string
          current_level?: number
          evidence_count?: number
          id?: string
          last_updated?: string
          user_id: string
        }
        Update: {
          accuracy_score?: number
          competency_id?: string
          current_level?: number
          evidence_count?: number
          id?: string
          last_updated?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_competency_scores_competency_id_fkey"
            columns: ["competency_id"]
            isOneToOne: false
            referencedRelation: "competencies"
            referencedColumns: ["id"]
          },
        ]
      }
      user_onboarding: {
        Row: {
          completed: boolean
          completed_at: string | null
          country_id: string | null
          created_at: string
          current_step: number
          industry_id: string | null
          job_level_id: string | null
          target_role: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          completed_at?: string | null
          country_id?: string | null
          created_at?: string
          current_step?: number
          industry_id?: string | null
          job_level_id?: string | null
          target_role?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          completed?: boolean
          completed_at?: string | null
          country_id?: string | null
          created_at?: string
          current_step?: number
          industry_id?: string | null
          job_level_id?: string | null
          target_role?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_onboarding_country_id_fkey"
            columns: ["country_id"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_onboarding_industry_id_fkey"
            columns: ["industry_id"]
            isOneToOne: false
            referencedRelation: "industries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_onboarding_job_level_id_fkey"
            columns: ["job_level_id"]
            isOneToOne: false
            referencedRelation: "job_levels"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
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
      user_scenario_runs: {
        Row: {
          ai_feedback: string | null
          artifacts: Json | null
          completed_at: string | null
          created_at: string
          id: string
          scenario_id: string
          score: number | null
          started_at: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ai_feedback?: string | null
          artifacts?: Json | null
          completed_at?: string | null
          created_at?: string
          id?: string
          scenario_id: string
          score?: number | null
          started_at?: string
          status?: string
          user_id: string
        }
        Update: {
          ai_feedback?: string | null
          artifacts?: Json | null
          completed_at?: string | null
          created_at?: string
          id?: string
          scenario_id?: string
          score?: number | null
          started_at?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_scenario_runs_scenario_id_fkey"
            columns: ["scenario_id"]
            isOneToOne: false
            referencedRelation: "simulation_scenarios"
            referencedColumns: ["id"]
          },
        ]
      }
      user_subscriptions: {
        Row: {
          cancel_at_period_end: boolean
          created_at: string
          current_period_end: string | null
          current_period_start: string | null
          gateway: string | null
          gateway_customer_id: string | null
          gateway_subscription_id: string | null
          id: string
          plan_id: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cancel_at_period_end?: boolean
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          gateway?: string | null
          gateway_customer_id?: string | null
          gateway_subscription_id?: string | null
          id?: string
          plan_id: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          cancel_at_period_end?: boolean
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          gateway?: string | null
          gateway_customer_id?: string | null
          gateway_subscription_id?: string | null
          id?: string
          plan_id?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_subscriptions_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "subscription_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      virtual_companies: {
        Row: {
          branding: NonNullable<Json>
          country_id: string | null
          created_at: string
          currency: string
          description_ar: string | null
          description_en: string | null
          fiscal_year_start: string
          framework: string
          id: string
          industry_id: string | null
          is_active: boolean
          logo: string | null
          name_ar: string
          name_en: string
          org_chart: NonNullable<Json>
          policies: NonNullable<Json>
          size: string | null
          slug: string
          updated_at: string
          working_days: string[]
          working_hours: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          branding?: NonNullable<Json>
          country_id?: string | null
          created_at?: string
          currency?: string
          description_ar?: string | null
          description_en?: string | null
          fiscal_year_start?: string
          framework?: string
          id?: string
          industry_id?: string | null
          is_active?: boolean
          logo?: string | null
          name_ar: string
          name_en: string
          org_chart?: NonNullable<Json>
          policies?: NonNullable<Json>
          size?: string | null
          slug: string
          updated_at?: string
          working_days?: string[]
          working_hours?: NonNullable<Json>
        }
        Update: {
          branding?: NonNullable<Json>
          country_id?: string | null
          created_at?: string
          currency?: string
          description_ar?: string | null
          description_en?: string | null
          fiscal_year_start?: string
          framework?: string
          id?: string
          industry_id?: string | null
          is_active?: boolean
          logo?: string | null
          name_ar?: string
          name_en?: string
          org_chart?: NonNullable<Json>
          policies?: NonNullable<Json>
          size?: string | null
          slug?: string
          updated_at?: string
          working_days?: string[]
          working_hours?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "virtual_companies_country_id_fkey"
            columns: ["country_id"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "virtual_companies_industry_id_fkey"
            columns: ["industry_id"]
            isOneToOne: false
            referencedRelation: "industries"
            referencedColumns: ["id"]
          },
        ]
      }
      virtual_offers: {
        Row: {
          contract_id: string | null
          contract_text: string | null
          created_at: string
          currency: string | null
          id: string
          interview_id: string | null
          job_level_id: string | null
          job_title: string
          negotiation_outcome: Json | null
          start_date: string | null
          status: string
          updated_at: string
          user_id: string
          virtual_company_id: string | null
          virtual_salary: number | null
        }
        ComputedFields: never
        Insert: {
          contract_id?: string | null
          contract_text?: string | null
          created_at?: string
          currency?: string | null
          id?: string
          interview_id?: string | null
          job_level_id?: string | null
          job_title: string
          negotiation_outcome?: Json | null
          start_date?: string | null
          status?: string
          updated_at?: string
          user_id: string
          virtual_company_id?: string | null
          virtual_salary?: number | null
        }
        Update: {
          contract_id?: string | null
          contract_text?: string | null
          created_at?: string
          currency?: string | null
          id?: string
          interview_id?: string | null
          job_level_id?: string | null
          job_title?: string
          negotiation_outcome?: Json | null
          start_date?: string | null
          status?: string
          updated_at?: string
          user_id?: string
          virtual_company_id?: string | null
          virtual_salary?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "virtual_offers_contract_id_fkey"
            columns: ["contract_id"]
            isOneToOne: false
            referencedRelation: "employment_contracts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "virtual_offers_interview_id_fkey"
            columns: ["interview_id"]
            isOneToOne: false
            referencedRelation: "interviews"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "virtual_offers_job_level_id_fkey"
            columns: ["job_level_id"]
            isOneToOne: false
            referencedRelation: "job_levels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "virtual_offers_virtual_company_id_fkey"
            columns: ["virtual_company_id"]
            isOneToOne: false
            referencedRelation: "virtual_companies"
            referencedColumns: ["id"]
          },
        ]
      }
      weekly_meetings: {
        Row: {
          action_items: Json | null
          agenda: string | null
          ai_summary: string | null
          created_at: string
          id: string
          meeting_date: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action_items?: Json | null
          agenda?: string | null
          ai_summary?: string | null
          created_at?: string
          id?: string
          meeting_date?: string
          user_id: string
        }
        Update: {
          action_items?: Json | null
          agenda?: string | null
          ai_summary?: string | null
          created_at?: string
          id?: string
          meeting_date?: string
          user_id?: string
        }
        Relationships: []
      }
      work_tasks: {
        Row: {
          ai_feedback: string | null
          category: string | null
          created_at: string
          description: string
          difficulty: string | null
          due_at: string | null
          id: string
          points_awarded: number | null
          reviewed_at: string | null
          score: number | null
          session_id: string
          status: string
          submission: string | null
          submitted_at: string | null
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ai_feedback?: string | null
          category?: string | null
          created_at?: string
          description: string
          difficulty?: string | null
          due_at?: string | null
          id?: string
          points_awarded?: number | null
          reviewed_at?: string | null
          score?: number | null
          session_id: string
          status?: string
          submission?: string | null
          submitted_at?: string | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          ai_feedback?: string | null
          category?: string | null
          created_at?: string
          description?: string
          difficulty?: string | null
          due_at?: string | null
          id?: string
          points_awarded?: number | null
          reviewed_at?: string | null
          score?: number | null
          session_id?: string
          status?: string
          submission?: string | null
          submitted_at?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "work_tasks_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "workspace_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      workflow_approvals: {
        Row: {
          approver_role: string
          comment: string | null
          created_at: string
          decision: string
          id: string
          request_id: string
          step: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          approver_role: string
          comment?: string | null
          created_at?: string
          decision: string
          id?: string
          request_id: string
          step: number
          user_id: string
        }
        Update: {
          approver_role?: string
          comment?: string | null
          created_at?: string
          decision?: string
          id?: string
          request_id?: string
          step?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workflow_approvals_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "workflow_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      workflow_requests: {
        Row: {
          amount: number | null
          created_at: string
          current_step: number
          id: string
          payload: NonNullable<Json>
          request_type: string
          status: string
          title: string
          total_steps: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          created_at?: string
          current_step?: number
          id?: string
          payload?: NonNullable<Json>
          request_type: string
          status?: string
          title: string
          total_steps?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: number | null
          created_at?: string
          current_step?: number
          id?: string
          payload?: NonNullable<Json>
          request_type?: string
          status?: string
          title?: string
          total_steps?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      workforce_chats: {
        Row: {
          created_at: string
          id: string
          messages: NonNullable<Json>
          persona_name: string | null
          role_code: string
          session_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          messages?: NonNullable<Json>
          persona_name?: string | null
          role_code: string
          session_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          messages?: NonNullable<Json>
          persona_name?: string | null
          role_code?: string
          session_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      workspace_sessions: {
        Row: {
          created_at: string
          ended_at: string | null
          id: string
          job_level_id: string | null
          job_title: string
          performance_score: number | null
          started_at: string
          status: string
          tasks_completed: number | null
          total_hours: number | null
          updated_at: string
          user_id: string
          virtual_company_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          ended_at?: string | null
          id?: string
          job_level_id?: string | null
          job_title: string
          performance_score?: number | null
          started_at?: string
          status?: string
          tasks_completed?: number | null
          total_hours?: number | null
          updated_at?: string
          user_id: string
          virtual_company_id?: string | null
        }
        Update: {
          created_at?: string
          ended_at?: string | null
          id?: string
          job_level_id?: string | null
          job_title?: string
          performance_score?: number | null
          started_at?: string
          status?: string
          tasks_completed?: number | null
          total_hours?: number | null
          updated_at?: string
          user_id?: string
          virtual_company_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "workspace_sessions_job_level_id_fkey"
            columns: ["job_level_id"]
            isOneToOne: false
            referencedRelation: "job_levels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workspace_sessions_virtual_company_id_fkey"
            columns: ["virtual_company_id"]
            isOneToOne: false
            referencedRelation: "virtual_companies"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      certificates_public: {
        Row: {
          id: string | null
          issued_at: string | null
          kind: string | null
          recipient_name: string | null
          reference_no: string | null
          title_ar: string | null
          title_en: string | null
        }
        ComputedFields: never
        Insert: {
          id?: string | null
          issued_at?: string | null
          kind?: string | null
          recipient_name?: string | null
          reference_no?: string | null
          title_ar?: string | null
          title_en?: string | null
        }
        Update: {
          id?: string | null
          issued_at?: string | null
          kind?: string | null
          recipient_name?: string | null
          reference_no?: string | null
          title_ar?: string | null
          title_en?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      am_i_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      can_manage_gov_entity: { Args: { _entity_id: string }; Returns: boolean }
      erp_post_journal_entry: {
        Args: { p_description: string; p_entry_date: string; p_lines: Json }
        Returns: {
          entry_no: number
          id: string
        }[]
      }
      fl_accept_invite_by_code: { Args: { _code: string }; Returns: string }
      gov_entity_role: {
        Args: { _entity_id: string }
        Returns: Database["public"]["Enums"]["gov_role"]
      }
      is_gov_entity_member: { Args: { _entity_id: string }; Returns: boolean }
      kb_match_documents: {
        Args: {
          framework_filter?: string
          match_count?: number
          query_embedding: string
        }
        Returns: {
          content: string
          framework: string
          id: string
          similarity: number
          source: string
          title: string
        }[]
      }
      paypal_apply_event: {
        Args: {
          p_amount: number
          p_consent: string
          p_currency: string
          p_environment: string
          p_event: string
          p_kind: string
          p_paid_end: string
          p_remote_plan: string
          p_status: string
          p_subscription: string
        }
        Returns: string
      }
      paypal_public_status: { Args: Record<PropertyKey, never>; Returns: Json }
      paypal_reserve_consent: {
        Args: {
          p_agent: string
          p_billing: string
          p_cleared: string[]
          p_currency: string
          p_environment: string
          p_plan: string
          p_price: number
          p_terms: string
          p_user: string
        }
        Returns: string
      }
      paypal_save_prices: {
        Args: {
          p_currency: string
          p_environment: string
          p_month: number
          p_year: number
        }
        Returns: undefined
      }
      purchase_shop_item_atomic: { Args: { _item_id: string }; Returns: Json }
    }
    Enums: {
      account_type: "asset" | "liability" | "equity" | "revenue" | "expense"
      app_role: "admin" | "student" | "accountant" | "organization"
      gov_role: "analyst" | "finance_manager" | "auditor" | "ministry_viewer"
      journal_status: "draft" | "posted"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      account_type: ["asset", "liability", "equity", "revenue", "expense"],
      app_role: ["admin", "student", "accountant", "organization"],
      gov_role: ["analyst", "finance_manager", "auditor", "ministry_viewer"],
      journal_status: ["draft", "posted"],
    },
  },
} as const
