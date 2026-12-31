"use client";
import { useRef } from "react";
import { Menu, ArrowUpRight } from "lucide-react";
export default function Header() {
  const menu = useRef<HTMLDetailsElement>(null);
  function close() {
    if (menu.current) menu.current.open = false;
  }
  const links = (
    <>
      {[
        ["Discover Us", "growth"],
        ["Diseases", "topics"],
        ["Consult Care", "care"],
        ["Contact", "contact"],
      ].map(([l, t]) => (
        <a
          key={t}
          href={t === "growth" || t === "topics" ? "#" + t : "#preview"}
        >
          {l}
        </a>
      ))}
    </>
  );
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          close();
          menu.current?.querySelector("summary")?.focus();
        }
      }}
    >
      <a className="brand" href="#home" onClick={close}>
        <img
          src={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/iih.webp`}
          width="216"
          height="217"
          alt="IIH"
        />
        <img
          src={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/ions.webp`}
          width="804"
          height="229"
          alt="Ions India Homeopathy"
        />
      </a>
      <nav>{links}</nav>
      <a className="pill" href="#preview">
        AI Next Gen <ArrowUpRight size={17} />
      </a>
      <details
        ref={menu}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) close();
        }}
      >
        <summary>
          <Menu /> Menu
        </summary>
        <nav onClick={close}>
          {links}
          <a href="#preview">AI Next Gen</a>
        </nav>
      </details>
    </header>
  );
}
