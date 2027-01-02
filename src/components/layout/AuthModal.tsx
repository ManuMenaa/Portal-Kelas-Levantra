import { useEffect, useId, useRef, useState } from "react";
import type { SubmitEvent } from "react";
import { Link } from "react-router";
import {
  CircleAlert,
  CircleCheck,
  Eye,
  EyeOff,
  LoaderCircle,
  LogIn,
  UserPlus,
  X,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

type AuthMode = "login" | "register";

const DEFAULT_REASON =
  "Masuk dengan akun Anda untuk menulis ulasan, memberi suka, atau berkomentar di Portal Kelas LEVANTRA.";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const INPUT_CLASS =
  "h-11 min-h-11 w-full rounded-lg border-dark-khaki-300 bg-white px-3.5 py-2.5 text-base text-dark-khaki-950 placeholder:text-dark-khaki-700/70 focus-visible:border-golden-orange-800 focus-visible:ring-golden-orange-800/30 disabled:bg-dark-khaki-100 disabled:opacity-70 md:text-sm";

const TAB_TRIGGER_CLASS =
  "h-auto min-h-11 cursor-pointer gap-2 rounded-lg border border-transparent px-3 py-2 text-sm font-semibold text-dark-khaki-800 hover:text-dark-khaki-950 data-active:border-dark-khaki-300 data-active:bg-white data-active:text-dark-khaki-950 data-active:shadow-xs";

interface AuthModalFormProps {
  reason: string | null;
  isConfigured: boolean;
  isSubmitting: boolean;
  onSubmittingChange: (submitting: boolean) => void;
  onClose: () => void;
  onSignIn: (
    email: string,
    password: string,
  ) => Promise<{ error: string | null }>;
  onSignUp: (
    email: string,
    password: string,
    fullName: string,
  ) => Promise<{ error: string | null; needsEmailConfirmation: boolean }>;
}

function AuthModalForm({
  reason,
  isConfigured,
  isSubmitting,
  onSubmittingChange,
  onClose,
  onSignIn,
  onSignUp,
}: AuthModalFormProps) {
  const baseId = useId();
  const fullNameId = `${baseId}-full-name`;
  const emailId = `${baseId}-email`;
  const passwordId = `${baseId}-password`;
  const passwordHintId = `${baseId}-password-hint`;
  const confirmPasswordId = `${baseId}-confirm-password`;

  const [mode, setMode] = useState<AuthMode>("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const fullNameInputRef = useRef<HTMLInputElement>(null);
  const initialIsConfiguredRef = useRef(isConfigured);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;

    const rafId = window.requestAnimationFrame(() => {
      if (initialIsConfiguredRef.current) {
        emailInputRef.current?.focus();
      } else {
        closeButtonRef.current?.focus();
      }
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      isMountedRef.current = false;
      onSubmittingChange(false);
    };
  }, [onSubmittingChange]);

  const switchMode = (nextMode: AuthMode) => {
    if (isSubmitting || nextMode === mode) {
      return;
    }

    setMode(nextMode);
    setErrorMessage(null);
    setSuccessMessage(null);
    setShowPassword(false);
    setShowConfirmPassword(false);
    if (nextMode === "login") {
      setConfirmPassword("");
    }
  };

  const handleModeChange = (value: unknown) => {
    if (value === "login" || value === "register") {
      switchMode(value);
    }
  };

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting || !isConfigured) {
      return;
    }

    setErrorMessage(null);
    setSuccessMessage(null);

    const trimmedEmail = email.trim();
    const trimmedName = fullName.trim();

    if (mode === "register") {
      if (!trimmedName) {
        setErrorMessage("Nama lengkap wajib diisi.");
        fullNameInputRef.current?.focus();
        return;
      }
      if (trimmedName.length > 100) {
        setErrorMessage("Nama lengkap maksimal 100 karakter.");
        fullNameInputRef.current?.focus();
        return;
      }
    }

    if (!trimmedEmail) {
      setErrorMessage("Alamat email wajib diisi.");
      emailInputRef.current?.focus();
      return;
    }

    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setErrorMessage("Format email belum valid. Contoh: nama@email.com.");
      emailInputRef.current?.focus();
      return;
    }

    if (!password) {
      setErrorMessage("Kata sandi wajib diisi.");
      return;
    }

    if (mode === "register") {
      if (password.length < 6) {
        setErrorMessage("Kata sandi minimal 6 karakter.");
        return;
      }
      if (password !== confirmPassword) {
        setErrorMessage("Konfirmasi kata sandi belum sama.");
        return;
      }
    }

    onSubmittingChange(true);

    if (mode === "login") {
      const result = await onSignIn(trimmedEmail, password);
      onSubmittingChange(false);

      if (!isMountedRef.current) {
        return;
      }

      if (result.error) {
        setErrorMessage(result.error);
      }
      return;
    }

    const result = await onSignUp(trimmedEmail, password, trimmedName);
    onSubmittingChange(false);

    if (!isMountedRef.current) {
      return;
    }

    if (result.error) {
      setErrorMessage(result.error);
      return;
    }

    if (result.needsEmailConfirmation) {
      setPassword("");
      setConfirmPassword("");
      setShowPassword(false);
      setShowConfirmPassword(false);
      setSuccessMessage(
        "Pendaftaran berhasil! Kami sudah mengirim tautan verifikasi ke email Anda. Periksa kotak masuk atau folder spam, lalu masuk setelah akun terverifikasi.",
      );
    }
  };

  const activeReason = reason?.trim() || DEFAULT_REASON;
  const isRegisterMode = mode === "register";

  const panelContent = (
    <>
      {!isConfigured ? (
        <Alert
          variant="destructive"
          className="mb-4 border-red-200 bg-red-50 px-3.5 py-3 text-red-900 *:data-[slot=alert-description]:text-red-900"
        >
          <CircleAlert className="size-4" aria-hidden="true" />
          <AlertDescription className="leading-relaxed text-pretty">
            Layanan akun belum terhubung. Silakan periksa konfigurasi Supabase
            sebelum mencoba masuk atau mendaftar.
          </AlertDescription>
        </Alert>
      ) : null}

      {errorMessage ? (
        <Alert
          variant="destructive"
          className="mb-4 border-red-200 bg-red-50 px-3.5 py-3 text-red-900 *:data-[slot=alert-description]:text-red-900"
        >
          <CircleAlert className="size-4" aria-hidden="true" />
          <AlertDescription className="leading-relaxed text-pretty">
            {errorMessage}
          </AlertDescription>
        </Alert>
      ) : null}

      {successMessage ? (
        <Alert
          role="status"
          className="mb-4 border-emerald-200 bg-emerald-50 px-3.5 py-3 text-emerald-950 *:[svg]:row-span-1 *:[svg]:text-emerald-800"
        >
          <CircleCheck className="size-4" aria-hidden="true" />
          <AlertDescription className="col-start-2 leading-relaxed text-pretty text-emerald-950">
            {successMessage}
          </AlertDescription>
          <Button
            type="button"
            variant="outline"
            onClick={() => switchMode("login")}
            className="col-span-full mt-2.5 min-h-11 w-full cursor-pointer border-emerald-300 bg-white px-4 py-2 text-sm font-semibold text-emerald-950 hover:bg-emerald-100 hover:text-emerald-950"
          >
            Lanjut ke Halaman Masuk
          </Button>
        </Alert>
      ) : null}

      <form onSubmit={(event) => void handleSubmit(event)} noValidate>
        <div className="space-y-4">
          {isRegisterMode ? (
            <div>
              <Label
                htmlFor={fullNameId}
                className="mb-1.5 block text-sm font-semibold text-dark-khaki-950"
              >
                Nama lengkap
              </Label>
              <Input
                ref={fullNameInputRef}
                id={fullNameId}
                type="text"
                autoComplete="name"
                maxLength={100}
                required
                disabled={isSubmitting || !isConfigured}
                value={fullName}
                onChange={(event) => {
                  setFullName(event.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                placeholder="Contoh: Nama Lengkap Anda"
                className={INPUT_CLASS}
              />
            </div>
          ) : null}

          <div>
            <Label
              htmlFor={emailId}
              className="mb-1.5 block text-sm font-semibold text-dark-khaki-950"
            >
              Email
            </Label>
            <Input
              ref={emailInputRef}
              id={emailId}
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              disabled={isSubmitting || !isConfigured}
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                if (errorMessage) setErrorMessage(null);
              }}
              placeholder="nama@email.com"
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <Label
              htmlFor={passwordId}
              className="mb-1.5 block text-sm font-semibold text-dark-khaki-950"
            >
              Kata sandi
            </Label>
            <div className="relative">
              <Input
                id={passwordId}
                type={showPassword ? "text" : "password"}
                autoComplete={
                  isRegisterMode ? "new-password" : "current-password"
                }
                minLength={isRegisterMode ? 6 : undefined}
                required
                disabled={isSubmitting || !isConfigured}
                aria-describedby={isRegisterMode ? passwordHintId : undefined}
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                placeholder={
                  isRegisterMode ? "Minimal 6 karakter" : "Masukkan kata sandi"
                }
                className={cn(INPUT_CLASS, "pr-12")}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setShowPassword((prev) => !prev)}
                disabled={isSubmitting || !isConfigured}
                aria-label={
                  showPassword ? "Sembunyikan kata sandi" : "Lihat kata sandi"
                }
                aria-pressed={showPassword}
                className="absolute top-0 right-0 size-11 cursor-pointer rounded-l-none rounded-r-lg text-dark-khaki-800 hover:bg-transparent hover:text-dark-khaki-950"
              >
                {showPassword ? (
                  <EyeOff className="size-4" aria-hidden="true" />
                ) : (
                  <Eye className="size-4" aria-hidden="true" />
                )}
              </Button>
            </div>
            {isRegisterMode ? (
              <p
                id={passwordHintId}
                className="mt-1.5 text-xs leading-relaxed text-dark-khaki-800"
              >
                Gunakan minimal 6 karakter dan hindari memakai kata sandi yang
                sama dengan akun penting lainnya.
              </p>
            ) : null}
          </div>

          {isRegisterMode ? (
            <div>
              <Label
                htmlFor={confirmPasswordId}
                className="mb-1.5 block text-sm font-semibold text-dark-khaki-950"
              >
                Ulangi kata sandi
              </Label>
              <div className="relative">
                <Input
                  id={confirmPasswordId}
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  minLength={6}
                  required
                  disabled={isSubmitting || !isConfigured}
                  value={confirmPassword}
                  onChange={(event) => {
                    setConfirmPassword(event.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder="Ketik ulang kata sandi"
                  className={cn(INPUT_CLASS, "pr-12")}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  disabled={isSubmitting || !isConfigured}
                  aria-label={
                    showConfirmPassword
                      ? "Sembunyikan konfirmasi kata sandi"
                      : "Lihat konfirmasi kata sandi"
                  }
                  aria-pressed={showConfirmPassword}
                  className="absolute top-0 right-0 size-11 cursor-pointer rounded-l-none rounded-r-lg text-dark-khaki-800 hover:bg-transparent hover:text-dark-khaki-950"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="size-4" aria-hidden="true" />
                  ) : (
                    <Eye className="size-4" aria-hidden="true" />
                  )}
                </Button>
              </div>
            </div>
          ) : null}
        </div>

        {isRegisterMode ? (
          <p className="mt-4 rounded-xl border border-dark-khaki-200 bg-dark-khaki-50 px-3.5 py-2.5 text-xs leading-relaxed text-dark-khaki-800">
            Akun baru otomatis terdaftar sebagai akun umum. Jika Anda siswa
            LEVANTRA atau pengurus kelas, verifikasi akses dilakukan oleh admin
            kelas.
          </p>
        ) : null}

        <Button
          type="submit"
          disabled={isSubmitting || !isConfigured}
          aria-busy={isSubmitting}
          className="mt-5 min-h-11 w-full cursor-pointer gap-2 px-4 py-2.5 text-sm font-semibold hover:bg-golden-orange-900"
        >
          {isSubmitting ? (
            <>
              <LoaderCircle
                className="size-4 animate-spin"
                aria-hidden="true"
              />
              {isRegisterMode ? "Mendaftarkan akun..." : "Memproses..."}
            </>
          ) : isRegisterMode ? (
            <>
              <UserPlus className="size-4" aria-hidden="true" />
              Daftar Akun
            </>
          ) : (
            <>
              <LogIn className="size-4" aria-hidden="true" />
              Masuk
            </>
          )}
        </Button>
      </form>

      <Separator className="my-4 bg-dark-khaki-100" />

      <p className="text-xs leading-relaxed text-dark-khaki-800">
        Dengan melanjutkan, Anda memahami pengelolaan data akun sesuai{" "}
        <Link
          to="/privasi"
          onClick={onClose}
          className="font-semibold text-golden-orange-900 underline underline-offset-2 hover:text-dark-khaki-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-golden-orange-800"
        >
          Kebijakan Privasi
        </Link>{" "}
        dan{" "}
        <Link
          to="/syarat"
          onClick={onClose}
          className="font-semibold text-golden-orange-900 underline underline-offset-2 hover:text-dark-khaki-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-golden-orange-800"
        >
          Syarat &amp; Ketentuan
        </Link>
        .
      </p>
    </>
  );

  return (
    <>
      <DialogHeader className="gap-0">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-widest text-golden-orange-800 uppercase">
              XII.7 · LEVANTRA
            </p>
            <DialogTitle className="mt-1 font-display text-2xl leading-tight font-bold text-dark-khaki-950">
              {isRegisterMode ? "Buat Akun Baru" : "Masuk ke Portal"}
            </DialogTitle>
          </div>

          <DialogClose
            disabled={isSubmitting}
            render={
              <Button
                ref={closeButtonRef}
                type="button"
                variant="outline"
                size="icon"
                aria-label="Tutup dialog akun"
                className="size-11 shrink-0 cursor-pointer border-dark-khaki-200 bg-dark-khaki-50 text-dark-khaki-900 hover:bg-dark-khaki-100 hover:text-dark-khaki-950"
              />
            }
          >
            <X className="size-5" aria-hidden="true" />
          </DialogClose>
        </div>

        <DialogDescription className="mt-2 text-sm leading-relaxed text-dark-khaki-800">
          {activeReason}
        </DialogDescription>
      </DialogHeader>

      <Tabs
        value={mode}
        onValueChange={handleModeChange}
        className="mt-5 gap-0"
      >
        <TabsList
          aria-label="Pilihan akses akun"
          className="grid h-auto w-full grid-cols-2 gap-1 rounded-xl border border-dark-khaki-200 bg-dark-khaki-100 p-1 group-data-horizontal/tabs:h-auto"
        >
          <TabsTrigger
            value="login"
            disabled={isSubmitting}
            className={TAB_TRIGGER_CLASS}
          >
            <LogIn className="size-4" aria-hidden="true" />
            Masuk
          </TabsTrigger>
          <TabsTrigger
            value="register"
            disabled={isSubmitting}
            className={TAB_TRIGGER_CLASS}
          >
            <UserPlus className="size-4" aria-hidden="true" />
            Daftar
          </TabsTrigger>
        </TabsList>

        <TabsContent value="login" className="mt-5">
          {panelContent}
        </TabsContent>
        <TabsContent value="register" className="mt-5">
          {panelContent}
        </TabsContent>
      </Tabs>
    </>
  );
}

export default function AuthModal() {
  const {
    isAuthModalOpen,
    authModalReason,
    isConfigured,
    closeAuthModal,
    signInWithEmail,
    signUpWithEmail,
  } = useAuth();

  const [isSubmitting, setIsSubmitting] = useState(false);

  return (
    <Dialog
      open={isAuthModalOpen}
      onOpenChange={(open) => {
        if (!open && !isSubmitting) {
          closeAuthModal();
        }
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="max-h-[calc(100dvh-2rem)] gap-0 overflow-y-auto rounded-2xl border border-dark-khaki-200 bg-white p-6 shadow-xl ring-0 sm:max-w-md sm:p-7"
      >
        <AuthModalForm
          reason={authModalReason}
          isConfigured={isConfigured}
          isSubmitting={isSubmitting}
          onSubmittingChange={setIsSubmitting}
          onClose={closeAuthModal}
          onSignIn={signInWithEmail}
          onSignUp={signUpWithEmail}
        />
      </DialogContent>
    </Dialog>
  );
}
