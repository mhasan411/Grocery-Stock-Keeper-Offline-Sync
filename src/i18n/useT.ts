import { useAppStore } from "@/store/AppStore";
import { strings, type StringKey, type Lang } from "@/i18n/strings";

export function useT() {
  const { lang } = useAppStore();
  return (key: StringKey): string => strings[key][lang];
}

export function useLang(): Lang {
  return useAppStore().lang;
}
