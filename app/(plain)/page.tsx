import Link from "next/link";
import { Fragment } from "react";
import { NewestPosts } from "@/components/blog/NewestPosts";
import { Portrait } from "@/components/plain/Portrait";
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
      <Portrait alt="Portrait of Rahul in ink lines that ripple outward like water" />
      <NewestPosts />
    </div>
  );
}
