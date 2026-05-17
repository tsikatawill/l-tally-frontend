import type { SWRConfiguration } from "swr";
import api from "~/lib/axios";

export const swrFetcher = (url: string) => api.get(url).then((r) => r.data);

export const swrConfig: SWRConfiguration = {
  fetcher: swrFetcher,
  revalidateOnFocus: false,
};
