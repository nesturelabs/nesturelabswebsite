// Matches supabase/migrations. Once the project is linked, `npm run db:types`
// regenerates this file from the live schema (same shape).

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      admin_users: {
        Row: {
          id: string;
          email: string;
          name: string;
          password_hash: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          email: string;
          name: string;
          password_hash: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          name?: string;
          password_hash?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      chat_questions: {
        Row: { id: number; question: string; showed_place: string | null; captured_lead: boolean; created_at: string };
        Insert: { id?: never; question: string; showed_place?: string | null; captured_lead?: boolean; created_at?: string };
        Update: { id?: never; question?: string; showed_place?: string | null; captured_lead?: boolean; created_at?: string };
        Relationships: [];
      };
      app_waitlist: {
        Row: { id: number; app: string; email: string; created_at: string };
        Insert: { id?: never; app: string; email: string; created_at?: string };
        Update: { id?: never; app?: string; email?: string; created_at?: string };
        Relationships: [];
      };
      newsletter_subscribers: {
        Row: { id: number; email: string; source: string; created_at: string };
        Insert: { id?: never; email: string; source?: string; created_at?: string };
        Update: { id?: never; email?: string; source?: string; created_at?: string };
        Relationships: [];
      };
      testimonial_invites: {
        Row: { id: string; token_hash: string; client_label: string; created_at: string; expires_at: string; used_at: string | null; testimonial_id: string | null };
        Insert: { id?: string; token_hash: string; client_label: string; created_at?: string; expires_at?: string; used_at?: string | null; testimonial_id?: string | null };
        Update: { id?: string; token_hash?: string; client_label?: string; created_at?: string; expires_at?: string; used_at?: string | null; testimonial_id?: string | null };
        Relationships: [];
      };
      site_settings_history: {
        Row: { id: number; content: Json; replaced_by: string | null; replaced_at: string };
        Insert: { id?: never; content: Json; replaced_by?: string | null; replaced_at?: string };
        Update: { id?: never; content?: Json; replaced_by?: string | null; replaced_at?: string };
        Relationships: [];
      };
      page_views: {
        Row: {
          id: number;
          path: string;
          referrer_host: string | null;
          country: string | null;
          device: string;
          is_entry: boolean;
          campaign_tag: string | null;
          created_at: string;
        };
        Insert: {
          id?: never;
          path: string;
          referrer_host?: string | null;
          country?: string | null;
          device: string;
          is_entry?: boolean;
          campaign_tag?: string | null;
          created_at?: string;
        };
        Update: {
          id?: never;
          path?: string;
          referrer_host?: string | null;
          country?: string | null;
          device?: string;
          is_entry?: boolean;
          campaign_tag?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      contact_submissions: {
        Row: {
          id: string;
          name: string;
          email: string;
          message: string;
          source: string;
          created_at: string;
          read_at: string | null;
          archived_at: string | null;
          status: string;
          notes: string;
          follow_up_on: string | null;
        };
        Insert: {
          id?: string;
          name: string;
          email: string;
          message: string;
          source?: string;
          created_at?: string;
          read_at?: string | null;
          archived_at?: string | null;
          status?: string;
          notes?: string;
          follow_up_on?: string | null;
        };
        Update: {
          id?: string;
          name?: string;
          email?: string;
          message?: string;
          source?: string;
          created_at?: string;
          read_at?: string | null;
          archived_at?: string | null;
          status?: string;
          notes?: string;
          follow_up_on?: string | null;
        };
        Relationships: [];
      };
      faq_items: {
        Row: {
          id: string;
          question: string;
          answer: string;
          sort_order: number;
          published: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          question: string;
          answer: string;
          sort_order?: number;
          published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          question?: string;
          answer?: string;
          sort_order?: number;
          published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      blog_posts: {
        Row: {
          id: string;
          slug: string;
          title: string;
          category: string;
          excerpt: string;
          body: string;
          cover_image_url: string | null;
          published_on: string;
          published: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          title: string;
          category?: string;
          excerpt?: string;
          body?: string;
          cover_image_url?: string | null;
          published_on?: string;
          published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          slug?: string;
          title?: string;
          category?: string;
          excerpt?: string;
          body?: string;
          cover_image_url?: string | null;
          published_on?: string;
          published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      projects: {
        Row: {
          id: string;
          title: string;
          sector: string;
          category: string;
          summary: string;
          stack: string[];
          result: string | null;
          image_url: string | null;
          live_url: string | null;
          body: string;
          kind: string;
          play_store_url: string | null;
          app_store_url: string | null;
          screenshots: string[];
          sort_order: number;
          published: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          sector: string;
          category: string;
          summary: string;
          stack?: string[];
          result?: string | null;
          image_url?: string | null;
          live_url?: string | null;
          body?: string;
          kind?: string;
          play_store_url?: string | null;
          app_store_url?: string | null;
          screenshots?: string[];
          sort_order?: number;
          published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          sector?: string;
          category?: string;
          summary?: string;
          stack?: string[];
          result?: string | null;
          image_url?: string | null;
          live_url?: string | null;
          body?: string;
          kind?: string;
          play_store_url?: string | null;
          app_store_url?: string | null;
          screenshots?: string[];
          sort_order?: number;
          published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      site_settings: {
        Row: {
          id: string;
          content: Json;
          updated_at: string;
        };
        Insert: {
          id?: string;
          content: Json;
          updated_at?: string;
        };
        Update: {
          id?: string;
          content?: Json;
          updated_at?: string;
        };
        Relationships: [];
      };
      testimonials: {
        Row: {
          id: string;
          quote: string;
          client_name: string;
          role: string;
          company: string;
          rating: number;
          avatar_url: string | null;
          sort_order: number;
          published: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          quote: string;
          client_name: string;
          role: string;
          company: string;
          rating?: number;
          avatar_url?: string | null;
          sort_order?: number;
          published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          quote?: string;
          client_name?: string;
          role?: string;
          company?: string;
          rating?: number;
          avatar_url?: string | null;
          sort_order?: number;
          published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      testimonial_invite_label: { Args: { token: string }; Returns: string | null };
      submit_testimonial: {
        Args: { token: string; quote: string; client_name: string; role: string; company: string; rating: number };
        Returns: boolean;
      };
      page_view_stats: {
        Args: { since: string };
        Returns: Json;
      };
      chat_question_stats: {
        Args: { since: string };
        Returns: Json;
      };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
