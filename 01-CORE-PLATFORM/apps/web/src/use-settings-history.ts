import { useCallback, useReducer } from 'react';
import type { SetStateAction } from 'react';

type History<T> = { past: T[]; present: T | null; future: T[]; baseline: T | null };
type Action<T> = { type: 'load'; value: T } | { type: 'edit'; value: SetStateAction<T | null> } | { type: 'undo' | 'redo' | 'restore' };

function reducer<T>(state: History<T>, action: Action<T>): History<T> {
  if (action.type === 'load') return { past: [], present: action.value, future: [], baseline: action.value };
  if (action.type === 'restore') return { ...state, past: state.present ? [...state.past, state.present].slice(-60) : state.past, present: state.baseline, future: [] };
  if (action.type === 'undo') {
    if (!state.past.length || !state.present) return state;
    return { ...state, past: state.past.slice(0, -1), present: state.past.at(-1)!, future: [state.present, ...state.future] };
  }
  if (action.type === 'redo') {
    if (!state.future.length || !state.present) return state;
    return { ...state, past: [...state.past, state.present].slice(-60), present: state.future[0], future: state.future.slice(1) };
  }
  if (action.type !== 'edit') return state;
  const next = typeof action.value === 'function' ? (action.value as (value: T | null) => T | null)(state.present) : action.value;
  if (next === state.present || !next) return state;
  return { ...state, past: state.present ? [...state.past, state.present].slice(-60) : state.past, present: next, future: [] };
}

export function useSettingsHistory<T>() {
  const [state, dispatch] = useReducer(reducer<T>, { past: [], present: null, future: [], baseline: null });
  const edit = useCallback((value: SetStateAction<T | null>) => dispatch({ type: 'edit', value }), []);
  const load = useCallback((value: T) => dispatch({ type: 'load', value }), []);
  return { value: state.present, edit, load, undo: () => dispatch({ type: 'undo' }), redo: () => dispatch({ type: 'redo' }), restore: () => dispatch({ type: 'restore' }), canUndo: state.past.length > 0, canRedo: state.future.length > 0, changed: state.baseline !== null && JSON.stringify(state.present) !== JSON.stringify(state.baseline) };
}
