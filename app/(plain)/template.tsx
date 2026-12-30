import { PageFade } from "@/components/plain/PageFade";

export default function Template({ children }: Readonly<{ children: React.ReactNode }>) {
  return <PageFade>{children}</PageFade>;
}
