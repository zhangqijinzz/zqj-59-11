import { create } from "zustand";
import { getStorage, setStorage } from "@/utils/storage";

export interface ParentMessageItem {
  id: string;
  type: "messenger" | "farm";
  summary: string;
  by: string;
  timestamp: number;
  mood?: "happy" | "touched" | "encouraging" | "missing";
}

interface ParentMessageState {
  readIds: string[];
  markAsRead: (id: string) => void;
  markAllAsRead: (items: ParentMessageItem[]) => void;
  isRead: (id: string) => boolean;
  getUnreadCount: (items: ParentMessageItem[]) => number;
}

function loadReadIds(): string[] {
  return getStorage<string[]>("parent_message_read_ids", []);
}

function saveReadIds(ids: string[]) {
  setStorage("parent_message_read_ids", ids);
}

export const useParentMessageStore = create<ParentMessageState>((set, get) => {
  const readIds = loadReadIds();

  return {
    readIds,

    markAsRead: (id) => {
      const current = get().readIds;
      if (current.includes(id)) return;
      const updated = [...current, id];
      set({ readIds: updated });
      saveReadIds(updated);
    },

    markAllAsRead: (items) => {
      const current = new Set(get().readIds);
      items.forEach((item) => current.add(item.id));
      const updated = Array.from(current);
      set({ readIds: updated });
      saveReadIds(updated);
    },

    isRead: (id) => {
      return get().readIds.includes(id);
    },

    getUnreadCount: (items) => {
      const readSet = new Set(get().readIds);
      return items.filter((item) => !readSet.has(item.id)).length;
    },
  };
});
