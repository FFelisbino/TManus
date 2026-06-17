import { useState, useCallback } from "react";
import { Alert } from "react-native";

interface UseLoadDataResult<T> {
  data: T;
  loading: boolean;
  reload: () => Promise<void>;
}

export function useLoadData<T>(
  fetcher: () => Promise<T>,
  initialData: T,
  errorMessage: string = "Falha ao carregar dados"
): UseLoadDataResult<T> {
  const [data, setData] = useState<T>(initialData);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    try {
      setLoading(true);
      const result = await fetcher();
      setData(result);
    } catch (error) {
      console.error(errorMessage, error);
      Alert.alert("Erro", errorMessage);
    } finally {
      setLoading(false);
    }
  }, [fetcher, errorMessage]);

  return { data, loading, reload };
}
