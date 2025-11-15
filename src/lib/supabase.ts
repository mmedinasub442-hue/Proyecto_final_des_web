import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Database = {
  public: {
    Tables: {
      brands: {
        Row: {
          id: string;
          name: string;
          slug: string;
          created_at: string;
        };
      };
      categories: {
        Row: {
          id: string;
          name: string;
          slug: string;
          created_at: string;
        };
      };
      products: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string;
          brand_id: string | null;
          category_id: string | null;
          price: number;
          is_on_offer: boolean;
          offer_price: number | null;
          offer_percentage: number | null;
          offer_end_date: string | null;
          sku: string;
          compatibility: string[];
          images: string[];
          keywords: string[];
          status: string;
          view_count: number;
          created_at: string;
          updated_at: string;
          created_by: string | null;
          updated_by: string | null;
        };
        Insert: {
          name: string;
          slug: string;
          description?: string;
          brand_id?: string | null;
          category_id?: string | null;
          price: number;
          is_on_offer?: boolean;
          offer_price?: number | null;
          offer_percentage?: number | null;
          offer_end_date?: string | null;
          sku: string;
          compatibility?: string[];
          images?: string[];
          keywords?: string[];
          status?: string;
        };
      };
      search_logs: {
        Row: {
          id: string;
          query: string;
          results_count: number;
          clicked_product_id: string | null;
          session_id: string;
          created_at: string;
        };
      };
      product_clicks: {
        Row: {
          id: string;
          product_id: string;
          page_context: string;
          session_id: string;
          created_at: string;
        };
      };
    };
  };
};
