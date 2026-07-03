import React, { useState } from "react";
import { Timetable } from "../types";
import { motion } from "motion/react";
import { Clock, BookOpen, CalendarDays, Pencil, Check, X } from "lucide-react";

interface TimetableSectionProps {
  timetable: Timetable;
  onUpdate?: (newTimetable: Timetable) => void;
  isAdmin?: boolean;
}

// 교시별 실제 시간 정의
const periodTimes = [
  "09:00 - 09:50", // 1교시
  "10:00 - 10:50", // 2교시
  "11:00 - 11:50", // 3교시
  "12:00 - 12:50", // 4교시
  "13:50 - 14:40", // 5교시
  "14:50 - 15:40", // 6교시
  "15:50 - 16:40"  // 7교시
];

export default function TimetableSection({ timetable, onUpdate, isAdmin }: TimetableSectionProps) {
  const days = ["월", "화", "수", "목", "금"];
  
  // 기본적으로 오늘 요일을 선택하게 하고, 주말일 경우 월요일을 보여줍니다.
  const todayDate = new Date();
  const dayIndex = todayDate.getDay(); // 0: 일, 1: 월, ..., 5: 금, 6: 토
  const initialDay = (dayIndex >= 1 && dayIndex <= 5) ? days[dayIndex - 1] : "월";
  
  const [selectedDay, setSelectedDay] = useState<string>(initialDay);
  const [isEditing, setIsEditing] = useState(false);
  const [editSubjects, setEditSubjects] = useState<string[]>([]);

  const handleDayChange = (day: string) => {
    setSelectedDay(day);
    setIsEditing(false);
  };

  const handleStartEdit = () => {
    setEditSubjects([...(timetable[selectedDay] || ["", "", "", "", "", "", ""])]);
    setIsEditing(true);
  };

  const handleSave = () => {
    if (onUpdate) {
      const updatedTimetable = {
        ...timetable,
        [selectedDay]: editSubjects
      };
      onUpdate(updatedTimetable);
    }
    setIsEditing(false);
  };

  const handleCancel = () => {
    setIsEditing(false);
  };

  return (
    <div className="bg-white rounded-[20px] p-6 shadow-sm border border-slate-100 flex flex-col h-full">
      {/* Section Title */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 bg-indigo-50 text-primary rounded-xl border border-indigo-100/50">
            <CalendarDays className="w-5.5 h-5.5" />
          </div>
          <div>
            <h2 className="text-lg font-black font-display text-slate-800">오늘의 시간표</h2>
            <p className="text-[11px] text-slate-400 mt-0.5">요일별 학급 일정을 확인해보세요</p>
          </div>
        </div>

        {/* Admin Edit Controls */}
        {isAdmin && (
          <div className="flex items-center gap-1.5 shrink-0">
            {isEditing ? (
              <>
                <button
                  type="button"
                  onClick={handleSave}
                  className="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 border border-emerald-200/50 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-all"
                >
                  <Check className="w-3 h-3" />
                  저장
                </button>
                <button
                  type="button"
                  onClick={handleCancel}
                  className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200/50 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-all"
                >
                  <X className="w-3 h-3" />
                  취소
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={handleStartEdit}
                className="px-2.5 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200/40 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-all"
              >
                <Pencil className="w-3 h-3" />
                시간표 수정
              </button>
            )}
          </div>
        )}
      </div>

      {/* Weekday Tabs */}
      <div className="grid grid-cols-5 gap-1 p-1 bg-slate-50 border border-slate-100 rounded-xl mb-5">
        {days.map((day) => {
          const isActive = selectedDay === day;
          return (
            <button
              key={day}
              onClick={() => handleDayChange(day)}
              className={`py-2 text-xs font-extrabold rounded-lg transition-all cursor-pointer relative ${
                isActive
                  ? "bg-white text-primary shadow-sm"
                  : "text-slate-500 hover:text-slate-800 hover:bg-white/40"
              }`}
            >
              {day}
              {isActive && (
                <motion.div
                  layoutId="activeDayDot"
                  className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-primary rounded-full"
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Timetable List / Table */}
      <div className="flex-1 overflow-y-auto space-y-2 pr-1 max-h-[400px]">
        {timetable[selectedDay]?.map((subject, index) => {
          const isLunch = index === 3; // 4교시 이후 점심시간 알림용
          const periodNum = index + 1;
          const timeRange = periodTimes[index];

          return (
            <div key={index} className="group">
              <div className="flex items-center gap-4 p-2.5 rounded-xl hover:bg-indigo-50/30 border border-transparent hover:border-indigo-100/30 transition-all">
                {/* Period Badge */}
                <div className={`w-9 h-9 rounded-lg flex flex-col items-center justify-center shrink-0 font-display ${
                  periodNum <= 4 
                    ? "bg-emerald-50 text-emerald-600 border border-emerald-100" 
                    : "bg-amber-50 text-amber-600 border border-amber-100"
                }`}>
                  <span className="text-xs font-black leading-none">{periodNum}</span>
                  <span className="text-[8px] font-extrabold uppercase tracking-tight mt-0.5">교시</span>
                </div>

                {/* Subject and Teacher */}
                <div className="flex-1 min-w-0">
                  {isEditing ? (
                    <input
                      type="text"
                      value={editSubjects[index] || ""}
                      onChange={(e) => {
                        const updated = [...editSubjects];
                        updated[index] = e.target.value;
                        setEditSubjects(updated);
                      }}
                      className="w-full px-2 py-1 bg-white border-2 border-indigo-200 focus:border-primary focus:outline-none rounded-md text-xs font-black text-slate-800"
                    />
                  ) : (
                    <h4 className="text-xs font-black text-slate-800 truncate group-hover:text-primary transition-colors">
                      {subject}
                    </h4>
                  )}
                  <div className="flex items-center gap-1 mt-0.5 text-slate-400">
                    <Clock className="w-3 h-3" />
                    <span className="text-[10px] font-bold font-mono">{timeRange}</span>
                  </div>
                </div>

                {/* Subject type badge decoration */}
                <div className="hidden sm:block shrink-0">
                  <span className="text-[10px] font-extrabold px-2 py-0.5 bg-slate-50 text-slate-400 border border-slate-100 rounded-md group-hover:bg-indigo-50 group-hover:text-primary group-hover:border-indigo-100 transition-all">
                    {subject.includes("국어") || subject.includes("독서")
                      ? "국어과"
                      : subject.includes("수학")
                      ? "수학과"
                      : subject.includes("영어")
                      ? "외국어"
                      : subject.includes("과학")
                      ? "탐구과"
                      : subject.includes("한국사")
                      ? "역사"
                      : "예체능/기타"}
                  </span>
                </div>
              </div>

              {/* 4교시 후 점심시간 구분선 */}
              {isLunch && (
                <div className="my-1.5 px-3 py-1 bg-[#fffbeb] rounded-xl border border-amber-100 text-center text-[10px] font-black text-amber-700 flex items-center justify-center gap-1.5">
                  🍱 맛있게 냠냠! 신나는 급식시간 (12:50 - 13:50)
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
