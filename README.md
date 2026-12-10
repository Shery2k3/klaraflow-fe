# UniCore frontend prototype

From this checkout on the prototype branch, run:

    npm ci
    npm run build
    npm run start -- --hostname 127.0.0.1 --port 4317

Open http://127.0.0.1:4317. The image and fonts are bundled. After installing dependencies, the landing and demo only need the local Next.js process.

## Present the demo

1. On the landing, switch between Faculty, Coordinator, and Student in the teaching handoff.
2. Open **Run the demo**. As Faculty, submit the sample leave request and open the Coordinator view.
3. Approve leave. Show the blocked candidate with a timetable clash, then assign an available substitute.
4. Open Student view. Point out the updated lecturer and the same room and time.
5. If time allows, record attendance or publish grades as Faculty, then check Student view. Submit a course rating as Student and open Coordinator view for the aggregate.
6. Use **Reset demo** before the next presentation. Changes are saved in the current browser until reset.

This is a browser-only simulation with fictional data. Role switching is for demonstration. The KlaraFlow prototype is available at /dashboard with its existing mock login.

The demo state and actions live in src/features/unicore/demo-model.ts. These workflows can inform the later Spring contracts. Authentication, role and tenant checks belong in those services.
