import Image from "next/image";
import Link from "next/link";
import { Fragment } from "react";
import { socials } from "@/lib/site";

export default function HomePage() {
  return (
    <div className="plain-home">
      <div className="plain-bio">
        <h1 className="sr-only">Rahul</h1>
        <p>
          I’m a founding engineer at{" "}
          <a href="https://www.straiker.ai/">Straiker</a>, building security for
          AI agents, from kernel-level sensors to ML models.
        </p>
        <p>
          Before that, I was a staff engineer at{" "}
          <a href="https://www.paloaltonetworks.com/">Palo Alto Networks</a>.
        </p>
        <p>
          Off the clock I ride on track, play guitar, lift, and build products
          of my own.
        </p>
        <p>This is where I write down what I’m thinking.</p>
        <p className="plain-links">
          {socials.map((s) => (
            <Fragment key={s.id}>
              <a href={s.href}>{s.label}</a>
              {" / "}
            </Fragment>
          ))}
          {/* the room is heavy, so it only loads when someone goes there */}
          <Link href="/room" prefetch={false}>
            3D room
          </Link>
        </p>
      </div>
      {/* stand-in from the photos already on the site, until there is a portrait */}
      <Image
        className="plain-photo"
        src="/photos/track-337.jpg"
        alt="Rahul on the Panigale V2 S at the Madras International Circuit"
        width={1286}
        height={2000}
        sizes="270px"
        loading="eager"
      />
    </div>
  );
}
