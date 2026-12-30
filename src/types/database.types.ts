export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type UserRole = "user" | "admin";

export type DayOfWeek =
  | "Senin"
  | "Selasa"
  | "Rabu"
  | "Kamis"
  | "Jumat"
  | "Sabtu";

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          student_id: string | null;
          full_name: string;
          email: string;
          avatar_url: string | null;
          role: UserRole;
          created_at: string | null;
        };
        Insert: {
          id: string;
          student_id?: string | null;
          full_name: string;
          email: string;
          avatar_url?: string | null;
          role?: UserRole;
          created_at?: string | null;
        };
        Update: {
          id?: string;
          student_id?: string | null;
          full_name?: string;
          email?: string;
          avatar_url?: string | null;
          role?: UserRole;
          created_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "profiles_student_id_fkey";
            columns: ["student_id"];
            isOneToOne: true;
            referencedRelation: "students";
            referencedColumns: ["id"];
          },
        ];
      };

      students: {
        Row: {
          id: string;
          absen_number: number;
          full_name: string;
          nickname: string;
          photo_filename: string | null;
          extracurriculars: string[] | null;
          achievements: string[] | null;
          class_position: string | null;
          position_order: number | null;
          created_at: string | null;
          updated_at: string | null;
        };
        Insert: {
          id?: string;
          absen_number: number;
          full_name: string;
          nickname: string;
          photo_filename?: string | null;
          extracurriculars?: string[] | null;
          achievements?: string[] | null;
          class_position?: string | null;
          position_order?: number | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Update: {
          id?: string;
          absen_number?: number;
          full_name?: string;
          nickname?: string;
          photo_filename?: string | null;
          extracurriculars?: string[] | null;
          achievements?: string[] | null;
          class_position?: string | null;
          position_order?: number | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Relationships: [];
      };

      homeroom_teacher: {
        Row: {
          id: string;
          full_name: string;
          nickname: string;
          subject_taught: string | null;
          photo_filename: string | null;
          updated_at: string | null;
        };
        Insert: {
          id?: string;
          full_name: string;
          nickname: string;
          subject_taught?: string | null;
          photo_filename?: string | null;
          updated_at?: string | null;
        };
        Update: {
          id?: string;
          full_name?: string;
          nickname?: string;
          subject_taught?: string | null;
          photo_filename?: string | null;
          updated_at?: string | null;
        };
        Relationships: [];
      };

      website_reviews: {
        Row: {
          id: string;
          user_id: string;
          rating: number | null;
          content: string;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          rating?: number | null;
          content: string;
          created_at?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          rating?: number | null;
          content?: string;
          created_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "website_reviews_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };

      class_schedules: {
        Row: {
          id: string;
          day: DayOfWeek;
          period_order: number;
          start_time: string;
          end_time: string;
          subject_name: string;
          teacher_name: string | null;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          day: DayOfWeek;
          period_order: number;
          start_time: string;
          end_time: string;
          subject_name: string;
          teacher_name?: string | null;
          created_at?: string | null;
        };
        Update: {
          id?: string;
          day?: DayOfWeek;
          period_order?: number;
          start_time?: string;
          end_time?: string;
          subject_name?: string;
          teacher_name?: string | null;
          created_at?: string | null;
        };
        Relationships: [];
      };

      schedule_assets: {
        Row: {
          id: string;
          title: string | null;
          image_url: string;
          updated_at: string | null;
        };
        Insert: {
          id?: string;
          title?: string | null;
          image_url: string;
          updated_at?: string | null;
        };
        Update: {
          id?: string;
          title?: string | null;
          image_url?: string;
          updated_at?: string | null;
        };
        Relationships: [];
      };

      cash_weekly_payments: {
        Row: {
          id: string;
          student_id: string;
          month: number;
          year: number;
          week_number: number;
          amount: number;
          paid_at: string | null;
        };
        Insert: {
          id?: string;
          student_id: string;
          month: number;
          year: number;
          week_number: number;
          amount?: number;
          paid_at?: string | null;
        };
        Update: {
          id?: string;
          student_id?: string;
          month?: number;
          year?: number;
          week_number?: number;
          amount?: number;
          paid_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "cash_weekly_payments_student_id_fkey";
            columns: ["student_id"];
            isOneToOne: false;
            referencedRelation: "students";
            referencedColumns: ["id"];
          },
        ];
      };

      cash_expenses: {
        Row: {
          id: string;
          expense_date: string;
          expense_name: string;
          amount: number;
          created_by: string | null;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          expense_date?: string;
          expense_name: string;
          amount: number;
          created_by?: string | null;
          created_at?: string | null;
        };
        Update: {
          id?: string;
          expense_date?: string;
          expense_name?: string;
          amount?: number;
          created_by?: string | null;
          created_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "cash_expenses_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };

      moment_posts: {
        Row: {
          id: string;
          caption: string;
          image_url: string;
          cloudinary_public_id: string;
          likes_count: number;
          created_by: string | null;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          caption: string;
          image_url: string;
          cloudinary_public_id: string;
          likes_count?: number;
          created_by?: string | null;
          created_at?: string | null;
        };
        Update: {
          id?: string;
          caption?: string;
          image_url?: string;
          cloudinary_public_id?: string;
          likes_count?: number;
          created_by?: string | null;
          created_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "moment_posts_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };

      moment_likes: {
        Row: {
          id: string;
          post_id: string;
          user_id: string;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          post_id: string;
          user_id: string;
          created_at?: string | null;
        };
        Update: {
          id?: string;
          post_id?: string;
          user_id?: string;
          created_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "moment_likes_post_id_fkey";
            columns: ["post_id"];
            isOneToOne: false;
            referencedRelation: "moment_posts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "moment_likes_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };

      moment_comments: {
        Row: {
          id: string;
          post_id: string;
          user_id: string;
          comment_text: string;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          post_id: string;
          user_id: string;
          comment_text: string;
          created_at?: string | null;
        };
        Update: {
          id?: string;
          post_id?: string;
          user_id?: string;
          comment_text?: string;
          created_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "moment_comments_post_id_fkey";
            columns: ["post_id"];
            isOneToOne: false;
            referencedRelation: "moment_posts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "moment_comments_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      is_admin: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
      is_levantra_student: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
      get_cash_summary: {
        Args: {
          p_month?: number | null;
          p_year?: number | null;
        };
        Returns: {
          total_revenue: number;
          total_expenses: number;
          balance: number;
        }[];
      };
      get_public_profiles: {
        Args: {
          p_user_ids: string[];
        };
        Returns: {
          id: string;
          full_name: string;
          avatar_url: string | null;
        }[];
      };
      admin_update_profile_access: {
        Args: {
          p_user_id: string;
          p_role?: UserRole | null;
          p_student_id?: string | null;
          p_update_student_id?: boolean;
        };
        Returns: {
          id: string;
          student_id: string | null;
          full_name: string;
          email: string;
          avatar_url: string | null;
          role: UserRole;
          created_at: string | null;
        };
      };
    };
    Enums: {
      user_role: UserRole;
      day_of_week: DayOfWeek;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type PublicSchema = Database["public"];

export type Tables<T extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][T]["Row"];

export type TablesInsert<T extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][T]["Insert"];

export type TablesUpdate<T extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][T]["Update"];

export type Enums<T extends keyof PublicSchema["Enums"]> =
  PublicSchema["Enums"][T];
