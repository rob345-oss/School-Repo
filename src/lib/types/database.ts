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
  | "reminder";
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
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
}
