"use client";

import { useEffect, useReducer, useRef, useState, type FormEvent } from "react";
import { ArrowDownRight, ArrowRight, ArrowUpRight, BookOpen, CalendarDays, Check, ClipboardCheck, GraduationCap, MapPin, MessageSquare, Radio, RotateCcw } from "lucide-react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import "@fontsource-variable/geist";
import { applyAction, initialState, roles, session, students, substitutes, type Attendance, type DemoAction, type DemoState, type Panel, type Role } from "./demo-model";
import { UniCoreMark } from "./mark";
import "./unicore.css";

gsap.registerPlugin(useGSAP);

const storageKey = "unicore.campus-desk.v1";

const panels = [
  { id: "coverage", label: "Class coverage", icon: CalendarDays },
  { id: "attendance", label: "Attendance", icon: ClipboardCheck },
  { id: "grades", label: "Grades", icon: GraduationCap },
  { id: "feedback", label: "Course feedback", icon: MessageSquare },
] as const;

const routeSteps = [
  { title: "Leave request", complete: "Submitted", waiting: "Draft" },
  { title: "Department review", complete: "Approved", waiting: "Awaiting approval" },
  { title: "Student timetable", complete: "Updated", waiting: "Awaiting coverage" },
];

const progress = { draft: 0, pending: 1, approved: 2, assigned: 3 };

export function DemoWorkspace() {
  const [state, dispatch] = useReducer(applyAction, initialState);
  const [ready, setReady] = useState(false);
  const [role, setRole] = useState<Role>("faculty");
  const [panel, setPanel] = useState<Panel>("coverage");
  const [notice, setNotice] = useState("");
  const root = useRef<HTMLElement>(null);
  const step = progress[state.leave];

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) dispatch({ type: "load", state: JSON.parse(saved) as DemoState });
    } catch {
      // Session state remains usable if browser storage is restricted.
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      // Browser storage is optional.
    }
  }, [ready, state]);

  useGSAP(() => {
    if (!ready || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo("[data-desk-pulse]", { x: -58, opacity: 0 }, { x: 0, opacity: 1, duration: 0.52, ease: "power3.out" });
    gsap.from("[data-route-update]", { y: 8, opacity: 0.25, duration: 0.35, ease: "power2.out" });
  }, { scope: root, dependencies: [ready, step, role, panel], revertOnUpdate: true });

  function perform(action: DemoAction, message: string) {
    dispatch(action);
    setNotice(message);
  }

  function switchRole(nextRole: Role) {
    setRole(nextRole);
    setNotice("");
  }

  function reset() {
    dispatch({ type: "reset" });
    setRole("faculty");
    setPanel("coverage");
    setNotice("Demo reset. You are back at the first step.");
  }

  return (
    <main ref={root} className="uc-desk">
      <header className="uc-desk-header">
        <div className="uc-desk-identity"><UniCoreMark /><span>Campus desk</span></div>
        <div className="uc-desk-tools"><span><Radio size={15} /> Local simulation</span><button onClick={reset} type="button"><RotateCcw size={15} /> Reset demo</button></div>
      </header>

      <div className="uc-desk-wrap">
        <aside className="uc-desk-side" aria-label="Demo navigation">
          <div className="uc-desk-side-top">
            <p className="uc-kicker">VIEW AS</p>
            <div className="uc-role-picker" aria-label="Switch demo role">
              {(Object.keys(roles) as Role[]).map((key) => (
                <button key={key} aria-pressed={role === key} onClick={() => switchRole(key)} type="button">
                  <span className="uc-avatar" aria-hidden="true">{roles[key].initials}</span><span><strong>{roles[key].title}</strong><small>{roles[key].name}</small></span>{role === key && <ArrowUpRight size={15} aria-hidden="true" />}
                </button>
              ))}
            </div>
          </div>
          <nav className="uc-desk-nav" aria-label="Campus desk sections">
            {panels.map(({ id, label, icon: Icon }) => (
              <button type="button" key={id} aria-current={panel === id ? "page" : undefined} onClick={() => { setPanel(id); setNotice(""); }}>
                <Icon size={18} /> {label}
              </button>
            ))}
          </nav>
          <div className="uc-side-course"><BookOpen size={16} /><span>{session.code} / {session.section}<small>{session.course}</small></span></div>
        </aside>

        <div className="uc-desk-content">
          <div className="uc-desk-title">
            <div><p className="uc-kicker">SCHOOL OF COMPUTING</p><h1>{panels.find((item) => item.id === panel)?.label}<em>.</em></h1></div>
            <div><CalendarDays size={17} /> Mon, 14 Dec 2026</div>
          </div>

          {panel === "coverage" && (
            <>
              <section className="uc-route" aria-label="Teaching handoff progress">
                <div className="uc-route-head"><span><Radio size={16} /> TEACHING HANDOFF</span><span>{session.code} / {session.section}</span></div>
                <ol>
                  {routeSteps.map((item, index) => (
                    <li key={item.title} className={index < step ? "uc-route-done" : ""} aria-current={index === step ? "step" : undefined}>
                      <span className="uc-route-node">{index < step ? <Check size={13} /> : index + 1}</span>
                      <span><strong>{item.title}</strong><small>{index < step ? item.complete : item.waiting}</small></span>
                    </li>
                  ))}
                </ol>
                <div className="uc-route-meter" aria-hidden="true"><div style={{ width: [3, 34, 67, 100][step] + "%" }}><i data-desk-pulse /></div></div>
              </section>
              <div className="uc-desk-grid">
                <CoverageAction state={state} role={role} perform={perform} switchRole={switchRole} />
                <Timetable state={state} role={role} />
              </div>
            </>
          )}
          {panel === "attendance" && <AttendancePanel role={role} saved={state.attendance} perform={perform} key={role} />}
          {panel === "grades" && <GradesPanel role={role} saved={state.grades} perform={perform} key={role} />}
          {panel === "feedback" && <FeedbackPanel role={role} score={state.feedback} perform={perform} />}
          <p className="uc-notice" role="status">{notice}</p>
        </div>
      </div>
    </main>
  );
}

type Perform = (action: DemoAction, message: string) => void;

function CoverageAction({ state, role, perform, switchRole }: {
  state: DemoState;
  role: Role;
  perform: Perform;
  switchRole: (role: Role) => void;
}) {
  const [choice, setChoice] = useState("");
  const substitute = substitutes.find((person) => person.id === state.substituteId);
  let heading: string;
  let content: React.ReactNode;

  if (role === "student") {
    heading = substitute ? "Your class is confirmed" : "Your class schedule";
    content = <p>{substitute ? substitute.name + " will teach this session. The original room and start time still apply." : "Your published timetable still shows the original lecturer. Confirmed changes appear here."}</p>;
  } else if (state.leave === "assigned") {
    heading = "Coverage confirmed";
    content = <><p>{substitute?.name} is assigned to {session.code}. The student timetable has been updated.</p><button type="button" className="uc-button uc-button-orange" onClick={() => switchRole("student")}>Open student view <ArrowRight size={17} /></button></>;
  } else if (role === "faculty") {
    heading = state.leave === "draft" ? "Request teaching leave" : "Request sent to the department";
    content = state.leave === "draft"
      ? <><p>Submit the sample leave request for Dr. Malik. The department will see the affected class and its teaching slot.</p><dl className="uc-desk-facts"><div><dt>Leave reason</dt><dd>Research conference</dd></div><div><dt>Requested date</dt><dd>{session.date}</dd></div></dl><button type="button" className="uc-button uc-button-orange" onClick={() => perform({ type: "request-leave" }, "Leave request sent to the coordinator.")}>Submit leave request <ArrowRight size={17} /></button></>
      : <><p>The department can review the request and arrange coverage for Operating Systems.</p><button type="button" className="uc-button uc-button-orange" onClick={() => switchRole("coordinator")}>Open coordinator view <ArrowRight size={17} /></button></>;
  } else if (state.leave === "draft") {
    heading = "Awaiting a request";
    content = <><p>The coordinator queue is empty. Submit the sample leave request from the faculty view.</p><button type="button" className="uc-button uc-button-outline" onClick={() => switchRole("faculty")}>Open faculty view <ArrowRight size={17} /></button></>;
  } else if (state.leave === "pending") {
    heading = "Review faculty leave";
    content = <><p>{session.lecturer} will be at a research conference. Approving the request opens the coverage shortlist.</p><button type="button" className="uc-button uc-button-orange" onClick={() => perform({ type: "approve-leave" }, "Leave approved. Choose an available substitute.")}>Approve leave <ArrowRight size={17} /></button></>;
  } else {
    heading = "Assign a substitute";
    content = <>
      <fieldset className="uc-candidates"><legend>Systems faculty · {session.time}</legend>
        {substitutes.map((person) => (
          <label key={person.id}><input type="radio" name="substitute" value={person.id} checked={choice === person.id} onChange={() => setChoice(person.id)} disabled={!person.available} />
            <span className="uc-avatar" aria-hidden="true">{person.initials}</span>
            <span><strong>{person.name}</strong><small>{person.detail}</small></span>
          </label>
        ))}
      </fieldset>
      <button type="button" className="uc-button uc-button-orange" disabled={!choice} onClick={() => perform({ type: "assign", id: choice }, "Substitute assigned. Student timetable updated.")}>Assign & update timetable <ArrowRight size={17} /></button>
    </>;
  }

  return <section className="uc-work-panel" aria-label="Current action">
    <p className="uc-kicker"><ArrowDownRight size={15} /> {roles[role].title.toUpperCase()} VIEW</p>
    <h2>{heading}</h2>{content}
  </section>;
}

function Timetable({ state, role }: { state: DemoState; role: Role }) {
  const substitute = substitutes.find((person) => person.id === state.substituteId);
  const needsCover = role !== "student" && (state.leave === "pending" || state.leave === "approved");
  return <section className="uc-work-panel uc-timetable" aria-label="Timetable preview">
    <p className="uc-kicker"><CalendarDays size={15} /> {role === "student" ? "YOUR TIMETABLE" : "TIMETABLE PREVIEW"}</p>
    <div className="uc-session" data-route-update>
      <div className="uc-session-time"><span>{session.date}</span><strong>{session.time}</strong></div>
      <h2>{session.course}</h2>
      <p>{session.code} · {session.section}</p>
      <dl><div><dt><MapPin size={15} /> Location</dt><dd>{session.room}</dd></div><div><dt>Lecturer</dt><dd>{substitute?.name ?? session.lecturer}</dd></div></dl>
      <span className="uc-session-status" data-covered={!!substitute}><i />{substitute ? "Substitute confirmed" : needsCover ? "Coverage needed" : "Scheduled"}</span>
    </div>
  </section>;
}

function AttendancePanel({ role, saved, perform }: { role: Role; saved: DemoState["attendance"]; perform: Perform }) {
  const [records, setRecords] = useState(saved);
  return <section className="uc-work-panel uc-academic-panel">
    <p className="uc-kicker">{session.code} / {session.section}</p>
    <h2>Attendance register</h2>
    <p>{session.course} · {session.date}</p>
    {role === "student" ? <dl className="uc-desk-facts"><div><dt>Your attendance</dt><dd className="uc-result">{saved.s01 ?? "Awaiting attendance"}</dd></div></dl>
      : <form onSubmit={(event) => { event.preventDefault(); perform({ type: "save-attendance", records }, "Attendance saved. Students can see their own record."); }}>
        <div className="uc-register">
          {students.map((student) => <label key={student.id}><span><strong>{student.name}</strong><small>{student.roll}</small></span>
            <select required aria-label={"Attendance for " + student.name} value={records[student.id] ?? ""} onChange={(event) => setRecords({ ...records, [student.id]: event.target.value as Attendance })}>
              <option value="" disabled>Select status</option><option value="present">Present</option><option value="absent">Absent</option><option value="late">Late</option>
            </select></label>)}
        </div>
        <button type="submit" className="uc-button uc-button-orange">Save attendance <Check size={17} /></button>
      </form>}
  </section>;
}

function GradesPanel({ role, saved, perform }: { role: Role; saved: DemoState["grades"]; perform: Perform }) {
  function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const records = Object.fromEntries(students.map((student) => [student.id, Number(fields.get(student.id))]));
    perform({ type: "publish-grades", records }, "Grades published. Students can see their own score.");
  }

  return <section className="uc-work-panel uc-academic-panel">
    <p className="uc-kicker">{session.code} / {session.section}</p>
    <h2>Systems quiz</h2><p>Quiz 02 · 20 possible marks</p>
    {role === "student" ? <dl className="uc-desk-facts"><div><dt>Your mark</dt><dd>{saved.s01 === undefined ? "Awaiting publication" : saved.s01 + " / 20"}</dd></div></dl>
      : <form onSubmit={publish}>
        <div className="uc-register">
          {students.map((student) => <label key={student.id}><span><strong>{student.name}</strong><small>{student.roll}</small></span>
            <input required aria-label={"Grade for " + student.name} type="number" min={0} max={20} defaultValue={saved[student.id]} name={student.id} placeholder="0–20" />
          </label>)}
        </div><button type="submit" className="uc-button uc-button-orange">Publish grades <ArrowRight size={17} /></button>
      </form>}
  </section>;
}

function FeedbackPanel({ role, score, perform }: { role: Role; score: number | null; perform: Perform }) {
  const [selection, setSelection] = useState(0);
  const responses = score === null ? 12 : 13;
  const average = ((50 + (score ?? 0)) / responses).toFixed(2);
  return <section className="uc-work-panel uc-academic-panel">
    <p className="uc-kicker">QUALITY ENHANCEMENT CELL</p><h2>Course feedback</h2>
    {role === "student"
      ? <><p>How clear was the instruction in Operating Systems?</p>
        {score !== null ? <p className="uc-feedback-received"><Check size={18} /> Your anonymous response was recorded.</p>
          : <form onSubmit={(event) => { event.preventDefault(); perform({ type: "submit-feedback", score: selection }, "Anonymous feedback submitted."); }}>
            <fieldset className="uc-score"><legend>Rating from 1 (unclear) to 5 (very clear)</legend>
              {[1, 2, 3, 4, 5].map((value) => <label key={value}><input type="radio" name="feedback" value={value} checked={selection === value} onChange={() => setSelection(value)} /><span>{value}</span></label>)}
            </fieldset><button type="submit" className="uc-button uc-button-orange" disabled={!selection}>Submit feedback <ArrowRight size={17} /></button>
          </form>}
      </>
      : <><p>Operating Systems · Section B. Only aggregate results are shown.</p><dl className="uc-desk-facts"><div><dt>Average clarity</dt><dd>{average} / 5</dd></div><div><dt>Responses</dt><dd>{responses}</dd></div></dl></>}
  </section>;
}
