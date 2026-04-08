import type { Personality } from "./types";
import cynicData from "../data/personalities/cynic.json";
import anxiousData from "../data/personalities/anxious-overthinker.json";
import romanticData from "../data/personalities/hopeless-romantic.json";

const personalities: Map<string, Personality> = new Map();

function loadPersonalities(): void {
  const configs: Personality[] = [
    cynicData as Personality,
    anxiousData as Personality,
    romanticData as Personality,
  ];
  for (const config of configs) {
    personalities.set(config.id, config);
  }
}

loadPersonalities();

export function getPersonality(id: string): Personality | undefined {
  return personalities.get(id);
}

export function getAllPersonalities(): Personality[] {
  return Array.from(personalities.values());
}
