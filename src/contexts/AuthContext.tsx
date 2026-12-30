import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { AuthError, Session, User } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import type { Tables, UserRole } from "@/types/database.types";

export type { UserRole };
export type UserProfile = Tables<"profiles">;

export interface AuthActionResult {
  error: string | null;
}

export interface SignUpResult extends AuthActionResult {
  needsEmailConfirmation: boolean;
}

export interface OpenAuthModalOptions {
  reason?: string;
  onAuthenticated?: () => void;
}

export interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: UserProfile | null;
  isConfigured: boolean;
  isAuthenticated: boolean;
  isLoading: boolean;
  isProfileLoading: boolean;
  profileError: string | null;
  isAdmin: boolean;
  isLevantraStudent: boolean;
  canViewWeeklyPayments: boolean;
  isAuthModalOpen: boolean;
  authModalReason: string | null;
  openAuthModal: (options?: OpenAuthModalOptions) => void;
  closeAuthModal: () => void;
  requireAuth: (action: () => void, reason?: string) => boolean;
  signInWithEmail: (
    email: string,
    password: string,
  ) => Promise<AuthActionResult>;
  signUpWithEmail: (
    email: string,
    password: string,
    fullName: string,
  ) => Promise<SignUpResult>;
  signOut: () => Promise<AuthActionResult>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const CONFIG_ERROR_MESSAGE =
  "Layanan autentikasi belum dikonfigurasi. Periksa VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY.";

function mapAuthErrorMessage(error: AuthError): string {
  const code = error.code ?? "";
  const message = error.message.toLowerCase();

  switch (code) {
    case "invalid_credentials":
      return "Email atau kata sandi belum sesuai. Silakan periksa kembali.";
    case "email_not_confirmed":
      return "Email Anda belum diverifikasi. Silakan periksa kotak masuk atau folder spam.";
    case "user_already_exists":
    case "email_exists":
      return "Email ini sudah terdaftar. Silakan masuk menggunakan akun tersebut.";
    case "weak_password":
      return "Kata sandi belum memenuhi syarat keamanan. Gunakan minimal 6 karakter yang lebih kuat.";
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return "Terlalu banyak percobaan dalam waktu singkat. Silakan tunggu beberapa saat lalu coba lagi.";
    case "signup_disabled":
      return "Pendaftaran akun baru sedang dinonaktifkan sementara.";
    default:
      break;
  }

  if (message.includes("invalid login credentials")) {
    return "Email atau kata sandi belum sesuai. Silakan periksa kembali.";
  }
  if (message.includes("email not confirmed")) {
    return "Email Anda belum diverifikasi. Silakan periksa kotak masuk atau folder spam.";
  }
  if (message.includes("already registered")) {
    return "Email ini sudah terdaftar. Silakan masuk menggunakan akun tersebut.";
  }
  if (message.includes("password")) {
    return "Kata sandi belum valid atau terlalu lemah. Silakan periksa kembali.";
  }
  if (message.includes("network") || message.includes("fetch")) {
    return "Koneksi ke layanan autentikasi gagal. Periksa jaringan Anda lalu coba lagi.";
  }

  return "Terjadi kendala saat memproses autentikasi. Silakan coba lagi beberapa saat lagi.";
}

function parseUserProfile(raw: unknown): UserProfile | null {
  if (!raw || typeof raw !== "object") {
    return null;
  }

  const row = raw as Record<string, unknown>;
  if (
    typeof row.id !== "string" ||
    typeof row.full_name !== "string" ||
    typeof row.email !== "string"
  ) {
    return null;
  }

  return {
    id: row.id,
    student_id: typeof row.student_id === "string" ? row.student_id : null,
    full_name: row.full_name,
    email: row.email,
    avatar_url: typeof row.avatar_url === "string" ? row.avatar_url : null,
    role: row.role === "admin" ? "admin" : "user",
    created_at: typeof row.created_at === "string" ? row.created_at : null,
  };
}

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const queryClient = useQueryClient();

  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(isSupabaseConfigured);
  const [isProfileLoading, setIsProfileLoading] = useState<boolean>(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [authModalReason, setAuthModalReason] = useState<string | null>(null);

  const previousUserIdRef = useRef<string | null | undefined>(undefined);
  const currentUserIdRef = useRef<string | null>(null);
  const profileRequestIdRef = useRef<number>(0);
  const pendingActionRef = useRef<(() => void) | null>(null);

  const user = session?.user ?? null;
  const userId = user?.id ?? null;

  useEffect(() => {
    currentUserIdRef.current = userId;
  }, [userId]);

  const syncQueryCacheForUser = useCallback(
    (nextUserId: string | null) => {
      const prevUserId = previousUserIdRef.current;

      if (prevUserId !== undefined) {
        if (prevUserId !== null && prevUserId !== nextUserId) {
          queryClient.clear();
        } else if (prevUserId === null && nextUserId !== null) {
          void queryClient.invalidateQueries({ queryKey: ["moments"] });
          queryClient.removeQueries({ queryKey: ["cash"] });
        }
      }

      previousUserIdRef.current = nextUserId;
    },
    [queryClient],
  );

  useEffect(() => {
    if (!supabase) {
      setSession(null);
      setIsLoading(false);
      previousUserIdRef.current = null;
      return;
    }

    let isMounted = true;

    const applySession = (nextSession: Session | null) => {
      if (!isMounted) {
        return;
      }

      const nextUserId = nextSession?.user.id ?? null;
      syncQueryCacheForUser(nextUserId);
      setSession(nextSession);
      setIsLoading(false);
    };

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      applySession(nextSession);
    });

    void supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!isMounted) {
          return;
        }
        if (error) {
          applySession(null);
          return;
        }
        applySession(data.session);
      })
      .catch(() => {
        if (!isMounted) {
          return;
        }
        applySession(null);
      });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [syncQueryCacheForUser]);

  const loadProfileByUserId = useCallback(async (targetUserId: string) => {
    const requestId = profileRequestIdRef.current + 1;
    profileRequestIdRef.current = requestId;

    if (!supabase) {
      setProfile(null);
      setProfileError(null);
      setIsProfileLoading(false);
      return;
    }

    setIsProfileLoading(true);
    setProfileError(null);

    try {
      const { data, error } = await supabase
        .from("profiles")
        .select(
          "id, student_id, full_name, email, avatar_url, role, created_at",
        )
        .eq("id", targetUserId)
        .maybeSingle();

      if (
        requestId !== profileRequestIdRef.current ||
        currentUserIdRef.current !== targetUserId
      ) {
        return;
      }

      if (error) {
        setProfile(null);
        setProfileError("Gagal memuat profil akun. Silakan coba lagi.");
        return;
      }

      setProfile(parseUserProfile(data));
    } catch {
      if (
        requestId !== profileRequestIdRef.current ||
        currentUserIdRef.current !== targetUserId
      ) {
        return;
      }

      setProfile(null);
      setProfileError("Gagal memuat profil akun. Periksa koneksi Anda.");
    } finally {
      if (requestId === profileRequestIdRef.current) {
        setIsProfileLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!userId || !supabase) {
      profileRequestIdRef.current += 1;
      setProfile(null);
      setProfileError(null);
      setIsProfileLoading(false);
      return;
    }

    void loadProfileByUserId(userId);
  }, [userId, loadProfileByUserId]);

  useEffect(() => {
    if (!userId) {
      return;
    }

    const pendingAction = pendingActionRef.current;
    pendingActionRef.current = null;
    setIsAuthModalOpen(false);
    setAuthModalReason(null);

    if (pendingAction) {
      pendingAction();
    }
  }, [userId]);

  const openAuthModal = useCallback((options?: OpenAuthModalOptions) => {
    pendingActionRef.current = options?.onAuthenticated ?? null;
    setAuthModalReason(options?.reason ?? null);
    setIsAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    pendingActionRef.current = null;
    setIsAuthModalOpen(false);
    setAuthModalReason(null);
  }, []);

  const requireAuth = useCallback(
    (action: () => void, reason?: string): boolean => {
      if (currentUserIdRef.current) {
        action();
        return true;
      }

      openAuthModal({ reason, onAuthenticated: action });
      return false;
    },
    [openAuthModal],
  );

  const signInWithEmail = useCallback(
    async (email: string, password: string): Promise<AuthActionResult> => {
      if (!supabase) {
        return { error: CONFIG_ERROR_MESSAGE };
      }

      const trimmedEmail = email.trim();
      if (!trimmedEmail || !password) {
        return { error: "Email dan kata sandi wajib diisi." };
      }

      try {
        const { error } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        });

        if (error) {
          return { error: mapAuthErrorMessage(error) };
        }

        return { error: null };
      } catch {
        return {
          error:
            "Tidak dapat terhubung ke layanan autentikasi. Periksa koneksi Anda lalu coba lagi.",
        };
      }
    },
    [],
  );

  const signUpWithEmail = useCallback(
    async (
      email: string,
      password: string,
      fullName: string,
    ): Promise<SignUpResult> => {
      if (!supabase) {
        return { error: CONFIG_ERROR_MESSAGE, needsEmailConfirmation: false };
      }

      const trimmedEmail = email.trim();
      const trimmedFullName = fullName.trim();

      if (!trimmedFullName) {
        return {
          error: "Nama lengkap wajib diisi.",
          needsEmailConfirmation: false,
        };
      }
      if (trimmedFullName.length > 100) {
        return {
          error: "Nama lengkap maksimal 100 karakter.",
          needsEmailConfirmation: false,
        };
      }
      if (!trimmedEmail) {
        return {
          error: "Email wajib diisi.",
          needsEmailConfirmation: false,
        };
      }
      if (password.length < 6) {
        return {
          error: "Kata sandi minimal 6 karakter.",
          needsEmailConfirmation: false,
        };
      }

      try {
        const { data, error } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
          options: {
            data: {
              full_name: trimmedFullName,
            },
            emailRedirectTo:
              typeof window !== "undefined"
                ? `${window.location.origin}/`
                : undefined,
          },
        });

        if (error) {
          return {
            error: mapAuthErrorMessage(error),
            needsEmailConfirmation: false,
          };
        }

        return {
          error: null,
          needsEmailConfirmation: data.session === null,
        };
      } catch {
        return {
          error:
            "Tidak dapat terhubung ke layanan autentikasi. Periksa koneksi Anda lalu coba lagi.",
          needsEmailConfirmation: false,
        };
      }
    },
    [],
  );

  const signOut = useCallback(async (): Promise<AuthActionResult> => {
    if (!supabase) {
      return { error: CONFIG_ERROR_MESSAGE };
    }

    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        return { error: mapAuthErrorMessage(error) };
      }

      return { error: null };
    } catch {
      return {
        error: "Gagal keluar dari akun. Periksa koneksi Anda lalu coba lagi.",
      };
    }
  }, []);

  const refreshProfile = useCallback(async (): Promise<void> => {
    const activeUserId = currentUserIdRef.current;
    if (!activeUserId) {
      return;
    }

    await loadProfileByUserId(activeUserId);
  }, [loadProfileByUserId]);

  const isAdmin = profile?.role === "admin";
  const isLevantraStudent =
    profile?.student_id !== null && profile?.student_id !== undefined;
  const canViewWeeklyPayments = isLevantraStudent || isAdmin;

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user,
      profile,
      isConfigured: isSupabaseConfigured,
      isAuthenticated: user !== null,
      isLoading,
      isProfileLoading,
      profileError,
      isAdmin,
      isLevantraStudent,
      canViewWeeklyPayments,
      isAuthModalOpen,
      authModalReason,
      openAuthModal,
      closeAuthModal,
      requireAuth,
      signInWithEmail,
      signUpWithEmail,
      signOut,
      refreshProfile,
    }),
    [
      session,
      user,
      profile,
      isLoading,
      isProfileLoading,
      profileError,
      isAdmin,
      isLevantraStudent,
      canViewWeeklyPayments,
      isAuthModalOpen,
      authModalReason,
      openAuthModal,
      closeAuthModal,
      requireAuth,
      signInWithEmail,
      signUpWithEmail,
      signOut,
      refreshProfile,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Diletakkan bersama AuthProvider agar konsumsi konteks terpusat dalam satu modul.
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth harus digunakan di dalam AuthProvider.");
  }

  return context;
}
