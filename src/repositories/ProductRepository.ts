/**
 * REPOSITORY PATTERN (+ Dependency Injection)
 * -------------------------------------------
 * The rest of the app depends on the `ProductRepository` *interface*. Today it is
 * backed by in-memory seed data with fake latency; tomorrow an `HttpProductRepository`
 * can call a real API and nothing else changes. The instance is injected into
 * Redux thunks through the store's `extra` argument (see app/services.ts).
 */
import { products as seed } from '../data/products';
import type { Product } from '../types';
import { sleep } from '../utils/async';

export interface ProductRepository {
  getAll(): Promise<Product[]>;
  getById(id: string): Promise<Product | undefined>;
}

export class MockProductRepository implements ProductRepository {
  constructor(private readonly latencyMs = 450) {}

  async getAll(): Promise<Product[]> {
    await sleep(this.latencyMs);
    return structuredClone(seed);
  }

  async getById(id: string): Promise<Product | undefined> {
    await sleep(this.latencyMs / 2);
    return structuredClone(seed.find((p) => p.id === id));
  }
}
