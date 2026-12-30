import { baseApi } from "../../shared/api/baseApi";

export interface Status {
  status: "UP";
  databaseTime: string;
}

export const { useGetStatusQuery } = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getStatus: build.query<Status, void>({ query: () => "status" }),
  }),
});
