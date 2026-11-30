import type { ExperienceRepository } from './contracts';

let instance: Promise<ExperienceRepository> | undefined;
export async function getRepository(): Promise<ExperienceRepository> {
  if (!import.meta.env.DEV) throw new Error('This is a visual preview. Shared delivery will be connected in phase 2.');
  instance ??= import('./localPreviewRepository').then(({ LocalPreviewRepository }) => new LocalPreviewRepository());
  return instance;
}
