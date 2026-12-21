export type Database = {
  public: {
    Tables: {
      donations: {
        Row: {
          id: number;
          user_id: string;
          donation_date: string;
          municipality: string;
          donation_amount: number;
          has_gift: boolean;
          gift_name: string | null;
          expected_arrival_date: string | null;
          portal_site: string | null;
          application_completed: boolean;
          gift_received: boolean;
          memo: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: number;
          user_id: string;
          donation_date: string;
          municipality: string;
          donation_amount: number;
          has_gift?: boolean;
          gift_name?: string | null;
          expected_arrival_date?: string | null;
          portal_site?: string | null;
          application_completed?: boolean;
          gift_received?: boolean;
          memo?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: number;
          user_id?: string;
          donation_date?: string;
          municipality?: string;
          donation_amount?: number;
          has_gift?: boolean;
          gift_name?: string | null;
          expected_arrival_date?: string | null;
          portal_site?: string | null;
          application_completed?: boolean;
          gift_received?: boolean;
          memo?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      annual_settings: {
        Row: {
          user_id: string;
          donation_year: number;
          donation_limit: number;
          filing_method: boolean;
          application_method: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          donation_year: number;
          donation_limit: number;
          filing_method: boolean;
          application_method: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          user_id?: string;
          donation_year?: number;
          donation_limit?: number;
          filing_method?: boolean;
          application_method?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
  };
};
