import { OnePush } from "@/components/blog/BikeFigures";
import { EveryWay } from "@/components/blog/KernelFigures";
import { WordsGather } from "@/components/blog/MapReduceFigures";
import { Recipe } from "@/components/blog/SparkFigures";

/** Drawings that can stand under a title. A post names one with `picture:`. */
export const pictures: Record<string, React.ComponentType> = {
  EveryWay,
  OnePush,
  Recipe,
  WordsGather,
};
