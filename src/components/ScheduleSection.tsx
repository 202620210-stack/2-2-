import React, { useState } from "react";
import { ScheduleItem } from "../types";
import { motion } from "motion/react";
import { Calendar, Flame, GraduationCap, PartyPopper, Umbrella, Milestone, Trash2, Plus, Pencil, Check } from "lucide-react";

interface ScheduleSectionProps {
  schedules: ScheduleItem[];
  onUpdate?: (newSchedules: ScheduleItem[]) => void;
  isAdmin?: boolean;
}

export default function ScheduleSection({ schedules, onUpdate, isAdmin }: ScheduleSectionProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDate, setNewDate] = useState("2026-07-03");
  const [newType, setNewType] = useState<"exam" | "event" | "holiday" | "other">("event");

  // 오늘 날짜 기준 D-Day 계산 함수 (2026-07-03 기준)
  const calculateDDay = (targetDateStr: string) => {
    const today = new Date("2026-07-03T00:00:00"); // 메타데이터의 오늘 기준 날짜 고정
    const target = new Date(targetDateStr + "T00:00:00");
    
    // 밀리초 단위 차이
    const difference = target.getTime() - today.getTime();
    // 일(day) 단위 변환
    const dDay = Math.ceil(difference / (1000 * 60 * 60 * 24));
    
    return dDay;
  };

  const handleAddSchedule = () => {
    if (!newTitle.trim() || !newDate) {
      alert("⚠️ 일정 제목과 날짜를 올바르게 입력해주세요!");
      return;
    }
    const newItem: ScheduleItem = {
      id: "sch-" + Date.now(),
      title: newTitle.trim(),
      date: newDate,
      type: newType,
    };
    if (onUpdate) {
      onUpdate([...schedules, newItem]);
    }
    setNewTitle("");
  };

  const handleDeleteSchedule = (id: string) => {
    if (confirm("❓ 정말 이 일정을 삭제하시겠습니까?")) {
      if (onUpdate) {
        onUpdate(schedules.filter((item) => item.id !== id));
      }
    }
  };

  // D-Day가 가장 가까운 미래 일정부터 보여주고, 지난 일정은 뒤로 정렬하는 정렬 로직
  const sortedSchedules = [...schedules].sort((a, b) => {
    const dDayA = calculateDDay(a.date);
    const dDayB = calculateDDay(b.date);

    // 1. 둘 다 미래 또는 오늘인 경우: 날짜가 가까운 순
    if (dDayA >= 0 && dDayB >= 0) {
      return dDayA - dDayB;
    }
    // 2. 둘 다 지난 일정인 경우: 최근 지난 순
    if (dDayA < 0 && dDayB < 0) {
      return dDayB - dDayA;
    }
    // 3. 하나만 지난 일정인 경우: 미래 일정을 위로
    return dDayA >= 0 ? -1 : 1;
  });

  // 이벤트 타입별 아이콘 매칭
  const getEventIcon = (type: string) => {
    switch (type) {
      case "exam":
        return <GraduationCap className="w-4.5 h-4.5 text-rose-500" />;
      case "event":
        return <PartyPopper className="w-4.5 h-4.5 text-primary" />;
      case "holiday":
        return <Umbrella className="w-4.5 h-4.5 text-emerald-500" />;
      default:
        return <Milestone className="w-4.5 h-4.5 text-slate-500" />;
    }
  };

  // 이벤트 타입별 테두리 및 배경 색상 (High Density left border pattern)
  const getEventColors = (type: string, dDay: number) => {
    if (dDay < 0) {
      return "border-slate-150 bg-slate-50/60 opacity-60";
    }
    switch (type) {
      case "exam":
        return "border-slate-100 border-l-4 border-l-rose-500 bg-white hover:bg-slate-50/40";
      case "event":
        return "border-slate-100 border-l-4 border-l-primary bg-white hover:bg-slate-50/40";
      case "holiday":
        return "border-slate-100 border-l-4 border-l-emerald-500 bg-white hover:bg-slate-50/40";
      default:
        return "border-slate-100 border-l-4 border-l-slate-400 bg-white hover:bg-slate-50/40";
    }
  };

  return (
    <div className="bg-white rounded-[20px] p-6 shadow-sm border border-slate-100 flex flex-col h-full">
      {/* Section Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 bg-indigo-50 text-primary rounded-xl border border-indigo-100/50">
            <Calendar className="w-5.5 h-5.5" />
          </div>
          <div>
            <h2 className="text-lg font-black font-display text-slate-800">학급 일정 & D-Day</h2>
            <p className="text-[11px] text-slate-400 mt-0.5">중요한 학급 순간들을 잊지 마세요!</p>
          </div>
        </div>

        {/* Admin Manage Schedule Button */}
        {isAdmin && (
          <button
            type="button"
            onClick={() => setIsEditing(!isEditing)}
            className="px-2.5 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200/40 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-all shrink-0"
          >
            {isEditing ? (
              <>
                <Check className="w-3 h-3" />
                완료
              </>
            ) : (
              <>
                <Pencil className="w-3 h-3" />
                일정 관리
              </>
            )}
          </button>
        )}
      </div>

      {/* Inline Schedule Creator Form */}
      {isEditing && (
        <div className="bg-indigo-50/30 border border-indigo-100/70 rounded-xl p-3 mb-4 space-y-2.5">
          <p className="text-[10px] font-black text-indigo-900 flex items-center gap-1">
            <Calendar className="w-3 h-3 text-primary" />
            새로운 학급 일정 등록
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              placeholder="일정 제목 (예: 중간고사)"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="px-2 py-1.5 bg-white border border-slate-200 focus:border-primary focus:outline-none rounded-lg text-xs font-bold text-slate-800"
            />
            <input
              type="date"
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              className="px-2 py-1.5 bg-white border border-slate-200 focus:border-primary focus:outline-none rounded-lg text-xs font-bold text-slate-800"
            />
          </div>
          <div className="flex items-center justify-between gap-2 pt-1">
            <select
              value={newType}
              onChange={(e) => setNewType(e.target.value as any)}
              className="px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-600 focus:outline-none"
            >
              <option value="event">일반 행사 🎉</option>
              <option value="exam">학력평가/시험 📝</option>
              <option value="holiday">공휴일/방학 🏖️</option>
              <option value="other">기타 일정 📍</option>
            </select>
            <button
              type="button"
              onClick={handleAddSchedule}
              className="px-3 py-1.5 bg-primary text-white text-xs font-black rounded-lg flex items-center gap-1 hover:bg-opacity-90 cursor-pointer shadow-sm transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              추가하기
            </button>
          </div>
        </div>
      )}

      {/* Schedule Cards */}
      <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 max-h-[400px]">
        {sortedSchedules.map((item) => {
          const dDay = calculateDDay(item.date);
          const isToday = dDay === 0;
          const isPast = dDay < 0;

          return (
            <div
              key={item.id}
              className={`flex items-center justify-between p-3.5 rounded-xl border transition-all duration-300 ${getEventColors(
                item.type,
                dDay
              )}`}
            >
              {/* Event Title and Date */}
              <div className="flex items-center gap-3 min-w-0">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                  isPast 
                    ? "bg-slate-100" 
                    : item.type === "exam" 
                    ? "bg-rose-50 border border-rose-100/50" 
                    : item.type === "holiday" 
                    ? "bg-emerald-50 border border-emerald-100/50" 
                    : "bg-indigo-50 border border-indigo-100/50"
                }`}>
                  {getEventIcon(item.type)}
                </div>
                <div className="min-w-0">
                  <h4 className={`text-xs font-black text-slate-800 truncate ${isPast ? "line-through text-slate-400 font-medium" : ""}`}>
                    {item.title}
                  </h4>
                  <p className="text-[10px] text-slate-400 font-bold font-mono mt-0.5">{item.date}</p>
                </div>
              </div>

              {/* D-Day Display or Delete Button */}
              <div className="shrink-0 ml-2 flex items-center gap-1.5">
                {isEditing ? (
                  <button
                    type="button"
                    onClick={() => handleDeleteSchedule(item.id)}
                    className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg border border-rose-150 cursor-pointer transition-all shrink-0"
                    title="삭제"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <>
                    {isToday ? (
                      <span className="px-2.5 py-1 bg-amber-500 text-white text-[10px] font-black rounded-lg shadow-sm flex items-center gap-1 animate-pulse">
                        <Flame className="w-3 h-3 fill-white" />
                        D-DAY
                      </span>
                    ) : isPast ? (
                      <span className="px-2 py-1 bg-slate-100 text-slate-400 text-[10px] font-bold rounded-lg border border-slate-200/50">
                        종료됨
                      </span>
                    ) : (
                      <span className={`px-2.5 py-1 text-[10px] font-black rounded-lg shadow-xs ${
                        item.type === "exam"
                          ? "bg-rose-500 text-white shadow-rose-500/10"
                          : item.type === "holiday"
                          ? "bg-emerald-500 text-white shadow-emerald-500/10"
                          : "bg-primary text-white shadow-indigo-500/10"
                      }`}>
                        D-{dDay}
                      </span>
                    )}
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
