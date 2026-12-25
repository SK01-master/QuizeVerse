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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      categories: {
        Row: {
          accent_hex: string
          created_at: string
          description: string
          gradient_class: string
          id: string
          is_active: boolean
          mood_colors: NonNullable<Json>
          name: string
          secondary_hex: string
          short_label: string
          sort_order: number
          tagline: string
          topics: string[]
        }
        ComputedFields: never
        Insert: {
          accent_hex: string
          created_at?: string
          description: string
          gradient_class: string
          id: string
          is_active?: boolean
          mood_colors?: NonNullable<Json>
          name: string
          secondary_hex: string
          short_label: string
          sort_order?: number
          tagline: string
          topics?: string[]
        }
        Update: {
          accent_hex?: string
          created_at?: string
          description?: string
          gradient_class?: string
          id?: string
          is_active?: boolean
          mood_colors?: NonNullable<Json>
          name?: string
          secondary_hex?: string
          short_label?: string
          sort_order?: number
          tagline?: string
          topics?: string[]
        }
        Relationships: []
      }
      feedback: {
        Row: {
          attempt_id: string | null
          category_id: string
          comments: string | null
          created_at: string
          email: string | null
          id: string
          name: string | null
          rating: number
          score_snapshot: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          attempt_id?: string | null
          category_id?: string
          comments?: string | null
          created_at?: string
          email?: string | null
          id?: string
          name?: string | null
          rating: number
          score_snapshot?: string | null
          user_id?: string | null
        }
        Update: {
          attempt_id?: string | null
          category_id?: string
          comments?: string | null
          created_at?: string
          email?: string | null
          id?: string
          name?: string | null
          rating?: number
          score_snapshot?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "feedback_attempt_id_fkey"
            columns: ["attempt_id"]
            isOneToOne: false
            referencedRelation: "quiz_attempts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feedback_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      leaderboard_entries: {
        Row: {
          best_percentage: number
          best_score: number
          best_time_sec: number
          category_id: string
          completed_at: string
          display_name: string
          is_public: boolean
          total: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          best_percentage: number
          best_score: number
          best_time_sec: number
          category_id: string
          completed_at: string
          display_name: string
          is_public?: boolean
          total: number
          user_id: string
        }
        Update: {
          best_percentage?: number
          best_score?: number
          best_time_sec?: number
          category_id?: string
          completed_at?: string
          display_name?: string
          is_public?: boolean
          total?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "leaderboard_entries_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leaderboard_entries_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string
          id: string
          role: string
          show_on_leaderboard: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name: string
          id: string
          role?: string
          show_on_leaderboard?: boolean
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string
          id?: string
          role?: string
          show_on_leaderboard?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      questions: {
        Row: {
          category_id: string
          correct_index: number
          created_at: string
          difficulty: string
          explanation: string
          id: string
          is_active: boolean
          options: NonNullable<Json>
          question: string
          topic: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category_id: string
          correct_index: number
          created_at?: string
          difficulty?: string
          explanation: string
          id: string
          is_active?: boolean
          options: NonNullable<Json>
          question: string
          topic: string
          updated_at?: string
        }
        Update: {
          category_id?: string
          correct_index?: number
          created_at?: string
          difficulty?: string
          explanation?: string
          id?: string
          is_active?: boolean
          options?: NonNullable<Json>
          question?: string
          topic?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "questions_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_attempt_answers: {
        Row: {
          attempt_id: string
          correct_index: number
          explanation: string
          id: string
          is_correct: boolean
          options: NonNullable<Json>
          question_id: string | null
          question_text: string
          selected_index: number | null
          time_spent_sec: number
          timed_out: boolean
        }
        ComputedFields: never
        Insert: {
          attempt_id: string
          correct_index: number
          explanation: string
          id?: string
          is_correct: boolean
          options: NonNullable<Json>
          question_id?: string | null
          question_text: string
          selected_index?: number | null
          time_spent_sec?: number
          timed_out?: boolean
        }
        Update: {
          attempt_id?: string
          correct_index?: number
          explanation?: string
          id?: string
          is_correct?: boolean
          options?: NonNullable<Json>
          question_id?: string | null
          question_text?: string
          selected_index?: number | null
          time_spent_sec?: number
          timed_out?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "quiz_attempt_answers_attempt_id_fkey"
            columns: ["attempt_id"]
            isOneToOne: false
            referencedRelation: "quiz_attempts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quiz_attempt_answers_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_attempts: {
        Row: {
          category_id: string
          completed_at: string
          id: string
          percentage: number | null
          performance_label: string
          score: number
          time_taken_sec: number
          total: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category_id: string
          completed_at?: string
          id?: string
          percentage?: never
          performance_label: string
          score: number
          time_taken_sec?: number
          total: number
          user_id?: string
        }
        Update: {
          category_id?: string
          completed_at?: string
          id?: string
          percentage?: never
          performance_label?: string
          score?: number
          time_taken_sec?: number
          total?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "quiz_attempts_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quiz_attempts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_leaderboard: {
        Args: { p_category_id?: string; p_limit?: number }
        Returns: {
          best_percentage: number
          best_score: number
          best_time_sec: number
          category_id: string
          completed_at: string
          display_name: string
          total: number
        }[]
      }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
