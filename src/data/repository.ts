import type { ExperienceRepository } from './contracts';

let instance: Promise<ExperienceRepository> | undefined;
export async function getRepository(): Promise<ExperienceRepository> {
  if (!import.meta.env.DEV) { instance ??= import('./httpRepository').then(({ HttpRepository }) => new HttpRepository()); return instance; }
  instance ??= import('./localPreviewRepository').then(({ LocalPreviewRepository }) => new LocalPreviewRepository());
  return instance;
}
