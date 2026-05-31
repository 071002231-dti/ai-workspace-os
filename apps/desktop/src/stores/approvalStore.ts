import { create } from "zustand";
import { invoke } from "@tauri-apps/api/core";
import type { ApprovalRequest, HardStopCategory } from "@/types";

interface PendingModal {
  request: ApprovalRequest;
  resolve: (approved: boolean) => void;
}

interface ApprovalState {
  requests: ApprovalRequest[];
  pendingModal: PendingModal | null;
  isLoading: boolean;

  loadRequests: (workspaceId: string) => Promise<void>;
  requestApproval: (
    workspaceId: string,
    operation: string,
    category: HardStopCategory,
    details: string
  ) => Promise<boolean>;
  resolveApproval: (approvalId: string, approved: boolean, reason?: string) => Promise<void>;
}

export const useApprovalStore = create<ApprovalState>((set, get) => ({
  requests: [],
  pendingModal: null,
  isLoading: false,

  loadRequests: async (workspaceId: string) => {
    try {
      set({ isLoading: true });
      const requests = await invoke<ApprovalRequest[]>("list_approval_requests", { workspaceId });
      set({ requests, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  requestApproval: (workspaceId, operation, category, details) => {
    return new Promise<boolean>(async (resolve) => {
      try {
        const request = await invoke<ApprovalRequest>("create_approval_request", {
          workspaceId,
          operation,
          category,
          details,
        });

        set((state) => ({
          requests: [request, ...state.requests],
          pendingModal: { request, resolve },
        }));
      } catch {
        // If we can't create the request, deny by default
        resolve(false);
      }
    });
  },

  resolveApproval: async (approvalId, approved, reason) => {
    const { pendingModal } = get();

    try {
      const resolved = await invoke<ApprovalRequest>("resolve_approval", {
        approvalId,
        approved,
        reason: reason ?? null,
      });

      set((state) => ({
        requests: state.requests.map((r) => (r.id === approvalId ? resolved : r)),
        pendingModal: null,
      }));

      if (pendingModal?.request.id === approvalId) {
        pendingModal.resolve(approved);
      }
    } catch {
      set({ pendingModal: null });
      if (pendingModal?.request.id === approvalId) {
        pendingModal.resolve(false);
      }
    }
  },
}));
