"use client";
import { useRef } from "react";
import { Menu, ArrowUpRight } from "lucide-react";
export default function Header() {
  const menu = useRef<HTMLDetailsElement>(null);
  function close() {
    if (menu.current) menu.current.open = false;
  }
  const chatbot = (
    <button className="pill" type="button" disabled title="Chatbot coming soon">
      AI Next Gen <ArrowUpRight size={17} aria-hidden="true" />
    </button>
  );
  const links = (
    <>
      <a href="#growth">Discover Us</a>
      <a href="#topics">Diseases</a>
      <span aria-disabled="true" title="Consultation booking coming soon">
        Consult Care
      </span>
      <span aria-disabled="true" title="Contact details coming soon">
        Contact
      </span>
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
      {chatbot}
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
          {chatbot}
        </nav>
      </details>
    </header>
  );
}
