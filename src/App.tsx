import React, { useState, useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./firebase";
import LoginScreen from "./components/LoginScreen";
import Dashboard from "./components/Dashboard";

export default function App() {
  const [user, setUser] = useState<{
    uid: string;
    displayName: string;
    photoURL: string | null;
    isGoogle: boolean;
    isAdmin?: boolean;
  } | null>(null);
  const [initializing, setInitializing] = useState(true);

  // 컴포넌트 마운트 시 Firebase Auth 상태 확인 및 자동 로그인 처리
  useEffect(() => {
    // 1. localStorage에 저장된 커스텀 세션이 있는지 먼저 확인하고 복원
    const savedSession = localStorage.getItem("custom_user_session");
    if (savedSession) {
      try {
        const parsed = JSON.parse(savedSession);
        setUser(parsed);
        setInitializing(false);
      } catch (e) {
        localStorage.removeItem("custom_user_session");
      }
    }

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      // 2. 만약 localStorage 세션이 있다면 Firebase Auth에서 상태를 강제 초기화하지 않음
      const hasSavedSession = localStorage.getItem("custom_user_session") !== null;
      if (hasSavedSession) {
        setInitializing(false);
        return;
      }

      if (firebaseUser) {
        if (firebaseUser.isAnonymous) {
          // 커스텀 세션이 동반되지 않은 일반 익명 로그인은 로그아웃 처리
          auth.signOut();
          setUser(null);
        } else {
          const isGoogleAdmin = firebaseUser.email === "202620210@sanghyun.hs.kr";
          setUser({
            uid: firebaseUser.uid,
            displayName: firebaseUser.displayName || "2학년 2반 학생",
            photoURL: firebaseUser.photoURL,
            isGoogle: true,
            isAdmin: isGoogleAdmin,
          });
        }
      } else {
        setUser(null);
      }
      setInitializing(false);
    });

    return () => unsubscribe();
  }, []);

  if (initializing) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-tr from-amber-100 via-emerald-50 to-sky-100">
        <div className="flex flex-col items-center">
          {/* Pulsing loading ring */}
          <div className="relative flex items-center justify-center w-20 h-20 mb-4">
            <div className="absolute inset-0 border-4 border-emerald-400/25 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
            <span className="text-3xl">🏫</span>
          </div>
          <p className="text-sm font-extrabold text-slate-700 animate-pulse tracking-wide font-display">
            2학년 2반 대시보드 불러오는 중...
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      {user ? (
        <Dashboard
          currentUser={user}
          onLogout={async () => {
            localStorage.removeItem("custom_user_session");
            localStorage.removeItem("custom_admin_state");
            await auth.signOut();
            setUser(null);
          }}
        />
      ) : (
        <LoginScreen
          onLoginSuccess={(loggedInUser) => {
            localStorage.setItem("custom_user_session", JSON.stringify(loggedInUser));
            setUser(loggedInUser);
          }}
        />
      )}
    </>
  );
}
