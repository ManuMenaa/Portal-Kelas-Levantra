import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router";
import {
  ChevronDown,
  LogIn,
  LogOut,
  Menu,
  RefreshCw,
  User,
  X,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useAuth } from "@/contexts/AuthContext";
import { cn, getInitials, getSafeImageUrl } from "@/lib/utils";

const NAV_ITEMS = [
  { to: "/", label: "Beranda", end: true },
  { to: "/siswa", label: "Siswa", end: false },
  { to: "/jadwal", label: "Jadwal", end: false },
  { to: "/kas", label: "Kas", end: false },
  { to: "/momen", label: "Momen", end: false },
] as const;

const LOGO_SRC = "/images/logo-kelas.png";

const AUTH_MODAL_REASON =
  "Masuk untuk menulis review, memberi suka, atau berkomentar di Portal Kelas LEVANTRA.";

function desktopNavLinkClass({ isActive }: { isActive: boolean }): string {
  return cn(
    buttonVariants({ variant: isActive ? "secondary" : "ghost" }),
    "min-h-11 border px-3 py-2 text-sm",
    isActive
      ? "border-dark-khaki-400/70 bg-dark-khaki-200/80 font-semibold text-dark-khaki-950 hover:bg-dark-khaki-200"
      : "border-transparent font-medium text-dark-khaki-800 hover:bg-dark-khaki-100 hover:text-dark-khaki-950",
  );
}

function mobileNavLinkClass({ isActive }: { isActive: boolean }): string {
  return cn(
    buttonVariants({ variant: isActive ? "secondary" : "ghost" }),
    "min-h-11 w-full justify-start border px-3 py-2.5 text-sm",
    isActive
      ? "border-dark-khaki-400/70 bg-dark-khaki-200/80 font-semibold text-dark-khaki-950 hover:bg-dark-khaki-200"
      : "border-transparent font-medium text-dark-khaki-800 hover:bg-dark-khaki-100 hover:text-dark-khaki-950",
  );
}

interface AccountAvatarProps {
  avatarUrl: string | null;
  displayName: string;
}

function AccountAvatar({ avatarUrl, displayName }: AccountAvatarProps) {
  const initials = getInitials(displayName);

  return (
    <Avatar
      size="default"
      className="bg-dark-khaki-200 after:border-dark-khaki-300"
    >
      {avatarUrl ? (
        <AvatarImage
          src={avatarUrl}
          alt=""
          width={32}
          height={32}
          referrerPolicy="no-referrer"
        />
      ) : null}
      <AvatarFallback className="bg-dark-khaki-200 text-xs font-bold text-dark-khaki-950">
        {initials ? (
          <span aria-hidden="true">{initials}</span>
        ) : (
          <User className="size-4" aria-hidden="true" />
        )}
      </AvatarFallback>
    </Avatar>
  );
}

export default function Navbar() {
  const { pathname } = useLocation();
  const {
    user,
    profile,
    isAuthenticated,
    isLoading,
    isProfileLoading,
    profileError,
    isAdmin,
    isLevantraStudent,
    openAuthModal,
    signOut,
    refreshProfile,
  } = useAuth();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [logoLoadFailed, setLogoLoadFailed] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState<string | null>(null);

  const displayName =
    profile?.full_name.trim() || user?.email?.trim() || "Pengguna";
  const email = profile?.email || user?.email || "";
  const avatarUrl = getSafeImageUrl(profile?.avatar_url);

  const roleLabel = isAdmin
    ? "Admin Kelas"
    : isLevantraStudent
      ? "Siswa LEVANTRA"
      : "Akun Umum";

  const roleBadgeClass = isAdmin
    ? "border-golden-orange-300 bg-golden-orange-100 text-golden-orange-900"
    : isLevantraStudent
      ? "border-old-gold-300 bg-old-gold-100 text-old-gold-900"
      : "border-dark-khaki-300 bg-dark-khaki-100 text-dark-khaki-900";

  // Tutup menu ketika pengguna berpindah rute (termasuk navigasi browser).
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsUserMenuOpen(false);
    setSignOutError(null);
  }, [pathname]);

  // Tutup drawer mobile bila viewport berpindah ke ukuran desktop.
  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 768px)");
    const handleChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setIsMobileMenuOpen(false);
      }
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  const handleOpenLogin = () => {
    setIsMobileMenuOpen(false);
    setIsUserMenuOpen(false);
    setSignOutError(null);
    openAuthModal({ reason: AUTH_MODAL_REASON });
  };

  const handleSignOut = async () => {
    setIsSigningOut(true);
    setSignOutError(null);

    const result = await signOut();
    setIsSigningOut(false);

    if (result.error) {
      setSignOutError(result.error);
      return;
    }

    setIsUserMenuOpen(false);
    setIsMobileMenuOpen(false);
  };

  const handleRetryProfile = () => {
    void refreshProfile();
  };

  return (
    <header className="sticky top-0 z-40 border-b border-dark-khaki-200 bg-dark-khaki-50/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="inline-flex min-h-11 shrink-0 items-center gap-2.5 rounded-lg pr-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-golden-orange-800"
        >
          {logoLoadFailed ? (
            <span
              aria-hidden="true"
              className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-dark-khaki-400 bg-dark-khaki-200 font-display text-lg font-bold text-dark-khaki-950"
            >
              L
            </span>
          ) : (
            <img
              src={LOGO_SRC}
              alt="Logo Kelas LEVANTRA"
              width={40}
              height={40}
              className="size-10 shrink-0 rounded-lg object-contain"
              onError={() => setLogoLoadFailed(true)}
            />
          )}
          <span className="flex flex-col leading-tight">
            <span className="font-display text-base font-bold tracking-wide text-dark-khaki-950 sm:text-lg">
              LEVANTRA
            </span>
            <span className="text-[11px] font-medium text-dark-khaki-800 lg:hidden">
              XII.7
            </span>
            <span className="hidden text-[11px] font-medium text-dark-khaki-800 lg:block">
              XII.7 · SMA Negeri 2 Kuta Selatan
            </span>
          </span>
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-1 md:flex"
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={desktopNavLinkClass}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden shrink-0 items-center md:flex">
          {isLoading ? (
            <div
              role="status"
              aria-busy="true"
              className="inline-flex h-11 w-24 items-center justify-center rounded-lg border border-dark-khaki-200 bg-dark-khaki-100 px-3"
            >
              <span className="h-3 w-14 animate-pulse rounded bg-dark-khaki-300" />
              <span className="sr-only">Memeriksa status sesi...</span>
            </div>
          ) : isAuthenticated ? (
            <DropdownMenu
              open={isUserMenuOpen}
              onOpenChange={(open) => {
                setIsUserMenuOpen(open);
                if (open) {
                  setSignOutError(null);
                }
              }}
            >
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="outline"
                    className="min-h-11 gap-2 border-dark-khaki-300 bg-white px-2.5 py-1.5 text-sm font-medium text-dark-khaki-950 hover:bg-dark-khaki-100"
                  />
                }
              >
                <AccountAvatar
                  avatarUrl={avatarUrl}
                  displayName={displayName}
                />
                <span className="max-w-32 truncate lg:max-w-44">
                  {displayName}
                </span>
                <ChevronDown
                  className={cn(
                    "size-4 shrink-0 text-dark-khaki-800 transition-transform",
                    isUserMenuOpen && "rotate-180",
                  )}
                  aria-hidden="true"
                />
              </DropdownMenuTrigger>

              <DropdownMenuContent
                align="end"
                sideOffset={8}
                className="w-72 p-2 shadow-lg ring-dark-khaki-200"
              >
                <div className="px-2 py-1.5">
                  <p className="truncate text-sm font-semibold text-dark-khaki-950">
                    {displayName}
                  </p>
                  {email ? (
                    <p className="truncate text-xs text-dark-khaki-800">
                      {email}
                    </p>
                  ) : null}

                  {isProfileLoading ? (
                    <p
                      role="status"
                      className="mt-2 text-xs text-dark-khaki-800"
                    >
                      Memuat profil akun...
                    </p>
                  ) : profile ? (
                    <Badge
                      variant="outline"
                      className={cn(
                        "mt-2 h-auto px-2.5 py-0.5",
                        roleBadgeClass,
                      )}
                    >
                      {roleLabel}
                    </Badge>
                  ) : null}

                  {profileError ? (
                    <Alert
                      variant="destructive"
                      className="mt-2 border-red-200 bg-red-50 px-2.5 py-2 text-xs text-red-900 *:data-[slot=alert-description]:text-red-900"
                    >
                      <AlertDescription className="text-xs">
                        {profileError}
                      </AlertDescription>
                    </Alert>
                  ) : null}
                </div>

                {profileError ? (
                  <DropdownMenuGroup>
                    <DropdownMenuItem
                      closeOnClick={false}
                      disabled={isProfileLoading}
                      onClick={handleRetryProfile}
                      className="min-h-10 cursor-pointer justify-center border border-red-300 bg-white text-xs font-semibold text-red-900 focus:bg-red-100 focus:text-red-900"
                    >
                      <RefreshCw className="size-3.5" aria-hidden="true" />
                      Coba Muat Ulang
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                ) : null}

                <DropdownMenuSeparator className="my-2 bg-dark-khaki-100" />

                {signOutError ? (
                  <Alert
                    variant="destructive"
                    className="mb-2 border-red-200 bg-red-50 px-2.5 py-2 text-xs text-red-900 *:data-[slot=alert-description]:text-red-900"
                  >
                    <AlertDescription className="text-xs">
                      {signOutError}
                    </AlertDescription>
                  </Alert>
                ) : null}

                <DropdownMenuGroup>
                  <DropdownMenuItem
                    closeOnClick={false}
                    disabled={isSigningOut}
                    aria-busy={isSigningOut}
                    onClick={() => void handleSignOut()}
                    className="min-h-11 cursor-pointer justify-center border border-dark-khaki-300 bg-dark-khaki-50 px-3 py-2 text-sm font-semibold text-dark-khaki-950 focus:bg-dark-khaki-100 focus:text-dark-khaki-950"
                  >
                    <LogOut className="size-4" aria-hidden="true" />
                    {isSigningOut ? "Keluar..." : "Keluar"}
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button
              type="button"
              onClick={handleOpenLogin}
              className="min-h-11 cursor-pointer gap-2 px-4 py-2 text-sm font-semibold hover:bg-golden-orange-900"
            >
              <LogIn className="size-4" aria-hidden="true" />
              Masuk
            </Button>
          )}
        </div>

        <Sheet
          open={isMobileMenuOpen}
          onOpenChange={(open) => {
            setIsMobileMenuOpen(open);
            if (open) {
              setSignOutError(null);
            }
          }}
        >
          <SheetTrigger
            render={
              <Button
                variant="outline"
                size="icon"
                aria-label="Buka menu navigasi"
                className="size-11 shrink-0 cursor-pointer border-dark-khaki-300 bg-white text-dark-khaki-950 hover:bg-dark-khaki-100 md:hidden"
              />
            }
          >
            <Menu className="size-5" aria-hidden="true" />
          </SheetTrigger>

          <SheetContent
            side="right"
            showCloseButton={false}
            className="gap-0 border-dark-khaki-200 bg-dark-khaki-50 p-0 data-[side=right]:w-[85vw] data-[side=right]:max-w-sm"
          >
            <SheetHeader className="flex-row items-center justify-between border-b border-dark-khaki-200 px-4 py-3">
              <div className="min-w-0">
                <SheetTitle className="font-display text-base font-bold tracking-wide text-dark-khaki-950">
                  LEVANTRA
                </SheetTitle>
                <SheetDescription className="text-xs text-dark-khaki-800">
                  Menu navigasi
                </SheetDescription>
              </div>
              <SheetClose
                render={
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label="Tutup menu navigasi"
                    className="size-11 shrink-0 cursor-pointer border-dark-khaki-300 bg-white text-dark-khaki-950 hover:bg-dark-khaki-100"
                  />
                }
              >
                <X className="size-5" aria-hidden="true" />
              </SheetClose>
            </SheetHeader>

            <div className="flex-1 overflow-y-auto px-4 py-4">
              <nav aria-label="Navigasi seluler">
                <ul className="space-y-1">
                  {NAV_ITEMS.map((item) => (
                    <li key={item.to}>
                      <NavLink
                        to={item.to}
                        end={item.end}
                        className={mobileNavLinkClass}
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        {item.label}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </nav>

              <Separator className="my-4 bg-dark-khaki-200" />

              {isLoading ? (
                <div
                  role="status"
                  aria-busy="true"
                  className="flex min-h-11 items-center rounded-lg border border-dark-khaki-200 bg-dark-khaki-100 px-3 text-sm text-dark-khaki-800"
                >
                  Memeriksa status sesi...
                </div>
              ) : isAuthenticated ? (
                <div className="space-y-3 rounded-xl border border-dark-khaki-200 bg-white p-3">
                  <div className="flex items-center gap-3">
                    <AccountAvatar
                      avatarUrl={avatarUrl}
                      displayName={displayName}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-dark-khaki-950">
                        {displayName}
                      </p>
                      {email ? (
                        <p className="truncate text-xs text-dark-khaki-800">
                          {email}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  {isProfileLoading ? (
                    <p role="status" className="text-xs text-dark-khaki-800">
                      Memuat profil akun...
                    </p>
                  ) : profile ? (
                    <Badge
                      variant="outline"
                      className={cn("h-auto px-2.5 py-0.5", roleBadgeClass)}
                    >
                      {roleLabel}
                    </Badge>
                  ) : null}

                  {profileError ? (
                    <div className="space-y-2">
                      <Alert
                        variant="destructive"
                        className="border-red-200 bg-red-50 px-2.5 py-2 text-xs text-red-900 *:data-[slot=alert-description]:text-red-900"
                      >
                        <AlertDescription className="text-xs">
                          {profileError}
                        </AlertDescription>
                      </Alert>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleRetryProfile}
                        disabled={isProfileLoading}
                        className="min-h-11 cursor-pointer gap-1.5 border-red-300 bg-white px-3 text-xs font-semibold text-red-900 hover:bg-red-100 hover:text-red-900"
                      >
                        <RefreshCw className="size-3.5" aria-hidden="true" />
                        Coba Muat Ulang
                      </Button>
                    </div>
                  ) : null}

                  {signOutError ? (
                    <Alert
                      variant="destructive"
                      className="border-red-200 bg-red-50 px-2.5 py-2 text-xs text-red-900 *:data-[slot=alert-description]:text-red-900"
                    >
                      <AlertDescription className="text-xs">
                        {signOutError}
                      </AlertDescription>
                    </Alert>
                  ) : null}

                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => void handleSignOut()}
                    disabled={isSigningOut}
                    aria-busy={isSigningOut}
                    className="min-h-11 w-full cursor-pointer gap-2 border-dark-khaki-300 bg-dark-khaki-50 px-4 py-2 text-sm font-semibold text-dark-khaki-950 hover:bg-dark-khaki-100"
                  >
                    <LogOut className="size-4" aria-hidden="true" />
                    {isSigningOut ? "Keluar..." : "Keluar"}
                  </Button>
                </div>
              ) : (
                <Button
                  type="button"
                  onClick={handleOpenLogin}
                  className="min-h-11 w-full cursor-pointer gap-2 px-4 py-2 text-sm font-semibold hover:bg-golden-orange-900"
                >
                  <LogIn className="size-4" aria-hidden="true" />
                  Masuk
                </Button>
              )}
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
