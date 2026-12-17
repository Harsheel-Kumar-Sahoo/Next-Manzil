// Job: load local JSON once and reuse it. Imports data types; exports load functions.
import type { Cutoff, Meta, Tables } from './types';

const cache = new Map<string, Promise<unknown>>();

function load<T>(file: string): Promise<T> {
  let request = cache.get(file);
  if (!request) {
    request = fetch(`${import.meta.env.BASE_URL}data/${file}.json`).then((response) => {
      if (!response.ok) throw new Error(`Could not load ${file}`);
      return response.json();
    });
    request.catch(() => cache.delete(file)); // allow a retry
    cache.set(file, request);
  }
  return request as Promise<T>;
}

export const loadMeta = () => load<Meta>('meta');
export const loadTable = <K extends keyof Tables>(name: K) => load<Tables[K]>(name);
export const loadCutoffs = (branchId: string) => load<Cutoff[]>(`cutoffs/${branchId}`);