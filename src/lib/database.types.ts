/**
 * int8。PostgREST は収まる値を number、それ以外を string で返す。
 */
export type PgBigint = number | string;

export type Database = {
  public: {
    Tables: {
      donations: {
        Row: {
          id: PgBigint;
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
          id?: PgBigint;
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
          id?: PgBigint;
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
        Relationships: [
          {
            foreignKeyName: "donations_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      annual_settings: {
        Row: {
          user_id: string;
          donation_year: number;
          donation_limit: PgBigint;
          filing_method: boolean;
          application_method: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          donation_year: number;
          donation_limit: PgBigint;
          filing_method: boolean;
          application_method: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          user_id?: string;
          donation_year?: number;
          donation_limit?: PgBigint;
          filing_method?: boolean;
          application_method?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "annual_settings_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
  };
};
