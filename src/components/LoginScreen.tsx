import React, { useState } from "react";
import { signInWithPopup } from "firebase/auth";
import { auth, googleProvider } from "../firebase";
import { motion } from "motion/react";
import { Sparkles, School, Chrome, ArrowRight } from "lucide-react";

interface LoginScreenProps {
  onLoginSuccess: (user: { uid: string; displayName: string; photoURL: string | null; isGoogle: boolean; isAdmin?: boolean }) => void;
}

export default function LoginScreen({ onLoginSuccess }: LoginScreenProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setErrorMsg("");
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const isGoogleAdmin = result.user.email === "202620210@sanghyun.hs.kr";
      
      onLoginSuccess({
        uid: result.user.uid,
        displayName: result.user.displayName || "2학년 2반 학생",
        photoURL: result.user.photoURL,
        isGoogle: true,
        isAdmin: isGoogleAdmin,
      });
    } catch (err: any) {
      console.error("Google Login Error:", err);
      if (err.code === "auth/popup-blocked" || err.code === "auth/iframe-userAgent-to-redirect-native") {
        setErrorMsg("⚠️ 브라우저 팝업이 차단되었습니다. 우측 상단의 '새 탭에서 열기' 버튼을 클릭한 뒤 구글 로그인을 진행해 주세요!");
      } else {
        setErrorMsg("구글 로그인 중 오류가 발생했습니다. 다시 시도해 주세요.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div id="login-container" className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 font-sans">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-md bg-white/95 backdrop-blur-md rounded-[32px] shadow-2xl shadow-indigo-950/20 overflow-hidden p-8 sm:p-10 border border-white/20"
      >
        {/* Header Icon & Branding */}
        <div className="text-center mb-8">
          <motion.div 
            initial={{ y: -10 }}
            animate={{ y: [0, -6, 0] }}
            transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
            className="inline-flex items-center justify-center w-16 h-16 rounded-3xl bg-indigo-600 text-white shadow-xl shadow-indigo-500/20 mb-5"
          >
            <School className="w-8 h-8" />
          </motion.div>
          <h1 className="text-2xl sm:text-3xl font-black font-display text-slate-800 tracking-tight leading-none mb-1">
            상현고등학교
          </h1>
          <h2 className="text-xl sm:text-2xl font-extrabold text-indigo-600 tracking-tight mt-1">
            2학년 2반 대시보드
          </h2>
          <p className="text-[11px] sm:text-xs text-slate-400 mt-2.5 font-bold tracking-wide">
            우리의 모든 순간을 담은 스마트 학급 공간 🌈
          </p>
        </div>

        {/* Info Banner for Admin & Logins */}
        <div className="bg-indigo-50/50 border border-indigo-100/70 rounded-2xl p-4 mb-8 text-left">
          <p className="text-[11px] font-black text-indigo-950 flex items-center gap-1.5 mb-1.5">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600 fill-indigo-600" />
            구글 로그인 안내
          </p>
          <p className="text-[11px] text-slate-600 font-bold leading-relaxed">
            - 2학년 2반 학생들은 학교 구글 계정으로 로그인해 주세요.<br />
            - 관리자 권한은 지정된 관리자 구글 계정(<span className="text-indigo-600 underline font-black">202620210@sanghyun.hs.kr</span>)으로 로그인 시 자동으로 활성화됩니다.
          </p>
        </div>

        {/* Error Notification */}
        {errorMsg && (
          <motion.div 
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-rose-50 border border-rose-200 text-rose-700 p-4 rounded-2xl text-[11px] font-bold mb-6 leading-relaxed"
          >
            {errorMsg}
          </motion.div>
        )}

        {/* Google Authentication Button as Primary */}
        <div className="space-y-4">
          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            type="button"
            onClick={handleGoogleLogin}
            id="google-login-btn"
            disabled={isLoading}
            className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white rounded-2xl text-xs sm:text-sm font-black shadow-lg shadow-indigo-500/25 active:scale-[0.98] transition-all flex items-center justify-center gap-3 cursor-pointer"
          >
            <Chrome className="w-5 h-5 text-white" />
            {isLoading ? "구글 로그인 진행 중..." : "구글 계정으로 로그인 시작하기"}
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        </div>

        {/* Footer info */}
        <div className="mt-8 pt-6 border-t border-slate-100/80 text-center">
          <p className="text-[10px] text-slate-400 font-bold tracking-wider">
            © 2026 SANGHYUN HIGH SCHOOL CLASS 2-2
          </p>
        </div>
      </motion.div>
    </div>
  );
}
