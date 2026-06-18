import { useMemo } from "react";
import { Bird, Sprout, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useMessengerStore } from "@/stores/useMessengerStore";
import { useFarmStore } from "@/stores/useFarmStore";
import {
  useParentMessageStore,
  ParentMessageItem,
} from "@/stores/useParentMessageStore";

const MOOD_EMOJI: Record<string, string> = {
  happy: "😊",
  touched: "🥹",
  encouraging: "💪",
  missing: "😢",
};

function formatRelativeTime(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return "刚刚";
  if (minutes < 60) return `${minutes}分钟前`;
  if (hours < 24) return `${hours}小时前`;
  if (days < 7) return `${days}天前`;
  const d = new Date(timestamp);
  return `${d.getMonth() + 1}月${d.getDate()}日`;
}

export default function ParentMessages() {
  const messages = useMessengerStore((s) => s.messages);
  const parentActions = useFarmStore((s) => s.parentActions);
  const { readIds, markAsRead, getUnreadCount } = useParentMessageStore();

  const aggregated: ParentMessageItem[] = useMemo(() => {
    const messengerItems: ParentMessageItem[] = messages
      .filter((m) => m.isFromParent)
      .map((m) => ({
        id: `messenger_${m.id}`,
        type: "messenger" as const,
        summary: m.replyText
          ? m.replyText.length > 30
            ? m.replyText.slice(0, 30) + "…"
            : m.replyText
          : m.content,
        by: m.parentName || "妈妈",
        timestamp: m.timestamp,
        mood: m.mood,
      }));

    const farmItems: ParentMessageItem[] = parentActions.map((a) => ({
      id: `farm_${a.timestamp}_${a.by}`,
      type: "farm" as const,
      summary: `${a.action}`,
      by: a.by,
      timestamp: a.timestamp,
    }));

    return [...messengerItems, ...farmItems]
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, 5);
  }, [messages, parentActions]);

  const unreadCount = useMemo(
    () => getUnreadCount(aggregated),
    [aggregated, readIds, getUnreadCount]
  );

  const handleClick = (item: ParentMessageItem) => {
    markAsRead(item.id);
  };

  if (aggregated.length === 0) return null;

  return (
    <section className="animate-fade-in-up" style={{ animationDelay: "0.15s" }}>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display text-xl sm:text-2xl text-gray-700 flex items-center gap-2">
          <span>💌</span>
          爸爸妈妈的消息
          {unreadCount > 0 && (
            <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 text-xs font-bold text-white bg-red-500 rounded-full animate-bounce-gentle">
              {unreadCount}
            </span>
          )}
        </h2>
        {unreadCount > 0 && (
          <span className="text-xs text-gray-400">
            {unreadCount}条新动态
          </span>
        )}
      </div>

      <div className="bg-white/70 backdrop-blur-sm rounded-3xl shadow-soft overflow-hidden">
        {aggregated.map((item) => {
          const isUnread = !readIds.includes(item.id);
          const isMessenger = item.type === "messenger";

          return (
            <div
              key={item.id}
              onClick={() => handleClick(item)}
              className={`flex items-center gap-3 px-5 py-3.5 border-b border-gray-100 last:border-b-0 transition-colors cursor-pointer ${
                isUnread
                  ? isMessenger
                    ? "bg-warm-50/60 hover:bg-warm-100/60"
                    : "bg-field-50/60 hover:bg-field-100/60"
                  : "hover:bg-gray-50"
              }`}
            >
              {isUnread && (
                <div className="w-2 h-2 rounded-full bg-red-400 flex-shrink-0" />
              )}
              {!isUnread && <div className="w-2 flex-shrink-0" />}

              <div
                className={`p-2 rounded-xl flex-shrink-0 ${
                  isMessenger
                    ? "bg-warm-100 text-warm-600"
                    : "bg-field-100 text-field-600"
                }`}
              >
                {isMessenger ? <Bird size={16} /> : <Sprout size={16} />}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-medium text-gray-700">
                    {item.by}
                  </span>
                  {isMessenger && item.mood && (
                    <span className="text-sm">
                      {MOOD_EMOJI[item.mood] || ""}
                    </span>
                  )}
                  <span className="text-xs text-gray-400">
                    {isMessenger ? "回信了" : "在农田"}
                  </span>
                </div>
                <p
                  className={`text-sm line-clamp-1 ${
                    isUnread ? "text-gray-700 font-medium" : "text-gray-500"
                  }`}
                >
                  {item.summary}
                </p>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                <span className="text-xs text-gray-400">
                  {formatRelativeTime(item.timestamp)}
                </span>
                <ChevronRight size={14} className="text-gray-300" />
              </div>
            </div>
          );
        })}

        <Link
          to={aggregated[0]?.type === "messenger" ? "/messenger" : "/farm"}
          className="flex items-center justify-center gap-1 py-3 text-sm text-warm-500 hover:text-warm-600 hover:bg-warm-50/50 transition-colors font-medium"
        >
          查看更多
          <ChevronRight size={14} />
        </Link>
      </div>
    </section>
  );
}
