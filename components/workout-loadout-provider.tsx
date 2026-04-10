"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const STORAGE_KEY = "gymverse-loadout";

export type LoadoutExercise = {
  id: string;
  name: string;
  category: string | null;
  equipment: string | null;
  primaryMuscles: string[];
  visualUrl: string | null;
};

type WorkoutLoadoutContextValue = {
  items: LoadoutExercise[];
  hydrated: boolean;
  addExercise: (exercise: LoadoutExercise) => void;
  removeExercise: (id: string) => void;
  clearLoadout: () => void;
  hasExercise: (id: string) => boolean;
};

const WorkoutLoadoutContext = createContext<WorkoutLoadoutContextValue | null>(null);

export function WorkoutLoadoutProvider({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [items, setItems] = useState<LoadoutExercise[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);

      if (stored) {
        setItems(JSON.parse(stored));
      }
    } catch {
      setItems([]);
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [hydrated, items]);

  const addExercise = useCallback((exercise: LoadoutExercise) => {
    setItems((currentItems) => {
      if (currentItems.some((item) => item.id === exercise.id)) {
        return currentItems;
      }

      return [exercise, ...currentItems];
    });
  }, []);

  const removeExercise = useCallback((id: string) => {
    setItems((currentItems) => currentItems.filter((item) => item.id !== id));
  }, []);

  const clearLoadout = useCallback(() => {
    setItems([]);
  }, []);

  const hasExercise = useCallback(
    (id: string) => items.some((item) => item.id === id),
    [items],
  );

  const value = useMemo(
    () => ({
      items,
      hydrated,
      addExercise,
      removeExercise,
      clearLoadout,
      hasExercise,
    }),
    [addExercise, clearLoadout, hasExercise, hydrated, items, removeExercise],
  );

  return (
    <WorkoutLoadoutContext.Provider value={value}>
      {children}
    </WorkoutLoadoutContext.Provider>
  );
}

export function useWorkoutLoadout() {
  const context = useContext(WorkoutLoadoutContext);

  if (!context) {
    throw new Error("useWorkoutLoadout must be used within WorkoutLoadoutProvider.");
  }

  return context;
}
