import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Gift, Lightbulb, Infinity, CheckCircle2, XCircle, Sparkles, Mail, Phone, MessageCircle } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usePlayerStore } from "../store/playerStore";
import { redeemCode } from "../lib/giftCodes";

export default function Settings() {
  const { hintBalance, unlimitedHints, redeemedCodes, addHint, markCodeRedeemed, activateUnlimitedHints } = usePlayerStore();
  const [code, setCode] = useState("");
  const [isRedeeming, setIsRedeeming] = useState(false);
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);

  const handleRedeem = async () => {
    if (!code.trim() || isRedeeming) return;
    setIsRedeeming(true);
    setResult(null);

    const res = await redeemCode(code);

    if (res.success) {
      markCodeRedeemed(code.toUpperCase().trim());
      if (res.master) {
        activateUnlimitedHints();
      } else if (res.hints > 0) {
        addHint(res.hints);
      }
    }

    setResult({ success: res.success, message: res.message });
    if (res.success) setCode("");
    setIsRedeeming(false);
  };

  return (
    <div className="min-h-screen bg-transparent flex flex-col p-6 relative overflow-hidden">

      <div className="flex items-center gap-4 mb-8 relative z-10">
        <Link href="/" className="p-2 text-white/80 hover:text-white transition-colors rounded-full hover:bg-white/10" data-testid="link-back-home">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-2xl font-bold text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]" data-testid="text-settings-title">Settings</h1>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md mx-auto space-y-6 relative z-10"
      >
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-100 dark:border-slate-800 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 text-emerald-500 flex items-center justify-center">
              <Lightbulb className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base">Hint Balance</h3>
              <p className="text-sm text-muted-foreground">
                {unlimitedHints ? (
                  <span className="flex items-center gap-1 text-amber-500 font-semibold">
                    <Infinity className="w-4 h-4" /> Unlimited
                  </span>
                ) : (
                  <span>{hintBalance} hints available</span>
                )}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-100 dark:border-slate-800 shadow-sm">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <Gift className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base">Redeem Code</h3>
              <p className="text-xs text-muted-foreground">Enter a gift code to receive hints</p>
            </div>
          </div>

          <div className="flex gap-3">
            <Input
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                setResult(null);
              }}
              onKeyDown={(e) => e.key === "Enter" && handleRedeem()}
              placeholder="Enter gift code..."
              className="flex-1 h-11 rounded-xl uppercase tracking-widest font-mono text-center"
              disabled={isRedeeming}
              data-testid="input-gift-code"
            />
            <Button
              onClick={handleRedeem}
              disabled={!code.trim() || isRedeeming}
              className="h-11 px-5 rounded-xl"
              data-testid="button-redeem-code"
            >
              {isRedeeming ? (
                <Sparkles className="w-4 h-4 animate-spin" />
              ) : (
                "Redeem"
              )}
            </Button>
          </div>

          {result && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className={`mt-4 flex items-start gap-2 p-3 rounded-xl text-sm ${
                result.success
                  ? "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400"
                  : "bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-400"
              }`}
              data-testid="text-redeem-result"
            >
              {result.success ? (
                <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
              ) : (
                <XCircle className="w-4 h-4 mt-0.5 shrink-0" />
              )}
              <span>{result.message}</span>
            </motion.div>
          )}
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-100 dark:border-slate-800 shadow-sm">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-sky-100 dark:bg-sky-900/30 text-sky-500 flex items-center justify-center">
              <MessageCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base">Contact Us</h3>
              <p className="text-xs text-muted-foreground">We'd love to hear from you</p>
            </div>
          </div>

          <div className="space-y-3">
            <a
              href="mailto:alchegridapp@gmail.com"
              className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors group"
              data-testid="link-contact-email"
            >
              <div className="w-9 h-9 rounded-lg bg-red-100 dark:bg-red-900/30 text-red-500 flex items-center justify-center shrink-0">
                <Mail className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Email</p>
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300 truncate group-hover:text-primary transition-colors">alchegridapp@gmail.com</p>
              </div>
            </a>

            <a
              href="tel:+971544665566"
              className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors group"
              data-testid="link-contact-phone"
            >
              <div className="w-9 h-9 rounded-lg bg-blue-100 dark:bg-blue-900/30 text-blue-500 flex items-center justify-center shrink-0">
                <Phone className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Phone</p>
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300 group-hover:text-primary transition-colors">+971 54 466 5566</p>
              </div>
            </a>

            <a
              href="https://wa.me/971544665566"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors group"
              data-testid="link-contact-whatsapp"
            >
              <div className="w-9 h-9 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 text-emerald-500 flex items-center justify-center shrink-0">
                <MessageCircle className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">WhatsApp</p>
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300 group-hover:text-primary transition-colors">+971 54 466 5566</p>
              </div>
            </a>
          </div>
        </div>

        <p className="text-xs text-center text-white/60 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
          {redeemedCodes.length > 0
            ? `${redeemedCodes.length} code${redeemedCodes.length > 1 ? "s" : ""} redeemed`
            : "No codes redeemed yet"
          }
        </p>
      </motion.div>
    </div>
  );
}
