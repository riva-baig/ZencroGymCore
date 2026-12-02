"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  AlertCircle,
  HelpCircle,
  X,
  UserCog,
  UserCheck,
  Building,
  User,
  Phone,
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useMounted } from "@/lib/use-mounted";
import {
  setStoredAuthToken,
  setActiveSession,
  DEMO_ACCOUNTS,
  isDemoModeEnabled,
  setDemoModeEnabled,
  normalizeRole,
  api,
  type UserRole,
  type UserSession,
} from "@/lib/api-client";
import { logAuditAction } from "@/lib/mock-data";

export default function LoginPage() {
  const router = useRouter();
  const mounted = useMounted();

  // Mode states
  const [isRegisterMode, setIsRegisterMode] = useState(false);

  // Login states
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState<UserRole>("Owner");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Registration states
  const [regFullName, setRegFullName] = useState("");
  const [regGymName, setRegGymName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirmPassword, setRegConfirmPassword] = useState("");
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showRegConfirmPassword, setShowRegConfirmPassword] = useState(false);

  // Shared status states
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [isForgotOpen, setIsForgotOpen] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("mode") === "register") {
        setIsRegisterMode(true);
      }
      const demoActive = isDemoModeEnabled();
      setIsDemoMode(demoActive);
      if (demoActive) {
        setEmail("owner@gymcore.com");
        setPassword("owner123");
        setSelectedRole("Owner");
      }
    }
  }, []);

  const handleToggleDemoMode = () => {
    setIsDemoMode((prev) => {
      const next = !prev;
      setDemoModeEnabled(next);
      if (next) {
        setIsRegisterMode(false);
        setSelectedRole("Owner");
        setEmail("owner@gymcore.com");
        setPassword("owner123");
      } else {
        setEmail("");
        setPassword("");
      }
      return next;
    });
    setErrorMsg("");
  };

  const handleSelectDemoRole = (role: UserRole) => {
    setSelectedRole(role);
    setErrorMsg("");
    if (role === "Owner") {
      setEmail("owner@gymcore.com");
      setPassword("owner123");
    } else if (role === "Manager") {
      setEmail("manager@gymcore.com");
      setPassword("manager123");
    } else if (role === "Front Desk") {
      setEmail("frontdesk@gymcore.com");
      setPassword("frontdesk123");
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPassword = password.trim();

    if (!trimmedEmail || !trimmedPassword) {
      setErrorMsg("Please enter both email address and password.");
      return;
    }

    setIsLoading(true);

    try {
      // 1. In Demo Mode, fast-track demo account login to avoid 15s timeout if FastAPI backend is not running locally
      if (isDemoMode) {
        const matchedDemo = DEMO_ACCOUNTS[trimmedEmail];
        if (matchedDemo && matchedDemo.password === trimmedPassword) {
          const sessionUser: UserSession = {
            id: matchedDemo.id,
            name: matchedDemo.name,
            email: matchedDemo.email,
            role: matchedDemo.role,
            title: matchedDemo.title,
          };

          setActiveSession(sessionUser);
          setStoredAuthToken(`gymcore_${sessionUser.role.toLowerCase().replace(/\s+/g, "_")}_jwt_active`, "gymcore_refresh_token_active");

          logAuditAction({
            action: "SETTINGS_UPDATE",
            actionLabel: `${sessionUser.role} Signed In (Demo)`,
            entityType: "System",
            entityId: sessionUser.id,
            entityName: sessionUser.name,
            performedBy: sessionUser.name,
            description: `${sessionUser.name} (${sessionUser.role}) signed into GYMCORE in Demo mode.`,
            severity: "info",
          });

          router.push("/dashboard");
          return;
        }
      }

      // 2. Real Backend Authentication (FastAPI /api/v1/auth/login)
      const res = await api.auth.login({
        email: trimmedEmail,
        password: trimmedPassword,
      });

      if (res.success && res.data) {
        const { access_token, user } = res.data;
        setStoredAuthToken(access_token);
        const role = normalizeRole(user.role);
        const sessionUser: UserSession = {
          id: String(user.id),
          name: user.name || trimmedEmail.split("@")[0].toUpperCase(),
          email: user.email,
          role,
          title: `${role} User`,
          tenantId: String(user.tenant_id),
        };

        setActiveSession(sessionUser);

        logAuditAction({
          action: "SETTINGS_UPDATE",
          actionLabel: `${sessionUser.role} Signed In`,
          entityType: "System",
          entityId: sessionUser.id,
          entityName: sessionUser.name,
          performedBy: sessionUser.name,
          description: `${sessionUser.name} (${sessionUser.role}) signed into GYMCORE operations console.`,
          severity: "info",
        });

        router.push("/dashboard");
        return;
      }

      // 3. Fallback demo verification if enabled in localStorage
      if (isDemoMode || isDemoModeEnabled()) {
        const matchedDemo = DEMO_ACCOUNTS[trimmedEmail];
        if (matchedDemo && matchedDemo.password === trimmedPassword) {
          const sessionUser: UserSession = {
            id: matchedDemo.id,
            name: matchedDemo.name,
            email: matchedDemo.email,
            role: matchedDemo.role,
            title: matchedDemo.title,
          };

          setActiveSession(sessionUser);
          setStoredAuthToken(`gymcore_${sessionUser.role.toLowerCase().replace(/\s+/g, "_")}_jwt_active`, "gymcore_refresh_token_active");

          logAuditAction({
            action: "SETTINGS_UPDATE",
            actionLabel: `${sessionUser.role} Signed In (Demo)`,
            entityType: "System",
            entityId: sessionUser.id,
            entityName: sessionUser.name,
            performedBy: sessionUser.name,
            description: `${sessionUser.name} (${sessionUser.role}) signed into GYMCORE in Demo mode.`,
            severity: "info",
          });

          router.push("/dashboard");
          return;
        }
      }

      setErrorMsg(res.error || "Authentication failed. Invalid email or password.");
    } catch (err: unknown) {
      setErrorMsg((err as Error)?.message || "Network error while connecting to server.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    const trimmedName = regFullName.trim();
    const trimmedGymName = regGymName.trim();
    const trimmedEmail = regEmail.trim().toLowerCase();
    const trimmedPhone = regPhone.trim();
    const passwordVal = regPassword;
    const confirmPasswordVal = regConfirmPassword;

    if (!trimmedName || !trimmedGymName || !trimmedEmail || !passwordVal || !confirmPasswordVal) {
      setErrorMsg("Please fill in all required fields.");
      return;
    }

    if (trimmedName.length < 2) {
      setErrorMsg("Owner name must be at least 2 characters.");
      return;
    }

    if (trimmedGymName.length < 2) {
      setErrorMsg("Gym name must be at least 2 characters.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }

    if (passwordVal.length < 8) {
      setErrorMsg("Password must be at least 8 characters long.");
      return;
    }

    if (new TextEncoder().encode(passwordVal).length > 72) {
      setErrorMsg("Password exceeds maximum bcrypt limit of 72 bytes.");
      return;
    }

    if (passwordVal !== confirmPasswordVal) {
      setErrorMsg("Passwords do not match. Please re-enter.");
      return;
    }

    setIsLoading(true);

    try {
      const res = await api.auth.register({
        gym_name: trimmedGymName,
        name: trimmedName,
        email: trimmedEmail,
        password: passwordVal,
        phone: trimmedPhone || undefined,
      });

      if (res.success && res.data) {
        const { access_token, user } = res.data;
        setStoredAuthToken(access_token);
        const sessionUser: UserSession = {
          id: String(user.id),
          name: user.name || trimmedName,
          email: user.email,
          role: "Owner",
          title: "Owner User",
          tenantId: String(user.tenant_id),
        };

        setActiveSession(sessionUser);

        logAuditAction({
          action: "SETTINGS_UPDATE",
          actionLabel: "New Gym Registered",
          entityType: "System",
          entityId: sessionUser.id,
          entityName: sessionUser.name,
          performedBy: sessionUser.name,
          description: `${sessionUser.name} registered new gym "${trimmedGymName}" and signed into GYMCORE.`,
          severity: "info",
        });

        router.push("/dashboard");
        return;
      }

      setErrorMsg(res.error || "Registration failed. Please check your details and try again.");
    } catch (err: unknown) {
      setErrorMsg((err as Error)?.message || "Network error while connecting to server.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1A1815] flex flex-col selection:bg-[#EAE5DC] selection:text-[#1A1815]">
      
      {/* TOP BAR: Zencro Digital | GYMCORE & Return to Homepage */}
      <header className="w-full border-b border-[#E8E2D9] bg-white/70 backdrop-blur-md px-6 sm:px-10 py-4 flex items-center justify-between z-20">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative h-8 w-8 rounded-full overflow-hidden border border-[#E8E2D9] shadow-xs">
            <Image
              src="/images/zencro-logo.jpg"
              alt="Zencro Digital"
              width={32}
              height={32}
              className="object-cover h-full w-full"
            />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#8E735B]">
              Zencro Digital
            </span>
            <span className="text-sm font-semibold tracking-widest uppercase text-[#1A1815]">
              Gymcore
            </span>
          </div>
        </Link>

        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-[#7D756C] hover:text-[#1A1815] transition-colors px-3 py-1.5 rounded-full border border-[#E8E2D9] hover:border-[#1A1815] bg-[#FAF8F5]"
        >
          <ArrowLeft size={13} className="stroke-[1.5]" />
          <span>Homepage</span>
        </Link>
      </header>

      {/* SPLIT-SCREEN MAIN AREA */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-[calc(100vh-65px)]">
        
        {/* LEFT COLUMN: CINEMATIC VISUAL & EDITORIAL BRANDING */}
        <div className="hidden lg:flex lg:col-span-5 relative flex-col justify-between p-14 overflow-hidden border-r border-[#E8E2D9] bg-[#FAF8F5]">
          {/* Background image with soft warm ambient vignette */}
          <div className="absolute inset-0 z-0">
            <Image
              src="/images/hero-gym.jpg"
              alt="Gym Atmosphere"
              fill
              priority
              className="object-cover object-center scale-100"
            />
            {/* Soft, warm photographic overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/30" />
          </div>

          {/* Top tag */}
          <div className="relative z-10">
            <span className="text-[11px] uppercase tracking-[0.25em] font-medium text-[#F4EFE6]/80">
              Operator Portal
            </span>
          </div>

          {/* Center editorial copy */}
          <div className="relative z-10 space-y-4 max-w-sm">
            <h1 className="text-4xl lg:text-5xl font-normal font-serif text-[#F4EFE6] leading-tight">
              Welcome to <br />
              <span className="italic font-normal">Gymcore.</span>
            </h1>

            <p className="text-sm text-[#F4EFE6]/85 font-light leading-relaxed">
              Your gym operations, organised. Your business, under control.
            </p>

            <div className="pt-6 space-y-3 text-xs text-[#F4EFE6]/75 font-light">
              <div className="flex items-center gap-2.5">
                <ShieldCheck size={14} className="text-[#F4EFE6]" />
                <span>Isolated Multi-Tenant Security</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 size={14} className="text-[#F4EFE6]" />
                <span>Fast Front-Desk Check-In Processing</span>
              </div>
            </div>
          </div>

          {/* Bottom copyright */}
          <div className="relative z-10 text-[11px] text-[#F4EFE6]/50 tracking-wide font-light">
            © 2026 Zencro Digital. All Rights Reserved.
          </div>
        </div>

        {/* RIGHT COLUMN: REFINED WARM IVORY LOGIN CARD */}
        <div className="lg:col-span-7 flex items-center justify-center p-6 sm:p-10 lg:p-16 bg-[#FAF8F5]">
          <div className="w-full max-w-md space-y-6">
            
            <div className="rounded-2xl border border-[#E8E2D9] bg-white p-7 sm:p-9 shadow-[0_10px_35px_-10px_rgba(26,24,21,0.04)] space-y-6">
              
              {/* Header */}
              <div className="flex items-start justify-between gap-4 border-b border-[#F4EFE6] pb-5">
                <div>
                  <h2 className="text-2xl font-normal font-serif text-[#1A1815]">
                    {isRegisterMode && !isDemoMode ? "Register Facility" : "Sign In"}
                  </h2>
                  <p className="mt-1 text-xs text-[#7D756C] font-light">
                    {isDemoMode
                      ? "Interactive demo mode enabled for instant evaluation."
                      : isRegisterMode
                      ? "Create your gym workspace with instant owner access."
                      : "Enter your registered credentials to access your console."}
                  </p>
                </div>

                {/* Subtle Demo Toggle */}
                <button
                  type="button"
                  onClick={handleToggleDemoMode}
                  className={`shrink-0 text-[10px] uppercase tracking-[0.14em] font-medium px-3 py-1.5 rounded-full border transition-all ${
                    isDemoMode
                      ? "border-[#8E735B] bg-[#F4EFE6] text-[#8E735B]"
                      : "border-[#E8E2D9] bg-[#FAF8F5] text-[#7D756C] hover:text-[#1A1815]"
                  }`}
                >
                  {isDemoMode ? "Demo Mode ON" : "Demo Mode OFF"}
                </button>
              </div>

              {/* Demo Role Presets */}
              {isDemoMode && (
                <div className="space-y-2">
                  <label className="text-[11px] uppercase tracking-wider font-medium text-[#8E735B] block">
                    Select Demo Role
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(["Owner", "Manager", "Front Desk"] as UserRole[]).map((role) => {
                      const isSelected = selectedRole === role;
                      return (
                        <button
                          key={role}
                          type="button"
                          onClick={() => handleSelectDemoRole(role)}
                          className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-xs transition-all cursor-pointer ${
                            isSelected
                              ? "border-[#1A1815] bg-[#FAF8F5] text-[#1A1815] font-medium"
                              : "border-[#E8E2D9] bg-white text-[#7D756C] hover:text-[#1A1815]"
                          }`}
                        >
                          {role === "Owner" && <Building size={15} className="mb-1 text-[#8E735B]" />}
                          {role === "Manager" && <UserCog size={15} className="mb-1 text-[#8E735B]" />}
                          {role === "Front Desk" && <UserCheck size={15} className="mb-1 text-[#8E735B]" />}
                          <span>{role}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Error Banner */}
              {errorMsg && (
                <div className="flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50/60 p-3 text-xs text-red-700">
                  <AlertCircle size={15} className="shrink-0 text-red-600" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* REGISTRATION FORM */}
              {isRegisterMode && !isDemoMode ? (
                <form noValidate onSubmit={handleRegister} className="space-y-4">
                  <div className="space-y-1.5">
                    <label htmlFor="reg-name" className="text-xs font-medium text-[#1A1815]">
                      Owner Full Name <span className="text-[#8E735B]">*</span>
                    </label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A39B91]" size={15} />
                      <Input
                        id="reg-name"
                        type="text"
                        value={regFullName}
                        onChange={(e) => {
                          setRegFullName(e.target.value);
                          if (errorMsg) setErrorMsg("");
                        }}
                        placeholder="e.g. Vikram Malhotra"
                        className="pl-10 rounded-xl border-[#E8E2D9] bg-[#FAF8F5] text-[#1A1815] placeholder:text-[#A39B91] focus:border-[#1A1815] h-10 text-xs"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="reg-gym" className="text-xs font-medium text-[#1A1815]">
                      Facility Name <span className="text-[#8E735B]">*</span>
                    </label>
                    <div className="relative">
                      <Building className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A39B91]" size={15} />
                      <Input
                        id="reg-gym"
                        type="text"
                        value={regGymName}
                        onChange={(e) => {
                          setRegGymName(e.target.value);
                          if (errorMsg) setErrorMsg("");
                        }}
                        placeholder="e.g. Iron Forge Athletics"
                        className="pl-10 rounded-xl border-[#E8E2D9] bg-[#FAF8F5] text-[#1A1815] placeholder:text-[#A39B91] focus:border-[#1A1815] h-10 text-xs"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="reg-email" className="text-xs font-medium text-[#1A1815]">
                      Email Address <span className="text-[#8E735B]">*</span>
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A39B91]" size={15} />
                      <Input
                        id="reg-email"
                        type="email"
                        value={regEmail}
                        onChange={(e) => {
                          setRegEmail(e.target.value);
                          if (errorMsg) setErrorMsg("");
                        }}
                        placeholder="name@facility.com"
                        className="pl-10 rounded-xl border-[#E8E2D9] bg-[#FAF8F5] text-[#1A1815] placeholder:text-[#A39B91] focus:border-[#1A1815] h-10 text-xs"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="reg-phone" className="text-xs font-medium text-[#1A1815]">
                      Contact Phone <span className="text-xs text-[#A39B91] font-light">(Optional)</span>
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A39B91]" size={15} />
                      <Input
                        id="reg-phone"
                        type="tel"
                        value={regPhone}
                        onChange={(e) => {
                          setRegPhone(e.target.value);
                          if (errorMsg) setErrorMsg("");
                        }}
                        placeholder="+91 98765 43210"
                        className="pl-10 rounded-xl border-[#E8E2D9] bg-[#FAF8F5] text-[#1A1815] placeholder:text-[#A39B91] focus:border-[#1A1815] h-10 text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label htmlFor="reg-password" className="text-xs font-medium text-[#1A1815]">
                        Password <span className="text-[#8E735B]">*</span>
                      </label>
                      <div className="relative">
                        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A39B91]" size={15} />
                        <Input
                          id="reg-password"
                          type={showRegPassword ? "text" : "password"}
                          value={regPassword}
                          onChange={(e) => {
                            setRegPassword(e.target.value);
                            if (errorMsg) setErrorMsg("");
                          }}
                          placeholder="Min. 8 chars"
                          className="pl-10 pr-9 rounded-xl border-[#E8E2D9] bg-[#FAF8F5] text-[#1A1815] placeholder:text-[#A39B91] focus:border-[#1A1815] h-10 text-xs"
                          required
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setShowRegPassword((prev) => !prev);
                          }}
                          className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 flex items-center justify-center text-[#A39B91] hover:text-[#1A1815] cursor-pointer z-10 rounded-lg hover:bg-black/5 transition-colors touch-manipulation"
                          aria-label={showRegPassword ? "Hide password" : "Show password"}
                        >
                          {showRegPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="reg-confirm" className="text-xs font-medium text-[#1A1815]">
                        Confirm <span className="text-[#8E735B]">*</span>
                      </label>
                      <div className="relative">
                        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A39B91] pointer-events-none" size={15} />
                        <Input
                          id="reg-confirm"
                          type={showRegConfirmPassword ? "text" : "password"}
                          value={regConfirmPassword}
                          onChange={(e) => {
                            setRegConfirmPassword(e.target.value);
                            if (errorMsg) setErrorMsg("");
                          }}
                          placeholder="Confirm"
                          className="pl-10 pr-11 rounded-xl border-[#E8E2D9] bg-[#FAF8F5] text-[#1A1815] placeholder:text-[#A39B91] focus:border-[#1A1815] h-10 text-xs"
                          required
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setShowRegConfirmPassword((prev) => !prev);
                          }}
                          className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 flex items-center justify-center text-[#A39B91] hover:text-[#1A1815] cursor-pointer z-10 rounded-lg hover:bg-black/5 transition-colors touch-manipulation"
                          aria-label={showRegConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                        >
                          {showRegConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full mt-2 rounded-full bg-[#1A1815] text-[#FAF8F5] hover:bg-[#8E735B] text-xs uppercase tracking-[0.14em] font-medium h-11 transition-all cursor-pointer"
                  >
                    {isLoading ? "Creating Account..." : "Create Gym Account"}
                  </Button>

                  <div className="pt-3 text-center border-t border-[#F4EFE6]">
                    <p className="text-xs text-[#7D756C] font-light">
                      Already registered?{" "}
                      <button
                        type="button"
                        onClick={() => {
                          setIsRegisterMode(false);
                          setErrorMsg("");
                        }}
                        className="font-medium text-[#1A1815] hover:underline cursor-pointer underline-offset-2 ml-1"
                      >
                        Sign In
                      </button>
                    </p>
                  </div>
                </form>
              ) : (
                /* LOGIN FORM */
                <form noValidate onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-1.5">
                    <label htmlFor="login-email" className="text-xs font-medium text-[#1A1815]">
                      Email address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A39B91] pointer-events-none" size={15} />
                      <Input
                        id="login-email"
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (errorMsg) setErrorMsg("");
                        }}
                        placeholder="name@gymcore.com"
                        className="pl-10 rounded-xl border-[#E8E2D9] bg-[#FAF8F5] text-[#1A1815] placeholder:text-[#A39B91] focus:border-[#1A1815] h-10 text-xs"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label htmlFor="login-password" className="text-xs font-medium text-[#1A1815]">
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => setIsForgotOpen(true)}
                        className="text-[11px] text-[#8E735B] hover:text-[#1A1815] cursor-pointer bg-transparent border-none p-0"
                      >
                        Forgot password?
                      </button>
                    </div>

                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A39B91] pointer-events-none" size={15} />
                      <Input
                        id="login-password"
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          if (errorMsg) setErrorMsg("");
                        }}
                        placeholder="Enter password"
                        className="pl-10 pr-11 rounded-xl border-[#E8E2D9] bg-[#FAF8F5] text-[#1A1815] placeholder:text-[#A39B91] focus:border-[#1A1815] h-10 text-xs"
                        required
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setShowPassword((prev) => !prev);
                        }}
                        className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 flex items-center justify-center text-[#A39B91] hover:text-[#1A1815] cursor-pointer z-10 rounded-lg hover:bg-black/5 transition-colors touch-manipulation"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full mt-2 rounded-full bg-[#1A1815] text-[#FAF8F5] hover:bg-[#8E735B] text-xs uppercase tracking-[0.14em] font-medium h-11 transition-all cursor-pointer"
                  >
                    {isLoading ? "Signing in..." : "Sign In to Gymcore"}
                  </Button>

                  {!isDemoMode && (
                    <div className="pt-3 text-center border-t border-[#F4EFE6]">
                      <p className="text-xs text-[#7D756C] font-light">
                        Don&apos;t have an account?{" "}
                        <button
                          type="button"
                          onClick={() => {
                            setIsRegisterMode(true);
                            setErrorMsg("");
                          }}
                          className="font-medium text-[#1A1815] hover:underline cursor-pointer underline-offset-2 ml-1"
                        >
                          Register
                        </button>
                      </p>
                    </div>
                  )}
                </form>
              )}

            </div>

            <p className="text-center text-[#A39B91] text-xs font-light">
              Zencro Digital • Gymcore &copy; 2026 • Stronger Business. Healthier Community.
            </p>

          </div>
        </div>

      </div>

      {/* Forgot Password Modal */}
      {isForgotOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-xs"
            onClick={() => setIsForgotOpen(false)}
          />

          <div className="relative w-full max-w-sm rounded-2xl border border-[#E8E2D9] bg-white p-6 shadow-xl text-[#1A1815]">
            <div className="flex items-center justify-between border-b border-[#F4EFE6] pb-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#1A1815]">
                <HelpCircle size={16} className="text-[#8E735B]" />
                <span>Password Recovery</span>
              </div>
              <button
                type="button"
                onClick={() => setIsForgotOpen(false)}
                className="text-[#A39B91] hover:text-[#1A1815]"
                aria-label="Close modal"
              >
                <X size={16} />
              </button>
            </div>

            <div className="py-4 space-y-3 text-xs text-[#7D756C] leading-relaxed font-light">
              <p>
                In demo evaluation mode, sign in using preset credentials:
              </p>
              <div className="space-y-1 font-mono text-[11px] rounded-xl bg-[#FAF8F5] p-3 border border-[#E8E2D9]">
                <p>• Owner: <span className="text-[#1A1815]">owner@gymcore.com</span> / owner123</p>
                <p>• Manager: <span className="text-[#1A1815]">manager@gymcore.com</span> / manager123</p>
                <p>• Front Desk: <span className="text-[#1A1815]">frontdesk@gymcore.com</span> / frontdesk123</p>
              </div>
              <p className="text-[11px] text-[#A39B91]">
                In production, password reset instructions are delivered securely to your verified email address.
              </p>
            </div>

            <Button
              type="button"
              onClick={() => setIsForgotOpen(false)}
              className="w-full rounded-full bg-[#1A1815] text-[#FAF8F5] hover:bg-[#8E735B] text-xs uppercase tracking-wider font-medium"
            >
              Understood
            </Button>
          </div>
        </div>
      )}

    </div>
  );
}
