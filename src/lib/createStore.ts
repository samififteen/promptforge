import { useSyncExternalStore } from 'react';

type Listener = () => void;

export interface ListStore<T> {
  subscribe: (listener: Listener) => () => void;
  get: () => T[];
  set: (next: T[]) => void;
  reload: () => void;
}

/** A tiny localStorage-backed list store that works with useSyncExternalStore. */
export function createListStore<T>(read: () => T[], write: (value: T[]) => void): ListStore<T> {
  let items = read();
  const listeners = new Set<Listener>();

  const emit = () => {
    listeners.forEach((listener) => listener());
  };

  return {
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    get() {
      return items;
    },
    set(next) {
      items = next;
      write(items);
      emit();
    },
    reload() {
      items = read();
      emit();
    },
  };
}

export interface ObjectStore<T extends object> {
  subscribe: (listener: Listener) => () => void;
  get: () => T;
  set: (next: T) => void;
  update: (patch: Partial<T>) => void;
  reload: () => void;
}

/** A tiny localStorage-backed object store. */
export function createObjectStore<T extends object>(
  read: () => T,
  write: (value: T) => void
): ObjectStore<T> {
  let value = read();
  const listeners = new Set<Listener>();

  const emit = () => {
    listeners.forEach((listener) => listener());
  };

  return {
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    get() {
      return value;
    },
    set(next) {
      value = next;
      write(value);
      emit();
    },
    update(patch) {
      value = { ...value, ...patch };
      write(value);
      emit();
    },
    reload() {
      value = read();
      emit();
    },
  };
}

export function useStore<T extends object>(store: ObjectStore<T>): T {
  return useSyncExternalStore(store.subscribe, store.get, store.get);
}
