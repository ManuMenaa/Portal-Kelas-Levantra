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

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string;
          email: string;
          avatar_url: string | null;
          role: UserRole;
          created_at: string;
        };
        Insert: {
          id: string;
          full_name: string;
          email: string;
          avatar_url?: string | null;
          role?: UserRole;
          created_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string;
          email?: string;
          avatar_url?: string | null;
          role?: UserRole;
          created_at?: string;
        };
        Relationships: [];
      };
      students: {
        Row: {
          id: string;
          absen_number: number;
          full_name: string;
          nickname: string;
          photo_filename: string | null;
          extracurriculars: string[];
          achievements: string[];
          class_position: string | null;
          position_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          absen_number: number;
          full_name: string;
          nickname: string;
          photo_filename?: string | null;
          extracurriculars?: string[];
          achievements?: string[];
          class_position?: string | null;
          position_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          absen_number?: number;
          full_name?: string;
          nickname?: string;
          photo_filename?: string | null;
          extracurriculars?: string[];
          achievements?: string[];
          class_position?: string | null;
          position_order?: number;
          created_at?: string;
          updated_at?: string;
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
          updated_at: string;
        };
        Insert: {
          id?: string;
          full_name: string;
          nickname: string;
          subject_taught?: string | null;
          photo_filename?: string | null;
          updated_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string;
          nickname?: string;
          subject_taught?: string | null;
          photo_filename?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      website_reviews: {
        Row: {
          id: string;
          user_id: string;
          rating: number;
          content: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          rating?: number;
          content: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          rating?: number;
          content?: string;
          created_at?: string;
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
          created_at: string;
        };
        Insert: {
          id?: string;
          day: DayOfWeek;
          period_order: number;
          start_time: string;
          end_time: string;
          subject_name: string;
          teacher_name?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          day?: DayOfWeek;
          period_order?: number;
          start_time?: string;
          end_time?: string;
          subject_name?: string;
          teacher_name?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      schedule_assets: {
        Row: {
          id: string;
          title: string;
          image_url: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title?: string;
          image_url: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          image_url?: string;
          updated_at?: string;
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
          paid_at: string;
        };
        Insert: {
          id?: string;
          student_id: string;
          month: number;
          year: number;
          week_number: number;
          amount?: number;
          paid_at?: string;
        };
        Update: {
          id?: string;
          student_id?: string;
          month?: number;
          year?: number;
          week_number?: number;
          amount?: number;
          paid_at?: string;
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
          created_at: string;
        };
        Insert: {
          id?: string;
          expense_date?: string;
          expense_name: string;
          amount: number;
          created_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          expense_date?: string;
          expense_name?: string;
          amount?: number;
          created_by?: string | null;
          created_at?: string;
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
          created_at: string;
        };
        Insert: {
          id?: string;
          caption: string;
          image_url: string;
          cloudinary_public_id: string;
          likes_count?: number;
          created_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          caption?: string;
          image_url?: string;
          cloudinary_public_id?: string;
          likes_count?: number;
          created_by?: string | null;
          created_at?: string;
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
          created_at: string;
        };
        Insert: {
          id?: string;
          post_id: string;
          user_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          post_id?: string;
          user_id?: string;
          created_at?: string;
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
          created_at: string;
        };
        Insert: {
          id?: string;
          post_id: string;
          user_id: string;
          comment_text: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          post_id?: string;
          user_id?: string;
          comment_text?: string;
          created_at?: string;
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
    };
    Enums: {
      user_role: UserRole;
      day_of_week: DayOfWeek;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
}

// ============================================================================
// HELPER TYPE ALIASES UNTUK KOMPONEN FRONTEND
// ============================================================================
export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Student = Database["public"]["Tables"]["students"]["Row"];
export type HomeroomTeacher =
  Database["public"]["Tables"]["homeroom_teacher"]["Row"];
export type WebsiteReview =
  Database["public"]["Tables"]["website_reviews"]["Row"];
export type ClassSchedule =
  Database["public"]["Tables"]["class_schedules"]["Row"];
export type ScheduleAsset =
  Database["public"]["Tables"]["schedule_assets"]["Row"];
export type CashWeeklyPayment =
  Database["public"]["Tables"]["cash_weekly_payments"]["Row"];
export type CashExpense = Database["public"]["Tables"]["cash_expenses"]["Row"];
export type MomentPost = Database["public"]["Tables"]["moment_posts"]["Row"];
export type MomentLike = Database["public"]["Tables"]["moment_likes"]["Row"];
export type MomentComment =
  Database["public"]["Tables"]["moment_comments"]["Row"];

export interface WebsiteReviewWithProfile extends WebsiteReview {
  profiles: Pick<Profile, "full_name" | "avatar_url"> | null;
}

export interface MomentCommentWithProfile extends MomentComment {
  profiles: Pick<Profile, "full_name" | "avatar_url" | "role"> | null;
}

export interface MomentPostWithDetails extends MomentPost {
  moment_comments: MomentCommentWithProfile[];
  is_liked_by_me?: boolean;
}
