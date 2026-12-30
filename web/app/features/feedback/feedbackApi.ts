import { baseApi } from "../../shared/api/baseApi";
import type { Page } from "../../shared/api/types";

export const feedbackTypes = {
  CONTENT_REQUEST: "Content request",
  FEEDBACK: "Feedback",
  MESSAGE: "Message",
} as const;

export type FeedbackType = keyof typeof feedbackTypes;

export interface FeedbackForm {
  type: FeedbackType;
  message: string;
  name: string;
  email: string;
  website: string;
}

export interface FeedbackItem {
  id: number;
  type: FeedbackType;
  message: string;
  name: string | null;
  email: string | null;
  createdAt: string;
  readAt: string | null;
}

interface InboxArgs {
  unread: boolean;
  page: number;
}

const feedbackApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    sendFeedback: build.mutation<void, FeedbackForm>({
      query: (body) => ({ url: "feedback", method: "POST", body }),
    }),
    getInbox: build.query<Page<FeedbackItem>, InboxArgs>({
      query: (params) => ({ url: "admin/feedback", params: { ...params } }),
      providesTags: ["Feedback"],
    }),
    getUnreadCount: build.query<{ count: number }, void>({
      query: () => "admin/feedback/unread-count",
      providesTags: ["UnreadCount"],
    }),
    markRead: build.mutation<FeedbackItem, { id: number; list: InboxArgs }>({
      query: ({ id }) => ({ url: `admin/feedback/${id}/read`, method: "PATCH" }),
      invalidatesTags: ["UnreadCount"],
      // Update the list in place: reloading the unread list would remove the
      // message while it is being read.
      async onQueryStarted({ id, list }, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(
            feedbackApi.util.updateQueryData("getInbox", list, (draft) => {
              const item = draft.items.find((i) => i.id === id);
              if (item) item.readAt = data.readAt;
            }),
          );
        } catch {
          // it stays unread and can be opened again
        }
      },
    }),
  }),
});

export const {
  useSendFeedbackMutation,
  useGetInboxQuery,
  useGetUnreadCountQuery,
  useMarkReadMutation,
} = feedbackApi;
