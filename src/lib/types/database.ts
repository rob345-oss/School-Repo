export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type TaskStatus = "not_started" | "in_progress" | "waiting" | "done";
export type TaskPriority = "low" | "medium" | "high" | "urgent";
export type CalendarEventType =
  | "assignment"
  | "exam"
  | "deadline"
  | "study"
  | "reminder"
  | "personal"
  | "appointment"
  | "focus";
export type ResearchBucket = "useful" | "maybe" | "not_useful";
export type TimelineMode = "history" | "study";
export type BookStatus = "not_started" | "reading" | "finished";
export type FlashcardConfidence = "again" | "hard" | "good" | "easy";
export type TemplateKind =
  | "lecture"
  | "book"
  | "essay"
  | "lab"
  | "project"
  | "exam_review";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string | null;
          avatar_url: string | null;
          theme: string | null;
          settings: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          display_name?: string | null;
          avatar_url?: string | null;
          theme?: string | null;
          settings?: Json;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
      };
      classes: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          teacher: string | null;
          room: string | null;
          color: string | null;
          semester: string | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["classes"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: string };
        Update: Partial<Database["public"]["Tables"]["classes"]["Insert"]>;
      };
      tags: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          color: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["tags"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: string };
        Update: Partial<Database["public"]["Tables"]["tags"]["Insert"]>;
      };
      taggables: {
        Row: {
          id: string;
          user_id: string;
          tag_id: string;
          entity_type: string;
          entity_id: string;
          created_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["taggables"]["Row"],
          "id" | "created_at"
        > & { id?: string };
        Update: Partial<Database["public"]["Tables"]["taggables"]["Insert"]>;
      };
      notes: {
        Row: {
          id: string;
          user_id: string;
          class_id: string | null;
          title: string;
          content: Json;
          plain_text: string | null;
          template: string | null;
          pinned: boolean;
          favorite: boolean;
          topic: string | null;
          unit: string | null;
          note_date: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["notes"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: string };
        Update: Partial<Database["public"]["Tables"]["notes"]["Insert"]>;
      };
      tasks: {
        Row: {
          id: string;
          user_id: string;
          class_id: string | null;
          parent_task_id: string | null;
          title: string;
          description: string | null;
          due_date: string | null;
          priority: TaskPriority;
          status: TaskStatus;
          position: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["tasks"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: string };
        Update: Partial<Database["public"]["Tables"]["tasks"]["Insert"]>;
      };
      calendar_events: {
        Row: {
          id: string;
          user_id: string;
          class_id: string | null;
          title: string;
          description: string | null;
          start_at: string;
          end_at: string;
          all_day: boolean;
          type: CalendarEventType;
          rrule: string | null;
          color: string | null;
          linked_task_id: string | null;
          linked_note_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["calendar_events"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: string };
        Update: Partial<
          Database["public"]["Tables"]["calendar_events"]["Insert"]
        >;
      };
      flashcard_decks: {
        Row: {
          id: string;
          user_id: string;
          class_id: string | null;
          name: string;
          description: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["flashcard_decks"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: string };
        Update: Partial<
          Database["public"]["Tables"]["flashcard_decks"]["Insert"]
        >;
      };
      flashcards: {
        Row: {
          id: string;
          user_id: string;
          deck_id: string;
          front: string;
          back: string;
          hint: string | null;
          starred: boolean;
          ease: number;
          interval_days: number;
          due_at: string | null;
          last_reviewed_at: string | null;
          confidence: FlashcardConfidence | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["flashcards"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: string };
        Update: Partial<Database["public"]["Tables"]["flashcards"]["Insert"]>;
      };
      files: {
        Row: {
          id: string;
          user_id: string;
          class_id: string | null;
          name: string;
          mime: string | null;
          size: number | null;
          path: string;
          folder: string | null;
          tags: string[] | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["files"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: string };
        Update: Partial<Database["public"]["Tables"]["files"]["Insert"]>;
      };
      entity_links: {
        Row: {
          id: string;
          user_id: string;
          file_id: string;
          entity_type: string;
          entity_id: string;
          created_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["entity_links"]["Row"],
          "id" | "created_at"
        > & { id?: string };
        Update: Partial<Database["public"]["Tables"]["entity_links"]["Insert"]>;
      };
      books: {
        Row: {
          id: string;
          user_id: string;
          class_id: string | null;
          title: string;
          author: string | null;
          pages_total: number | null;
          pages_read: number | null;
          pages_assigned: string | null;
          due_date: string | null;
          notes: string | null;
          status: BookStatus;
          quotes: Json;
          linked_note_id: string | null;
          linked_task_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["books"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: string };
        Update: Partial<Database["public"]["Tables"]["books"]["Insert"]>;
      };
      research_projects: {
        Row: {
          id: string;
          user_id: string;
          class_id: string | null;
          title: string;
          description: string | null;
          questions: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["research_projects"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: string };
        Update: Partial<
          Database["public"]["Tables"]["research_projects"]["Insert"]
        >;
      };
      research_sources: {
        Row: {
          id: string;
          user_id: string;
          project_id: string;
          title: string | null;
          author: string | null;
          url: string | null;
          published_on: string | null;
          notes: string | null;
          citation_mla: string | null;
          credibility: number | null;
          bucket: ResearchBucket;
          file_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["research_sources"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: string };
        Update: Partial<
          Database["public"]["Tables"]["research_sources"]["Insert"]
        >;
      };
      timelines: {
        Row: {
          id: string;
          user_id: string;
          class_id: string | null;
          title: string;
          description: string | null;
          mode: TimelineMode;
          exam_date: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["timelines"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: string };
        Update: Partial<Database["public"]["Tables"]["timelines"]["Insert"]>;
      };
      timeline_items: {
        Row: {
          id: string;
          user_id: string;
          timeline_id: string;
          item_date: string;
          title: string;
          description: string | null;
          category: string | null;
          source: string | null;
          sort_order: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["timeline_items"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: string };
        Update: Partial<
          Database["public"]["Tables"]["timeline_items"]["Insert"]
        >;
      };
      saved_links: {
        Row: {
          id: string;
          user_id: string;
          class_id: string | null;
          url: string;
          title: string | null;
          description: string | null;
          favicon: string | null;
          tags: string[] | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["saved_links"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: string };
        Update: Partial<Database["public"]["Tables"]["saved_links"]["Insert"]>;
      };
      study_guides: {
        Row: {
          id: string;
          user_id: string;
          class_id: string | null;
          exam_date: string | null;
          title: string;
          content: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["study_guides"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: string };
        Update: Partial<
          Database["public"]["Tables"]["study_guides"]["Insert"]
        >;
      };
      study_guide_sources: {
        Row: {
          id: string;
          user_id: string;
          study_guide_id: string;
          source_type: string;
          source_id: string;
          created_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["study_guide_sources"]["Row"],
          "id" | "created_at"
        > & { id?: string };
        Update: Partial<
          Database["public"]["Tables"]["study_guide_sources"]["Insert"]
        >;
      };
      focus_sessions: {
        Row: {
          id: string;
          user_id: string;
          task_id: string | null;
          note_id: string | null;
          label: string | null;
          started_at: string;
          ended_at: string | null;
          duration_min: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["focus_sessions"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: string };
        Update: Partial<
          Database["public"]["Tables"]["focus_sessions"]["Insert"]
        >;
      };
      word_searches: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          words: string[];
          grid: Json | null;
          include_answer_key: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["word_searches"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: string };
        Update: Partial<
          Database["public"]["Tables"]["word_searches"]["Insert"]
        >;
      };
      brain_dump_items: {
        Row: {
          id: string;
          user_id: string;
          body: string;
          processed: boolean;
          converted_entity_type: string | null;
          converted_entity_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["brain_dump_items"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: string };
        Update: Partial<
          Database["public"]["Tables"]["brain_dump_items"]["Insert"]
        >;
      };
      templates: {
        Row: {
          id: string;
          user_id: string;
          kind: TemplateKind;
          name: string;
          content: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["templates"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: string };
        Update: Partial<Database["public"]["Tables"]["templates"]["Insert"]>;
      };
      finance_accounts: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          type: string;
          institution: string | null;
          currency: string;
          current_balance: string;
          starting_balance: string;
          notes: string | null;
          is_archived: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["finance_accounts"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: string };
        Update: Partial<Database["public"]["Tables"]["finance_accounts"]["Insert"]>;
      };
      finance_categories: {
        Row: {
          id: string;
          user_id: string;
          parent_id: string | null;
          name: string;
          group_key: string;
          sort_order: number;
          is_archived: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["finance_categories"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: string };
        Update: Partial<Database["public"]["Tables"]["finance_categories"]["Insert"]>;
      };
      finance_transactions: {
        Row: {
          id: string;
          user_id: string;
          account_id: string;
          category_id: string | null;
          merchant_id: string | null;
          transfer_pair_id: string | null;
          counterparty_account_id: string | null;
          occurred_on: string;
          description: string;
          merchant_label: string | null;
          amount: string;
          type: string;
          notes: string | null;
          receipt_attachment_url: string | null;
          is_recurring: boolean;
          tax_relevant: boolean;
          cleared_status: string;
          source: string;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["finance_transactions"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: string };
        Update: Partial<Database["public"]["Tables"]["finance_transactions"]["Insert"]>;
      };
      finance_merchants: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          normalized_name: string | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["finance_merchants"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: string };
        Update: Partial<Database["public"]["Tables"]["finance_merchants"]["Insert"]>;
      };
      finance_budgets: {
        Row: {
          id: string;
          user_id: string;
          period_start: string;
          period_end: string;
          rollover_enabled: boolean;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["finance_budgets"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: string };
        Update: Partial<Database["public"]["Tables"]["finance_budgets"]["Insert"]>;
      };
      finance_budget_categories: {
        Row: {
          id: string;
          user_id: string;
          budget_id: string;
          category_id: string;
          target_amount: string;
          rollover_amount: string;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["finance_budget_categories"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: string };
        Update: Partial<
          Database["public"]["Tables"]["finance_budget_categories"]["Insert"]
        >;
      };
      finance_recurring_payments: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          amount: string;
          frequency: string;
          next_due_on: string | null;
          category_id: string | null;
          account_id: string | null;
          auto_pay: boolean;
          reminder_days_before: number | null;
          is_canceled: boolean;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["finance_recurring_payments"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: string };
        Update: Partial<
          Database["public"]["Tables"]["finance_recurring_payments"]["Insert"]
        >;
      };
      finance_subscriptions: {
        Row: {
          id: string;
          user_id: string;
          service_name: string;
          monthly_equivalent: string;
          billing_frequency: string;
          next_billing_on: string | null;
          category_id: string | null;
          cancellation_url: string | null;
          importance_rating: number | null;
          usage_rating: number | null;
          status: string;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["finance_subscriptions"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: string };
        Update: Partial<Database["public"]["Tables"]["finance_subscriptions"]["Insert"]>;
      };
      finance_savings_goals: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          target_amount: string;
          current_amount: string;
          target_date: string | null;
          linked_account_id: string | null;
          priority: number;
          status: string;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["finance_savings_goals"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: string };
        Update: Partial<Database["public"]["Tables"]["finance_savings_goals"]["Insert"]>;
      };
      finance_debts: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          kind: string;
          original_balance: string;
          current_balance: string;
          interest_rate: string | null;
          minimum_payment: string | null;
          due_day: number | null;
          payoff_strategy: string;
          linked_account_id: string | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["finance_debts"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: string };
        Update: Partial<Database["public"]["Tables"]["finance_debts"]["Insert"]>;
      };
      finance_receipts: {
        Row: {
          id: string;
          user_id: string;
          file_url: string;
          vendor: string | null;
          transaction_id: string | null;
          amount: string | null;
          receipt_on: string | null;
          notes: string | null;
          tax_relevant: boolean;
          uploaded_at: string;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["finance_receipts"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: string };
        Update: Partial<Database["public"]["Tables"]["finance_receipts"]["Insert"]>;
      };
      finance_reviews: {
        Row: {
          id: string;
          user_id: string;
          period: string;
          period_start: string;
          period_end: string;
          notes: string | null;
          spending_observations: string | null;
          action_items: string | null;
          is_completed: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["finance_reviews"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: string };
        Update: Partial<Database["public"]["Tables"]["finance_reviews"]["Insert"]>;
      };
      finance_review_items: {
        Row: {
          id: string;
          user_id: string;
          review_id: string;
          label: string;
          sort_order: number;
          is_done: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["finance_review_items"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: string };
        Update: Partial<Database["public"]["Tables"]["finance_review_items"]["Insert"]>;
      };
      finance_import_batches: {
        Row: {
          id: string;
          user_id: string;
          source_provider: string;
          external_item_id: string | null;
          file_name: string | null;
          status: string;
          raw_meta: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["finance_import_batches"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: string };
        Update: Partial<Database["public"]["Tables"]["finance_import_batches"]["Insert"]>;
      };
      finance_imported_transactions: {
        Row: {
          id: string;
          user_id: string;
          batch_id: string;
          occurred_on: string | null;
          description: string | null;
          amount: string | null;
          raw_payload: Json;
          match_status: string;
          duplicate_of_transaction_id: string | null;
          matched_transaction_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["finance_imported_transactions"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: string };
        Update: Partial<
          Database["public"]["Tables"]["finance_imported_transactions"]["Insert"]
        >;
      };
      finance_tags: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          color: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["finance_tags"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: string };
        Update: Partial<Database["public"]["Tables"]["finance_tags"]["Insert"]>;
      };
      finance_transaction_tags: {
        Row: {
          transaction_id: string;
          tag_id: string;
          user_id: string;
          created_at: string;
        };
        Insert: Database["public"]["Tables"]["finance_transaction_tags"]["Row"];
        Update: Partial<
          Database["public"]["Tables"]["finance_transaction_tags"]["Insert"]
        >;
      };
      finance_transaction_splits: {
        Row: {
          id: string;
          user_id: string;
          transaction_id: string;
          category_id: string;
          amount: string;
          notes: string | null;
          tax_relevant: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["finance_transaction_splits"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: string };
        Update: Partial<
          Database["public"]["Tables"]["finance_transaction_splits"]["Insert"]
        >;
      };
      finance_audit_log: {
        Row: {
          id: string;
          user_id: string;
          entity_type: string;
          entity_id: string;
          action: string;
          diff: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["finance_audit_log"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: string };
        Update: Partial<Database["public"]["Tables"]["finance_audit_log"]["Insert"]>;
      };
      business_build_profiles: {
        Row: {
          id: string;
          user_id: string;
          business_name: string;
          stage: string;
          strategic_notes: string | null;
          top_priority: string | null;
          biggest_blocker: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["business_build_profiles"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: string };
        Update: Partial<
          Database["public"]["Tables"]["business_build_profiles"]["Insert"]
        >;
      };
      business_build_tasks: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          description: string | null;
          category: string;
          status: string;
          priority: string;
          owner: string | null;
          start_date: string | null;
          target_date: string | null;
          completion_percent: number;
          notes: string | null;
          related_links: Json;
          blocker_notes: string | null;
          kanban_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["business_build_tasks"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: string };
        Update: Partial<Database["public"]["Tables"]["business_build_tasks"]["Insert"]>;
      };
      business_distribution_channels: {
        Row: {
          id: string;
          user_id: string;
          channel_kind: string;
          channel_label: string | null;
          strategy: string | null;
          status: string;
          priority: string;
          target_audience: string | null;
          experiment_hypothesis: string | null;
          metric_tracked: string | null;
          current_result: string | null;
          next_action: string | null;
          notes: string | null;
          completion_percent: number;
          kanban_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["business_distribution_channels"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: string };
        Update: Partial<
          Database["public"]["Tables"]["business_distribution_channels"]["Insert"]
        >;
      };
      business_build_milestones: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          description: string | null;
          milestone_type: string;
          status: string;
          due_date: string | null;
          completion_percent: number;
          success_criteria: string | null;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["business_build_milestones"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: string };
        Update: Partial<
          Database["public"]["Tables"]["business_build_milestones"]["Insert"]
        >;
      };
      business_weekly_priorities: {
        Row: {
          id: string;
          user_id: string;
          week_start: string;
          priority_1: string | null;
          priority_2: string | null;
          priority_3: string | null;
          key_decision: string | null;
          key_metric: string | null;
          key_risk: string | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["business_weekly_priorities"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: string };
        Update: Partial<
          Database["public"]["Tables"]["business_weekly_priorities"]["Insert"]
        >;
      };
      business_metrics: {
        Row: {
          id: string;
          user_id: string;
          metric_key: string;
          value_numeric: string | null;
          value_text: string | null;
          recorded_on: string;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["business_metrics"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: string };
        Update: Partial<Database["public"]["Tables"]["business_metrics"]["Insert"]>;
      };
      business_experiments: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          hypothesis: string | null;
          status: string;
          metric_tracked: string | null;
          current_result: string | null;
          next_action: string | null;
          notes: string | null;
          distribution_channel_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["business_experiments"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: string };
        Update: Partial<Database["public"]["Tables"]["business_experiments"]["Insert"]>;
      };
      business_blockers: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          description: string | null;
          is_resolved: boolean;
          resolved_at: string | null;
          product_task_id: string | null;
          distribution_channel_id: string | null;
          milestone_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["business_blockers"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: string };
        Update: Partial<Database["public"]["Tables"]["business_blockers"]["Insert"]>;
      };
    };
    Views: Record<string, never>;
    Functions: {
      finance_seed_my_categories: {
        Args: Record<string, never>;
        Returns: undefined;
      };
    };
    Enums: Record<string, never>;
  };
}
