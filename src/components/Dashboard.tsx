import React, { useState, useEffect } from "react";
import { auth, db } from "../firebase";
import { signOut } from "firebase/auth";
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { motion } from "motion/react";
import { LogOut, GraduationCap, Sparkles, Clock, Compass } from "lucide-react";

import TimetableSection from "./TimetableSection";
import ScheduleSection from "./ScheduleSection";
import MealSection from "./MealSection";
import MessageWallSection from "./MessageWallSection";
import NoticeBoardSection from "./NoticeBoardSection";

import { initialTimetable, initialSchedules, initialMeal } from "../data/classData";
import { Timetable, ScheduleItem, Meal } from "../types";

interface DashboardProps {
  currentUser: { uid: string; displayName: string; photoURL: string | null; isGoogle: boolean; isAdmin?: boolean };
  onLogout: () => void;
}

export default function Dashboard({ currentUser, onLogout }: DashboardProps) {
  const [timeStr, setTimeStr] = useState("");
  const [dateStr, setDateStr] = useState("");

  const [timetable, setTimetable] = useState<Timetable>(initialTimetable);
  const [schedules, setSchedules] = useState<ScheduleItem[]>(initialSchedules);
  const [meal, setMeal] = useState<Meal>(initialMeal);

  // 실시간 디지털 시계 업데이트
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      // 날짜 한글 포맷
      const weekdays = ["일", "월", "화", "수", "목", "금", "토"];
      const year = now.getFullYear();
      const month = now.getMonth() + 1;
      const date = now.getDate();
      const day = weekdays[now.getDay()];
      setDateStr(`${year}년 ${month}월 ${date}일 (${day}요일)`);

      // 시간 한글 포맷 (오전/오후)
      let hours = now.getHours();
      const minutes = now.getMinutes().toString().padStart(2, "0");
      const seconds = now.getSeconds().toString().padStart(2, "0");
      const ampm = hours >= 12 ? "오후" : "오전";
      hours = hours % 12;
      hours = hours ? hours : 12; // 0시일 경우 12시로 표시
      setTimeStr(`${ampm} ${hours}:${minutes}:${seconds}`);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Firestore 실시간 데이터베이스 연동
  useEffect(() => {
    // 1. 시간표
    const unsubTimetable = onSnapshot(doc(db, "config", "timetable"), (docSnap) => {
      if (docSnap.exists()) {
        setTimetable(docSnap.data().data);
      } else {
        setTimetable(initialTimetable);
      }
    });

    // 2. 학급 일정
    const unsubSchedules = onSnapshot(doc(db, "config", "schedules"), (docSnap) => {
      if (docSnap.exists()) {
        setSchedules(docSnap.data().data);
      } else {
        setSchedules(initialSchedules);
      }
    });

    // 3. 급식
    const unsubMeal = onSnapshot(doc(db, "config", "meal"), (docSnap) => {
      if (docSnap.exists()) {
        setMeal(docSnap.data().data);
      } else {
        setMeal(initialMeal);
      }
    });

    return () => {
      unsubTimetable();
      unsubSchedules();
      unsubMeal();
    };
  }, []);

  const handleUpdateTimetable = async (newTimetable: Timetable) => {
    try {
      await setDoc(doc(db, "config", "timetable"), { data: newTimetable });
    } catch (err) {
      console.error("Failed to update timetable:", err);
      alert("시간표 업데이트에 실패했습니다.");
    }
  };

  const handleUpdateSchedules = async (newSchedules: ScheduleItem[]) => {
    try {
      await setDoc(doc(db, "config", "schedules"), { data: newSchedules });
    } catch (err) {
      console.error("Failed to update schedules:", err);
      alert("일정 업데이트에 실패했습니다.");
    }
  };

  const handleUpdateMeal = async (newMeal: Meal) => {
    try {
      await setDoc(doc(db, "config", "meal"), { data: newMeal });
    } catch (err) {
      console.error("Failed to update meal:", err);
      alert("급식 업데이트에 실패했습니다.");
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error("Logout Error:", err);
    } finally {
      onLogout();
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] font-sans pb-12">
      {/* Top Header Section */}
      <header className="bg-white border-b border-slate-100 shadow-sm sticky top-0 z-50 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* Logo & Slogan */}
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-gradient-to-tr from-primary to-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-md shadow-indigo-400/20">
              <GraduationCap className="w-5.5 h-5.5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-black bg-indigo-50 text-primary px-2 py-0.5 rounded-full border border-indigo-100">
                  상현고등학교 🏫
                </span>
                <span className="text-[10px] font-black bg-amber-50 text-amber-600 px-2 py-0.5 rounded-full border border-amber-200/50 flex items-center gap-0.5">
                  <Sparkles className="w-3 h-3 fill-amber-500 text-amber-500" />
                  소통의 공간
                </span>
              </div>
              <h1 className="text-lg font-black font-display text-slate-800 tracking-tight mt-0.5">
                2학년 2반 <span className="text-primary">학급 대시보드</span>
              </h1>
            </div>
          </div>

          {/* Clock & Profile Info */}
          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-3">
            {/* Realtime Clock Widget */}
            <div className="hidden md:flex flex-col items-end px-3 py-1 bg-slate-50 border border-slate-200/50 rounded-xl">
              <span className="text-[9px] font-bold text-slate-400 flex items-center gap-1">
                <Clock className="w-2.5 h-2.5" />
                현재 시간
              </span>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-[11px] font-bold text-slate-500">{dateStr}</span>
                <span className="text-[11px] font-black text-primary font-mono w-[100px] text-right">{timeStr}</span>
              </div>
            </div>

            {/* User Profile Badge */}
            <div className={`flex items-center gap-2 p-1 pr-3.5 rounded-full border shadow-sm ${
              currentUser.isAdmin 
                ? "bg-rose-50 border-rose-250 text-rose-700" 
                : "bg-slate-50 border-slate-200/50"
            }`}>
              {currentUser.photoURL ? (
                <img
                  src={currentUser.photoURL}
                  alt={currentUser.displayName}
                  referrerPolicy="no-referrer"
                  className="w-7 h-7 rounded-full border border-indigo-300 shadow-sm"
                />
              ) : (
                <div className={`w-7 h-7 rounded-full font-black text-xs flex items-center justify-center border ${
                  currentUser.isAdmin 
                    ? "bg-rose-500 text-white border-rose-400" 
                    : "bg-indigo-50 text-primary border-indigo-200"
                }`}>
                  {currentUser.displayName.charAt(0)}
                </div>
              )}
              <div className="text-left">
                <p className="text-[9px] font-bold text-slate-400">환영해요! 👋</p>
                <p className="text-xs font-black text-slate-700 truncate max-w-[100px] sm:max-w-[150px]">
                  {currentUser.displayName}
                </p>
              </div>
            </div>

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              className="p-2 bg-rose-50 hover:bg-rose-100/80 text-rose-500 hover:text-rose-600 rounded-xl border border-rose-150 transition-all duration-200 flex items-center justify-center gap-1.5 font-bold text-xs cursor-pointer"
              title="로그아웃"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">로그아웃</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Bento Grid Dashboard Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        {/* Banner Grid Alert */}
        <div className="bg-gradient-to-r from-primary to-purple-600 rounded-[20px] p-6 text-white shadow-lg shadow-indigo-500/10 mb-6 flex flex-col md:flex-row items-center justify-between gap-4 relative overflow-hidden group">
          <div className="absolute inset-0 bg-radial-gradient(ellipse at center, transparent 0%, rgba(0,0,0,0.1) 100%) pointer-events-none"></div>
          <div className="flex items-center gap-4 relative z-10">
            <div className="w-11 h-11 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center text-xl animate-spin-slow">
              🚀
            </div>
            <div>
              <h3 className="font-extrabold text-base sm:text-lg font-display">우리 2학년 2반의 특별한 대시보드에 오신 것을 환영합니다!</h3>
              <p className="text-xs text-indigo-100 mt-1 font-medium leading-relaxed">
                급식 식단 체크, 수시 학급 일정, 그리고 친구들과의 톡톡 튀는 소통이 실시간으로 동기화됩니다. 멋진 학급 일상을 함께 채워가요!
              </p>
            </div>
          </div>
          <div className="hidden lg:block relative z-10 shrink-0">
            <span className="px-3.5 py-1.5 bg-white/20 backdrop-blur-md rounded-xl text-xs font-bold border border-white/20 flex items-center gap-1.5">
              <Compass className="w-4 h-4 animate-pulse" />
              목표: 인성과 실력을 겸비한 2반!
            </span>
          </div>
        </div>

        {/* 2-Column Responsive Bento Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column (8 cols in wide, houses Timetable & Messages) */}
          <div className="lg:col-span-8 space-y-6">
            {/* Widget 1: Timetable */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.4 }}
            >
              <TimetableSection timetable={timetable} onUpdate={handleUpdateTimetable} isAdmin={currentUser.isAdmin} />
            </motion.div>

            {/* Double Board Container: Notices and Message Wall */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              {/* Widget 2: Notice Board */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25, duration: 0.4 }}
              >
                <NoticeBoardSection currentUser={currentUser} />
              </motion.div>

              {/* Widget 3: Realtime Message Board */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.4 }}
              >
                <MessageWallSection currentUser={currentUser} />
              </motion.div>
            </div>
          </div>

          {/* Right Column (4 cols in wide, houses Lunch Meal & Schedules) */}
          <div className="lg:col-span-4 space-y-6">
            {/* Widget 3: School Lunch Meal */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.4 }}
            >
              <MealSection meal={meal} onUpdate={handleUpdateMeal} isAdmin={currentUser.isAdmin} />
            </motion.div>

            {/* Widget 4: Schedules and D-Day */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.4 }}
            >
              <ScheduleSection schedules={schedules} onUpdate={handleUpdateSchedules} isAdmin={currentUser.isAdmin} />
            </motion.div>
          </div>
        </div>
      </main>
    </div>
  );
}
