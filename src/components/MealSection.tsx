import React, { useState } from "react";
import { Meal } from "../types";
import { motion } from "motion/react";
import { Utensils, Flame, Sparkles, AlertCircle, Pencil, Check, X } from "lucide-react";

interface MealSectionProps {
  meal: Meal;
  onUpdate?: (newMeal: Meal) => void;
  isAdmin?: boolean;
}

export default function MealSection({ meal, onUpdate, isAdmin }: MealSectionProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editCalories, setEditCalories] = useState("");
  const [editMenuText, setEditMenuText] = useState("");

  const handleStartEdit = () => {
    setEditCalories(meal.calories);
    setEditMenuText(meal.menu.join("\n"));
    setIsEditing(true);
  };

  const handleSave = () => {
    if (onUpdate) {
      onUpdate({
        calories: editCalories || "0 kcal",
        menu: editMenuText.split("\n").map(item => item.trim()).filter(item => item !== ""),
        date: meal.date || "2026-07-03"
      });
    }
    setIsEditing(false);
  };

  const handleCancel = () => {
    setIsEditing(false);
  };

  return (
    <div className="bg-gradient-to-br from-[#fff7ed] to-[#ffedd5] rounded-[20px] p-5.5 shadow-sm border border-[#fed7aa] h-full flex flex-col justify-between relative overflow-hidden group">
      {/* Background soft circles for visual depth */}
      <div className="absolute top-[-30px] right-[-30px] w-28 h-28 rounded-full bg-orange-200/20 blur-xl group-hover:bg-orange-300/30 transition-all duration-500"></div>
      <div className="absolute bottom-[-30px] left-[-30px] w-20 h-20 rounded-full bg-amber-200/20 blur-lg"></div>

      <div className="relative">
        {/* Section Header */}
        <div className="flex items-center justify-between mb-4.5">
          <div className="flex items-center gap-2">
            <div className="p-2.5 bg-orange-500 text-white rounded-xl shadow-md shadow-orange-500/10">
              <Utensils className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black font-display text-slate-800">오늘의 급식</h2>
              <p className="text-[10px] text-orange-700 mt-0.5 font-bold">맛있는 급식 시간 🍽️</p>
            </div>
          </div>
          
          {/* Calorie Tag & Admin Buttons */}
          <div className="flex items-center gap-1.5 shrink-0">
            {!isEditing && (
              <div className="px-2.5 py-1 bg-orange-500/10 text-orange-700 rounded-lg text-[10px] font-black border border-orange-200/50 flex items-center gap-1 font-mono">
                <Flame className="w-3 h-3 fill-orange-600/20" />
                {meal.calories}
              </div>
            )}
            
            {isAdmin && (
              <div className="flex items-center gap-1">
                {isEditing ? (
                  <>
                    <button
                      type="button"
                      onClick={handleSave}
                      className="p-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 border border-emerald-250 rounded-md transition-all cursor-pointer"
                      title="저장"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleCancel}
                      className="p-1 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-250 rounded-md transition-all cursor-pointer"
                      title="취소"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={handleStartEdit}
                    className="p-1 bg-white/80 hover:bg-white text-orange-700 border border-orange-200/50 rounded-md transition-all cursor-pointer"
                    title="급식 수정"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Menu Cards List / Editing Fields */}
        {isEditing ? (
          <div className="space-y-3 bg-white/95 backdrop-blur-sm rounded-xl p-3 border border-[#fed7aa] shadow-sm">
            <div>
              <label className="block text-[10px] font-black text-orange-800 mb-1">🔥 총 칼로리</label>
              <input
                type="text"
                value={editCalories}
                onChange={(e) => setEditCalories(e.target.value)}
                placeholder="예: 842 kcal"
                className="w-full px-2.5 py-1.5 bg-orange-50/30 border-2 border-orange-100 focus:border-orange-400 focus:outline-none rounded-lg text-xs font-bold text-slate-800"
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-orange-800 mb-1">🍱 메뉴 리스트 (줄바꿈으로 구분)</label>
              <textarea
                value={editMenuText}
                onChange={(e) => setEditMenuText(e.target.value)}
                placeholder="백미밥&#10;된장찌개&#10;제육볶음"
                rows={5}
                className="w-full px-2.5 py-1.5 bg-orange-50/30 border-2 border-orange-100 focus:border-orange-400 focus:outline-none rounded-lg text-xs font-bold text-slate-800 leading-relaxed font-sans"
              />
            </div>
          </div>
        ) : (
          <div className="bg-white/90 backdrop-blur-sm rounded-xl p-3 border border-[#fed7aa]/50 shadow-sm space-y-1.5">
            {meal.menu.map((food, idx) => (
              <motion.div
                key={idx}
                whileHover={{ x: 3 }}
                className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-orange-50/50 transition-all"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-orange-400 shrink-0"></span>
                <span className="text-xs font-bold text-slate-700 leading-relaxed">{food}</span>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Notice Banner */}
      <div className="mt-4 relative bg-white/60 backdrop-blur-sm rounded-xl p-2.5 border border-[#fed7aa]/30 text-[10px] text-orange-800 leading-relaxed flex items-start gap-2">
        <Sparkles className="w-3.5 h-3.5 text-orange-500 fill-orange-400 shrink-0 mt-0.5" />
        <div>
          <p className="font-extrabold text-orange-950">식품 알레르기 안내</p>
          <p className="mt-0.5 opacity-90">난류, 우유, 메밀, 땅콩, 대두, 밀, 고등어, 게, 돼지고기, 복숭아, 토마토 등을 포함할 수 있으니 유의하세요!</p>
        </div>
      </div>
    </div>
  );
}
