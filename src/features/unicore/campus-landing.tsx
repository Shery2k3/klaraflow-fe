"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowDownRight, ArrowRight, ArrowUpRight, AudioLines, Crosshair, GraduationCap, Network, Radio, UsersRound } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { useGSAP } from "@gsap/react";
import "@fontsource-variable/geist";
import { UniCoreMark } from "./mark";
import "./unicore.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const signals = [
  { title: "Faculty", label: "Request leave", description: "A lecturer’s request identifies the class that needs coverage.", icon: UsersRound, x: 100, y: 155 },
  { title: "Coordinator", label: "Arrange coverage", description: "The department checks teaching conflicts before assigning a substitute.", icon: Network, x: 321, y: 74 },
  { title: "Student", label: "Get the update", description: "The class keeps its room and time. Students see who is teaching.", icon: GraduationCap, x: 543, y: 155 },
];

const chapters = [
  { time: "08:12", title: "A lecturer needs leave.", text: "Dr. Ayesha Malik submits a request. Her 10:00 Operating Systems class is flagged for coverage." },
  { time: "08:19", title: "The department finds cover.", text: "The coordinator approves the leave, checks the shortlist for teaching clashes, and assigns an available lecturer." },
  { time: "08:21", title: "The class stays on.", text: "The substitute appears on the student timetable. The room and start time stay the same." },
];

export function CampusLanding() {
  const root = useRef<HTMLElement>(null);
  const distance = useRef({ value: 0 });
  const [signal, setSignal] = useState(0);
  const active = signals[signal];

  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.timeline({ defaults: { ease: "power3.out" } })
        .from("[data-hero-line]", { yPercent: 112, rotate: 3, duration: 1, stagger: 0.12 })
        .from("[data-hero-visual]", { clipPath: "inset(15% 0% 0% 14%)", duration: 1.05 }, 0.08)
        .from("[data-hero-detail]", { y: 15, opacity: 0, stagger: 0.08, duration: 0.55 }, 0.36);
      gsap.fromTo("[data-story-word]", { opacity: 0.24 }, {
        opacity: 1,
        stagger: 0.09,
        ease: "none",
        scrollTrigger: { trigger: "[data-story]", start: "top 79%", end: "top 37%", scrub: true },
      });
    });
    media.add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
      ScrollTrigger.create({
        trigger: "[data-story-pin]",
        endTrigger: "[data-story]",
        pin: true,
        pinSpacing: false,
        start: "top 105px",
        end: "bottom 50%",
      });
      gsap.utils.toArray<HTMLElement>("[data-chapter]").forEach((chapter) => {
        gsap.from(chapter.querySelector("[data-clock]"), {
          x: 38,
          opacity: 0.25,
          ease: "none",
          scrollTrigger: { trigger: chapter, start: "top 88%", end: "top 56%", scrub: true },
        });
      });
    });
    return () => media.revert();
  }, { scope: root });

  useGSAP(() => {
    const cursor = root.current?.querySelector<SVGCircleElement>("[data-cursor]");
    const first = root.current?.querySelector<SVGPathElement>("[data-trace-first]");
    const second = root.current?.querySelector<SVGPathElement>("[data-trace-second]");
    if (!cursor || !first || !second) return;

    const midpoint = first.getTotalLength();
    const target = [0, midpoint, midpoint + second.getTotalLength()][signal];
    const position = distance.current;
    const paint = () => {
      const point = position.value <= midpoint
        ? first.getPointAtLength(position.value)
        : second.getPointAtLength(position.value - midpoint);
      cursor.setAttribute("cx", String(point.x));
      cursor.setAttribute("cy", String(point.y));
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      position.value = target;
      paint();
      return;
    }

    const travel = gsap.to(position, { value: target, duration: 0.58, ease: "power3.inOut", onUpdate: paint, overwrite: true });
    gsap.fromTo("[data-signal-copy]", { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, ease: "power2.out", overwrite: true });
    return () => { travel.kill(); paint(); };
  }, { scope: root, dependencies: [signal] });

  return (
    <main ref={root} className="uc-landing">
      <header className="uc-nav uc-frame">
        <UniCoreMark />
        <nav aria-label="Main navigation">
          <a href="#handoffs">How it works</a>
          <a href="#case-study">The walkthrough</a>
        </nav>
        <Link href="/demo" className="uc-button uc-button-small uc-button-outline">Open campus desk <ArrowUpRight size={16} /></Link>
      </header>

      <section className="uc-hero uc-frame" aria-labelledby="uc-title">
        <div className="uc-hero-text">
          <p className="uc-kicker" data-hero-detail><Radio size={17} /> UNIVERSITY OPERATIONS</p>
          <h1 id="uc-title">
            <span><span data-hero-line>Campus</span></span>
            <span><span data-hero-line>in <em>sync.</em></span></span>
          </h1>
          <p className="uc-hero-deck" data-hero-detail>Faculty, departments and students share one plan when the campus day changes.</p>
          <div className="uc-hero-actions" data-hero-detail>
            <Link className="uc-button uc-button-orange" href="/demo">Run the demo <ArrowUpRight size={20} /></Link>
            <a className="uc-text-link" href="#handoffs"><ArrowDown size={16} /> See the handoff</a>
          </div>
        </div>
        <figure className="uc-campus" data-hero-visual>
          <div className="uc-campus-image">
            <Image src="/unicore/campus.webp" alt="Illustrative aerial view of a university teaching block at blue hour" fill priority sizes="(max-width: 760px) 95vw, 52vw" />
            <div className="uc-campus-grid" aria-hidden="true" />
            <svg viewBox="0 0 650 510" preserveAspectRatio="none" className="uc-campus-overlay" aria-hidden="true">
              <path d="M0 415H116L205 288H358L437 190H650" />
              <circle cx="205" cy="288" r="5" /><circle cx="437" cy="190" r="8" />
              <circle cx="437" cy="190" r="19" className="uc-outer-ring" />
            </svg>
            <span className="uc-camera"><Crosshair size={18} /> CAMPUS MAP</span>
            <span className="uc-map-label">B–204<br /><small>TEACHING BLOCK</small></span>
          </div>
          <figcaption><span><span className="uc-live-dot" /> SIMULATED CAMPUS</span><span>MON 14 DEC / 10:00 PKT</span></figcaption>
        </figure>
      </section>

      <section className="uc-handoffs" id="handoffs" aria-labelledby="uc-handoffs-title">
        <div className="uc-frame">
          <div className="uc-section-top">
            <p className="uc-kicker"><AudioLines size={17} /> THE TEACHING HANDOFF</p>
            <h2 id="uc-handoffs-title">One class.<br /><em>Three perspectives.</em></h2>
            <ArrowDownRight className="uc-section-arrow" aria-hidden="true" />
          </div>
          <div className="uc-signal">
            <div className="uc-signal-display">
              <svg className="uc-signal-map" viewBox="0 0 645 215" aria-hidden="true">
                <path className="uc-signal-grid" d="M20 38H625M20 74H625M20 115H625M20 155H625M20 195H625M100 18V196M210 18V196M321 18V196M432 18V196M543 18V196" />
                <path className="uc-signal-path" d="M39 155H100M543 155H605" />
                <path data-trace-first className="uc-signal-path" d="M100 155C198 155 207 74 321 74" />
                <path data-trace-second className="uc-signal-path" d="M321 74C435 74 446 155 543 155" />
                {signals.map((entry, i) => <circle key={entry.title} cx={entry.x} cy={entry.y} r={i === signal ? 12 : 6} className="uc-signal-node" />)}
                <circle data-cursor cx={signals[0].x} cy={signals[0].y} r="6" className="uc-signal-cursor" />
                <circle cx={active.x} cy={active.y} r="23" className="uc-signal-halo" />
              </svg>
              <div data-signal-copy className="uc-signal-copy" aria-live="polite">
                <p>{active.label}</p><span>{active.description}</span>
              </div>
            </div>
            <div className="uc-signal-controls" aria-label="Pick a campus perspective">
              {signals.map(({ title, label, icon: Icon }, index) => (
                <button type="button" aria-pressed={signal === index} key={title} onClick={() => setSignal(index)}>
                  <Icon size={21} /><span><strong>{title}</strong><small>{label}</small></span><ArrowUpRight size={17} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="uc-story uc-frame" id="case-study" data-story aria-labelledby="uc-story-title">
        <div className="uc-story-heading" data-story-pin>
          <p className="uc-kicker"><Crosshair size={17} /> MONDAY, 14 DECEMBER</p>
          <h2 id="uc-story-title" aria-label="Before the first lecture.">
            {["Before", "the", "first", "lecture."].map((word) => <span key={word} data-story-word aria-hidden="true">{word}{" "}</span>)}
          </h2>
          <p>Operating Systems · Engineering Block B-204</p>
        </div>
        <ol className="uc-chapters">
          {chapters.map((chapter) => (
            <li key={chapter.time} data-chapter>
              <time data-clock>{chapter.time}</time>
              <h3>{chapter.title}</h3>
              <p>{chapter.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <footer className="uc-footer">
        <div className="uc-frame">
          <div className="uc-footer-action">
            <h2>Take the desk<span>.</span></h2>
            <Link className="uc-button" href="/demo">Start the walkthrough <ArrowRight size={21} /></Link>
          </div>
          <div className="uc-footer-bottom"><UniCoreMark /><p>University HR & student management · FYP prototype</p><Link href="/dashboard" prefetch={false}>KlaraFlow prototype <ArrowUpRight size={14} /></Link></div>
        </div>
      </footer>
    </main>
  );
}
