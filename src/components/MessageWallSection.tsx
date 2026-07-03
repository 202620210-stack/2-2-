import React, { useState, useEffect, useRef } from "react";
import { Message } from "../types";
import { db } from "../firebase";
import {
  collection,
  addDoc,
  updateDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
  limit,
  deleteDoc
} from "firebase/firestore";
import { motion, AnimatePresence } from "motion/react";
import { MessageSquare, Send, Heart, Trash2, ShieldAlert, Sparkles } from "lucide-react";

interface MessageWallSectionProps {
  currentUser: { uid: string; displayName: string; photoURL: string | null; isGoogle: boolean };
}

// 스티커 메모지 배경 톤 배열 (밝고 감각적인 High Density 파스텔/슬레이트 계열)
const cardBgColors = [
  "bg-[#f8fafc] border-slate-200/80 text-slate-800 shadow-xs",
  "bg-[#f0f2fe] border-indigo-150 text-slate-800 shadow-xs",
  "bg-white border-slate-150 text-slate-800 shadow-xs",
  "bg-[#fffbeb] border-amber-150 text-slate-800 shadow-xs"
];

export default function MessageWallSection({ currentUser }: MessageWallSectionProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [authorName, setAuthorName] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Firestore 실시간 메세지 구독
  useEffect(() => {
    const q = query(collection(db, "messages"), orderBy("timestamp", "asc"), limit(60));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs: Message[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        msgs.push({
          id: doc.id,
          text: data.text || "",
          author: data.author || "익명",
          timestamp: data.timestamp || Date.now(),
          likes: data.likes || 0,
          likedBy: data.likedBy || [],
          userId: data.userId || "",
          photoURL: data.photoURL || null
        } as Message);
      });
      setMessages(msgs);
      setDbError(null);
      
      // 스크롤 아래로 이동
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    }, (error) => {
      console.error("Firestore Listen Error:", error);
      setDbError("실시간 서버 연결에 제약이 있지만 로컬에서 작성하실 수 있습니다!");
    });

    return () => unsubscribe();
  }, []);

  // 한글 시간 변환용 헬퍼
  const formatTime = (epoch: number) => {
    const date = new Date(epoch);
    let hours = date.getHours();
    const minutes = date.getMinutes().toString().padStart(2, "0");
    const ampm = hours >= 12 ? "오후" : "오전";
    hours = hours % 12;
    hours = hours ? hours : 12; // 0시일 경우 12시로 표시
    return `${ampm} ${hours}:${minutes}`;
  };

  // 메세지 전송
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    setIsSubmitting(true);
    
    // 작성자 이름 매칭
    let finalAuthor = "";
    if (currentUser.isGoogle) {
      finalAuthor = currentUser.displayName;
    } else {
      finalAuthor = isAnonymous ? "익명 친구" : authorName.trim() || "2-2 친구";
    }

    const messagePayload = {
      text: inputText.trim(),
      author: finalAuthor,
      timestamp: Date.now(),
      likes: 0,
      likedBy: [],
      userId: currentUser.uid,
      photoURL: currentUser.photoURL
    };

    try {
      await addDoc(collection(db, "messages"), messagePayload);
      setInputText("");
      if (!currentUser.isGoogle) {
        // 구글 로그인이 아니면 이름 필드 유지하되 텍스트만 리셋
      }
    } catch (err) {
      console.error("Error adding document:", err);
      // 로컬 폴백 (Firestore 쓰기 차단 또는 오프라인 상태일 때)
      const mockMessage: Message = {
        id: "local-" + Date.now(),
        ...messagePayload
      };
      setMessages((prev) => [...prev, mockMessage]);
      setInputText("");
    } finally {
      setIsSubmitting(false);
    }
  };

  // 좋아요 누르기 (하트 토글)
  const handleToggleLike = async (message: Message) => {
    const messageRef = doc(db, "messages", message.id);
    const hasLiked = message.likedBy.includes(currentUser.uid);
    
    let newLikedBy: string[];
    let newLikes: number;

    if (hasLiked) {
      // 이미 좋아요 누른 경우 취소
      newLikedBy = message.likedBy.filter((uid) => uid !== currentUser.uid);
      newLikes = Math.max(0, message.likes - 1);
    } else {
      // 좋아요 추가
      newLikedBy = [...message.likedBy, currentUser.uid];
      newLikes = message.likes + 1;
    }

    // 로컬 상태 즉시 업데이트 (Optimistic Update)
    setMessages((prev) =>
      prev.map((m) => (m.id === message.id ? { ...m, likes: newLikes, likedBy: newLikedBy } : m))
    );

    try {
      if (!message.id.startsWith("local-")) {
        await updateDoc(messageRef, {
          likes: newLikes,
          likedBy: newLikedBy
        });
      }
    } catch (err) {
      console.error("Error updating likes:", err);
    }
  };

  // 메세지 삭제
  const handleDeleteMessage = async (messageId: string) => {
    if (!window.confirm("정말로 이 메시지를 삭제하시겠습니까? 😢")) return;

    // 로컬 상태 즉시 반영
    setMessages((prev) => prev.filter((m) => m.id !== messageId));

    try {
      if (!messageId.startsWith("local-")) {
        await deleteDoc(doc(db, "messages", messageId));
      }
    } catch (err) {
      console.error("Error deleting message:", err);
    }
  };

  // 색상 인덱스 지정용 해시 함수 (메시지 아이디 기준으로 일정 배경색 고정)
  const getColorClass = (id: string) => {
    let hash = 0;
    for (let i = 0; i < id.length; i++) {
      hash = id.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % cardBgColors.length;
    return cardBgColors[index];
  };

  return (
    <div className="bg-white rounded-[20px] p-6 shadow-sm border border-slate-100 flex flex-col h-[580px]">
      {/* Header */}
      <div className="flex items-center justify-between mb-5 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 bg-indigo-50 text-primary rounded-xl border border-indigo-100/50">
            <MessageSquare className="w-5.5 h-5.5" />
          </div>
          <div>
            <h2 className="text-lg font-black font-display text-slate-800">실시간 메시지 월 (방명록)</h2>
            <p className="text-[11px] text-slate-400 mt-0.5">반 친구들과 한 줄 메시지를 마음껏 나눠보세요!</p>
          </div>
        </div>
      </div>

      {/* Database Status Alert */}
      {dbError && (
        <div className="mb-4 bg-amber-50 border border-amber-100 text-amber-800 text-[11px] p-2.5 rounded-xl flex items-center gap-2 shrink-0">
          <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0" />
          <span>{dbError}</span>
        </div>
      )}

      {/* Message List Grid / Wall */}
      <div className="flex-1 overflow-y-auto mb-4 bg-slate-50/50 rounded-xl p-4 border border-slate-100/60 relative">
        {messages.length === 0 ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 text-slate-400">
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-xs mb-3 text-primary animate-pulse border border-slate-100">
              <Sparkles className="w-6 h-6" />
            </div>
            <p className="text-xs font-black text-slate-500">아직 등록된 메시지가 없습니다!</p>
            <p className="text-[10px] text-slate-400 mt-1">우리 반 첫 메시지의 주인공이 되어 보세요 💫</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <AnimatePresence initial={false}>
              {messages.map((msg) => {
                const hasLiked = msg.likedBy.includes(currentUser.uid);
                const isMyMessage = msg.userId === currentUser.uid;
                
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, scale: 0.9, y: 15 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ type: "spring", stiffness: 200, damping: 20 }}
                    className={`p-4 rounded-xl border shadow-xs flex flex-col justify-between group/card relative hover:shadow-sm transition-all ${getColorClass(msg.id)}`}
                  >
                    {/* Message Body */}
                    <div>
                      {/* Writer Info */}
                      <div className="flex items-center justify-between gap-2 mb-2 pb-2 border-b border-black/5">
                        <div className="flex items-center gap-1.5">
                          {msg.photoURL ? (
                            <img
                              src={msg.photoURL}
                              alt="Avatar"
                              referrerPolicy="no-referrer"
                              className="w-4.5 h-4.5 rounded-full object-cover border border-white/50"
                            />
                          ) : (
                            <span className="text-xs">✏️</span>
                          )}
                          <span className="text-xs font-black text-primary tracking-tight">{msg.author}</span>
                        </div>

                        {/* Date and actions */}
                        <div className="flex items-center gap-1 text-[9px] opacity-65 font-bold">
                          <span>{formatTime(msg.timestamp)}</span>
                          {isMyMessage && (
                            <button
                              onClick={() => handleDeleteMessage(msg.id)}
                              className="ml-1 text-rose-500 hover:text-rose-700 p-0.5 rounded hover:bg-black/5 cursor-pointer opacity-80 transition-all"
                              title="삭제하기"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Content Text */}
                      <p className="text-xs font-bold leading-relaxed break-words text-slate-800 whitespace-pre-wrap">
                        {msg.text}
                      </p>
                    </div>

                    {/* Bottom Likes Control */}
                    <div className="flex justify-end items-center mt-3.5">
                      <button
                        onClick={() => handleToggleLike(msg)}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-black flex items-center gap-1 cursor-pointer transition-all ${
                          hasLiked
                            ? "bg-secondary text-white shadow-xs scale-105"
                            : "bg-white hover:bg-slate-50 text-rose-500 border border-rose-100"
                        }`}
                      >
                        <Heart className={`w-3 h-3 ${hasLiked ? "fill-white text-white" : "text-rose-500"}`} />
                        <span>{msg.likes}</span>
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input Form Box */}
      <form onSubmit={handleSendMessage} className="space-y-2 shrink-0">
        <div className="flex flex-col sm:flex-row gap-2">
          {/* Author Input: Only visible if not signed in with Google */}
          {!currentUser.isGoogle ? (
            <div className="flex items-center gap-2 shrink-0 sm:w-1/3">
              <input
                type="text"
                placeholder="이름 (최대 6자)"
                maxLength={6}
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                disabled={isAnonymous}
                className="w-full px-3 py-2 bg-white border-2 border-slate-200 focus:border-primary focus:outline-none rounded-xl text-xs font-bold text-slate-700 disabled:opacity-50 transition-all"
              />
              <label className="flex items-center gap-1 select-none shrink-0 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                  className="w-3.5 h-3.5 text-primary border-2 border-slate-300 rounded focus:ring-primary focus:ring-opacity-20 cursor-pointer"
                />
                <span className="text-xs font-extrabold text-slate-500">익명</span>
              </label>
            </div>
          ) : (
            <div className="flex items-center gap-2 px-3 py-1.5 bg-indigo-50/50 text-primary rounded-xl border border-indigo-100/50 shrink-0 text-xs font-black">
              {currentUser.photoURL && (
                <img
                  src={currentUser.photoURL}
                  alt="My Profile"
                  referrerPolicy="no-referrer"
                  className="w-4.5 h-4.5 rounded-full object-cover border border-indigo-200"
                />
              )}
              <span>{currentUser.displayName}</span>
            </div>
          )}

          {/* Text Input */}
          <div className="relative flex-1 flex gap-2">
            <input
              type="text"
              placeholder={
                currentUser.isGoogle
                  ? "우리 반 응원 메시지를 남겨보세요! (최대 100자)"
                  : "한 줄 메시지를 적어주세요! (최대 100자)"
              }
              maxLength={100}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="flex-1 px-3.5 py-2.5 bg-white border-2 border-slate-200 focus:border-primary focus:outline-none rounded-xl text-xs font-semibold text-slate-800 transition-all pr-12"
              required
            />
            <button
              type="submit"
              disabled={isSubmitting || !inputText.trim()}
              className="px-4.5 bg-primary hover:bg-indigo-700 disabled:bg-slate-200 text-white rounded-xl shadow-xs hover:shadow-sm disabled:shadow-none transition-all flex items-center justify-center shrink-0 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
