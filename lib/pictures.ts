import { OnePush } from "@/components/blog/BikeFigures";
import { Late } from "@/components/blog/FlinkFigures";
import { EveryWay } from "@/components/blog/KernelFigures";
import { WordsGather } from "@/components/blog/MapReduceFigures";
import { Looks } from "@/components/blog/ModelFigures";
import { Crossings, Meetings, NearlyBack, OwnPlace } from "@/components/blog/NoteFigures";
import { Recipe } from "@/components/blog/SparkFigures";

/** Drawings that can stand under a title. A post names one with `picture:`. */
export const pictures: Record<string, React.ComponentType> = {
  Crossings,
  EveryWay,
  Late,
  Looks,
  Meetings,
  NearlyBack,
  OnePush,
  OwnPlace,
  Recipe,
  WordsGather,
};
