import { OnePush } from "@/components/blog/BikeFigures";
import { KernelMemory } from "@/components/blog/KernelFigures";
import { WordsGather } from "@/components/blog/MapReduceFigures";

/** Drawings that can stand under a title. A post names one with `picture:`. */
export const pictures: Record<string, React.ComponentType> = {
  KernelMemory,
  OnePush,
  WordsGather,
};
