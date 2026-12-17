import Image from "next/image";
import type { Study } from "@/lib/catalog";
import { prints, thumbnail } from "./cover-title";

export function StudyMark({ art }: Pick<Study, "art">) {
  const print = prints[art];
  return (
    <div className="study-mark">
      {print ? (
        <picture>
          <source media="(max-width: 480px)" srcSet={thumbnail(art)}/>
          <Image src={`/covers/night-${art}.webp`} alt={print.alt} width={1536} height={1024}
            unoptimized loading="eager" fetchPriority="high"/>
        </picture>
      ) : <Image src={"/art/" + art} alt="" width={420} height={210} unoptimized/>}
    </div>
  );
}
