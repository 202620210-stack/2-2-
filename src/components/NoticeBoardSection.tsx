import React, { useState, useEffect } from "react";
import { Notice } from "../types";
import { db } from "../firebase";
import {
  collection,
  doc,
  addDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  limit,
  setDoc
} from "firebase/firestore";
import { motion, AnimatePresence } from "motion/react";
import {
  Megaphone,
  Pin,
  Plus,
  Trash2,
  Sparkles,
  Award,
  ChevronDown,
  ChevronUp,
  X,
  Check,
  Volume2
} from "lucide-react";

interface NoticeBoardSectionProps {
  currentUser: { uid: string; displayName: string; photoURL: string | null; isGoogle: boolean; isAdmin?: boolean };
}

// 10가지 학급 주요 직책 정의
const OFFICER_ROLES = [
  { value: "회장", label: "회장 👑", color: "bg-rose-50 text-rose-700 border-rose-200" },
  { value: "부회장", label: "부회장 🥈", color: "bg-pink-50 text-pink-700 border-pink-200" },
  { value: "영어부장", label: "영어부장 🔤", color: "bg-blue-50 text-blue-700 border-blue-200" },
  { value: "국어부장", label: "국어부장 📖", color: "bg-amber-50 text-amber-700 border-amber-200" },
  { value: "수학부장", label: "수학부장 📐", color: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  { value: "과학부장", label: "과학부장 🔬", color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  { value: "사회부장", label: "사회부장 🌍", color: "bg-teal-50 text-teal-700 border-teal-200" },
  { value: "체육부장", label: "체육부장 ⚽", color: "bg-orange-50 text-orange-700 border-orange-200" },
  { value: "정보부장", label: "정보부장 💻", color: "bg-violet-50 text-violet-700 border-violet-200" },
  { value: "학급임원", label: "학급임원 ✨", color: "bg-slate-50 text-slate-700 border-slate-200" }
];

// 직책에 맞는 태그 색상 헬퍼
const getRoleTagStyles = (roleValue: string) => {
  const matched = OFFICER_ROLES.find(r => r.value === roleValue);
  return matched ? matched.color : "bg-slate-50 text-slate-700 border-slate-200";
};

export default function NoticeBoardSection({ currentUser }: NoticeBoardSectionProps) {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [isOpenCreator, setIsOpenCreator] = useState(false);

  // Form Fields
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [selectedRole, setSelectedRole] = useState("영어부장");
  const [authorName, setAuthorName] = useState("");
  const [isImportant, setIsImportant] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 펼쳐진 공지글 관리용 ID Set
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  // Firestore 실시간 공지사항 가져오기
  useEffect(() => {
    const q = query(collection(db, "notices"), orderBy("timestamp", "desc"), limit(40));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list: Notice[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        list.push({
          id: doc.id,
          title: data.title || "제목 없음",
          content: data.content || "",
          role: data.role || "학급임원",
          author: data.author || "임원",
          timestamp: data.timestamp || Date.now(),
          userId: data.userId || "",
          important: data.important || false
        } as Notice);
      });
      setNotices(list);
    }, (error) => {
      console.error("Firestore Notices Listen Error:", error);
    });

    return () => unsubscribe();
  }, []);

  const toggleExpand = (id: string) => {
    setExpandedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handlePostNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      alert("⚠️ 공지사항 제목과 내용을 입력해주세요!");
      return;
    }

    setIsSubmitting(true);

    let finalAuthor = "";
    if (currentUser.isGoogle) {
      finalAuthor = currentUser.displayName;
    } else {
      finalAuthor = authorName.trim() || "2-2 임원";
    }

    const payload = {
      title: title.trim(),
      content: content.trim(),
      role: selectedRole,
      author: finalAuthor,
      timestamp: Date.now(),
      userId: currentUser.uid,
      important: isImportant
    };

    try {
      // Create random doc ID
      const newDocRef = doc(collection(db, "notices"));
      await setDoc(newDocRef, payload);

      // Reset form fields
      setTitle("");
      setContent("");
      setIsImportant(false);
      setIsOpenCreator(false);
    } catch (err) {
      console.error("Error creating notice:", err);
      alert("공지사항 게시에 실패했습니다. 네트워크를 확인해주세요!");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteNotice = async (noticeId: string, authorId: string) => {
    const isTeacher = currentUser.isAdmin;
    const isAuthor = currentUser.uid === authorId;

    if (!isTeacher && !isAuthor) {
      alert("⚠️ 본인이 작성한 공지사항만 삭제할 수 있습니다.");
      return;
    }

    if (!window.confirm("❓ 정말로 이 공지사항을 삭제하시겠습니까?")) return;

    try {
      await deleteDoc(doc(db, "notices", noticeId));
    } catch (err) {
      console.error("Error deleting notice:", err);
      alert("공지사항 삭제 중 오류가 발생했습니다.");
    }
  };

  // 날짜 가공 헬퍼
  const formatDate = (epoch: number) => {
    const date = new Date(epoch);
    const m = (date.getMonth() + 1).toString().padStart(2, "0");
    const d = date.getDate().toString().padStart(2, "0");
    const h = date.getHours().toString().padStart(2, "0");
    const min = date.getMinutes().toString().padStart(2, "0");
    return `${m}/${d} ${h}:${min}`;
  };

  // 중요 공지를 최상단으로 올리고, 그 다음 일반 공지를 내림차순 정렬
  const sortedNotices = [...notices].sort((a, b) => {
    if (a.important && !b.important) return -1;
    if (!a.important && b.important) return 1;
    return b.timestamp - a.timestamp;
  });

  return (
    <div className="bg-white rounded-[20px] p-6 shadow-sm border border-slate-100 flex flex-col h-[580px] justify-between">
      {/* Upper Section */}
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Header Title */}
        <div className="flex items-center justify-between mb-4 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 bg-rose-50 text-rose-500 rounded-xl border border-rose-100/50">
              <Megaphone className="w-5.5 h-5.5" />
            </div>
            <div>
              <h2 className="text-lg font-black font-display text-slate-800">1인 1역 & 부서별 공지판</h2>
              <p className="text-[11px] text-slate-400 mt-0.5">회장, 국어부장, 영어부장 등 학급 공지를 올려보세요!</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsOpenCreator(!isOpenCreator)}
            className="px-3 py-1.5 bg-primary hover:bg-opacity-90 text-white text-xs font-black rounded-lg flex items-center gap-1 cursor-pointer transition-all shadow-xs"
          >
            {isOpenCreator ? (
              <>
                <X className="w-3.5 h-3.5" />
                닫기
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" />
                공지 쓰기
              </>
            )}
          </button>
        </div>

        {/* Notices Creator / Main Board */}
        <div className="flex-1 overflow-y-auto min-h-0 pr-1 space-y-3 relative">
          <AnimatePresence mode="wait">
            {isOpenCreator ? (
              <motion.form
                key="notice-creator"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                onSubmit={handlePostNotice}
                className="bg-slate-50 border border-slate-100 rounded-xl p-4 space-y-3.5 shadow-inner"
              >
                <div className="text-xs font-black text-slate-600 flex items-center gap-1.5 pb-2 border-b border-slate-200">
                  <Sparkles className="w-4 h-4 text-rose-400" />
                  새로운 부서 공지글 작성
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-black text-slate-500 mb-1">📢 나의 직책 / 부서</label>
                    <select
                      value={selectedRole}
                      onChange={(e) => setSelectedRole(e.target.value)}
                      className="w-full px-3 py-2 bg-white border-2 border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:border-primary focus:outline-none transition-all"
                    >
                      {OFFICER_ROLES.map((role) => (
                        <option key={role.value} value={role.value}>
                          {role.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-slate-500 mb-1">✏️ 작성자 이름</label>
                    {currentUser.isGoogle ? (
                      <div className="px-3 py-2 bg-slate-100/70 border border-slate-200 rounded-xl text-xs font-bold text-slate-500 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                        {currentUser.displayName}
                      </div>
                    ) : (
                      <input
                        type="text"
                        placeholder="이름 입력 (예: 홍길동)"
                        value={authorName}
                        onChange={(e) => setAuthorName(e.target.value)}
                        required
                        className="w-full px-3 py-1.5 bg-white border-2 border-slate-200 focus:border-primary focus:outline-none rounded-xl text-xs font-bold text-slate-700 transition-all"
                      />
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-500 mb-1">📝 공지 한줄 요약 (제목)</label>
                  <input
                    type="text"
                    placeholder="예: 영어 단어장 5과 단어 시험 공지"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    maxLength={40}
                    required
                    className="w-full px-3 py-2 bg-white border-2 border-slate-200 focus:border-primary focus:outline-none rounded-xl text-xs font-bold text-slate-800 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-500 mb-1">💬 공지 내용 (자세하게)</label>
                  <textarea
                    placeholder="친구들에게 알릴 상세 일정을 적어주세요!"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    rows={4}
                    required
                    className="w-full px-3 py-2 bg-white border-2 border-slate-200 focus:border-primary focus:outline-none rounded-xl text-xs font-bold text-slate-700 leading-relaxed font-sans transition-all"
                  />
                </div>

                <div className="flex items-center justify-between pt-1">
                  <label className="flex items-center gap-2 select-none cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isImportant}
                      onChange={(e) => setIsImportant(e.target.checked)}
                      className="w-4 h-4 text-primary border-2 border-slate-300 rounded focus:ring-primary focus:ring-opacity-20 cursor-pointer"
                    />
                    <span className="text-xs font-extrabold text-slate-600 flex items-center gap-1">
                      <Pin className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
                      중요 공지로 고정 (최상단 노출)
                    </span>
                  </label>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-5 py-2 bg-rose-500 hover:bg-rose-600 text-white rounded-xl text-xs font-black shadow-sm hover:shadow transition-all cursor-pointer flex items-center gap-1 disabled:opacity-50"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    공지 올리기
                  </button>
                </div>
              </motion.form>
            ) : (
              <motion.div
                key="notice-list"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-2.5 pb-2"
              >
                {sortedNotices.length === 0 ? (
                  <div className="flex flex-col items-center justify-center text-center p-8 text-slate-400 mt-10">
                    <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center shadow-xs mb-3 text-rose-400 border border-slate-100">
                      <Megaphone className="w-6 h-6" />
                    </div>
                    <p className="text-xs font-black text-slate-500">등록된 공지사항이 아직 없습니다.</p>
                    <p className="text-[10px] text-slate-400 mt-1">회장이나 과목별 부장 친구들이 알려줄 소식을 게시해보세요!</p>
                  </div>
                ) : (
                  sortedNotices.map((item) => {
                    const isExpanded = expandedIds.has(item.id);
                    const isAuthor = currentUser.uid === item.userId;
                    const isTeacher = currentUser.isAdmin;
                    
                    return (
                      <motion.div
                        key={item.id}
                        layout="position"
                        className={`rounded-xl border transition-all ${
                          item.important
                            ? "bg-rose-50/20 border-rose-200/60 shadow-xs"
                            : "bg-white border-slate-100 shadow-xs hover:border-slate-200/80"
                        }`}
                      >
                        {/* Notice Header Layout */}
                        <div
                          onClick={() => toggleExpand(item.id)}
                          className="p-3.5 flex items-start gap-3 cursor-pointer select-none"
                        >
                          {/* Role Icon/Tag */}
                          <div className="flex flex-col items-center shrink-0">
                            <span className={`px-2 py-1 text-[10px] font-black border rounded-lg shadow-2xs ${getRoleTagStyles(item.role)}`}>
                              {item.role}
                            </span>
                            {item.important && (
                              <span className="mt-1 bg-rose-100 text-rose-600 rounded-full p-0.5" title="중요 고정">
                                <Pin className="w-3 h-3 fill-rose-500" />
                              </span>
                            )}
                          </div>

                          {/* Subject Info */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5">
                              <h3 className={`text-xs font-extrabold truncate ${item.important ? "text-slate-800" : "text-slate-700"}`}>
                                {item.title}
                              </h3>
                            </div>
                            <div className="flex items-center gap-2 mt-1 text-[10px] text-slate-400 font-bold">
                              <span>작성자: {item.author}</span>
                              <span className="w-0.5 h-2 bg-slate-200"></span>
                              <span>{formatDate(item.timestamp)}</span>
                            </div>
                          </div>

                          {/* Expand/Delete icons */}
                          <div className="shrink-0 flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                            {(isAuthor || isTeacher) && (
                              <button
                                type="button"
                                onClick={() => handleDeleteNotice(item.id, item.userId)}
                                className="p-1 hover:bg-rose-50 rounded-md text-rose-500 hover:text-rose-700 cursor-pointer transition-all"
                                title="삭제하기"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => toggleExpand(item.id)}
                              className="p-1 hover:bg-slate-50 rounded-md text-slate-400 hover:text-slate-600 cursor-pointer transition-all"
                            >
                              {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                            </button>
                          </div>
                        </div>

                        {/* Collapsible content detail */}
                        <AnimatePresence initial={false}>
                          {isExpanded && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              className="overflow-hidden border-t border-slate-100 bg-slate-50/40 rounded-b-xl"
                            >
                              <div className="p-4 text-xs font-bold leading-relaxed text-slate-600 whitespace-pre-wrap select-text break-words">
                                {item.content}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    );
                  })
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
