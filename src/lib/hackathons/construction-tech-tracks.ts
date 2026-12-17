import type { Track } from "./types";

// Source of truth: "CONSTRTECH HACKATHON 2026 — Phone-Only Edition" rulebook.
// Every requirement, mark, bonus and deliverable below is transcribed from that rulebook.
// Do not invent or alter scoring/requirements — only fix formatting.

export const SCORING_BREAKDOWN = [
  {
    criterion: "Requirements Completeness",
    marks: 50,
    description:
      "Each requirement (R-id) is worth 3–12 marks. A hard-coded or mocked claim earns 0 — only working code counts.",
  },
  {
    criterion: "Presentation & Demo",
    marks: 50,
    description:
      "3-slide pitch + video ≤ 7 min + live demo. Judges must understand the problem in ≤ 90 seconds.",
  },
  {
    criterion: "Real-world Implementation & Feasibility",
    marks: 50,
    description:
      "Would a PM, engineer, or worker install this with only a phone on Day 1 of the next project? Must work offline and cheaply. Field-trial videos prove real-environment execution (20+ pts of this score is the field video).",
  },
  {
    criterion: "Innovation & Disruption",
    marks: 50,
    description:
      "A novel fusion of phone sensors (e.g. IMU + camera + barometer = scaffold-instability detector) is rewarded over simple API-calling. Re-skinning an existing SaaS scores low.",
  },
];

export const STANDARD_DELIVERABLES = (extra?: { video?: string; field?: string; demo?: string; github?: string }) => [
  { item: "Video Demo", format: extra?.video ?? "≤ 7 min, YouTube/Vimeo unlisted link. Must open with the phone alone on a table (no external hardware)." },
  { item: "Field Trial Videos", format: extra?.field ?? "Minimum two outdoor / real-environment clips (≥ 60 s each), filmed while the app is running." },
  { item: "Demo Link", format: extra?.demo ?? "Android APK download link (installed on the reviewer's own phone) or a mobile-optimised web app URL." },
  { item: "GitHub", format: extra?.github ?? "Clean repo, working build instructions, README with permissions and model licenses, .gitignore hides Firebase keys." },
  { item: "Pitch Deck", format: "3-slide PDF (Problem → Solution → Field-Proof & Impact)." },
  { item: "Technical Brief", format: "2-page PDF: architecture diagram, phone-sensor map, tech stack, limitations, PRIVACY.md." },
];

const PRIVACY_NOTE =
  "Any human face captured in a field video must be consented or blurred. A PRIVACY.md file is required in every repository.";

export const CONSTRUCTION_TECH_TRACKS: Track[] = [
  {
    id: "track-1",
    slug: "site-safety-sentinel",
    title: "Site Safety Sentinel",
    emoji: "🦺",
    shortDescription:
      "Turn a single phone into the site's only safety node — PPE detection, fall detection, exclusion-zone alerts, scaffold-tilt sensing, and voice safety logging.",
    problemStatement:
      "Construction sites kill workers through falls, \"struck-by\" events, scaffold collapses, and silent scaffold tilt. A single safety officer cannot watch 80 people 8 hours a day. Wearables fail because they are extra devices. A team with a phone needs to turn the phone into the only safety node: detect PPE violations with CameraX + TFLite, warn when the phone's own accelerometer registers a fall, use the phone speaker to announce when camera + compass + GPS detect a worker inside an exclusion zone, and score daily risk from the phone's mic (hearing equipment noise) and barometer (air-pressure change = approaching storm) — with no extra sensor.",
    requirements: [
      { id: "R1.1", title: "On-device PPE detection", marks: 10, description: "CameraX feed + TensorFlow-Lite / ML Kit object-detection model (YOLOv8 or MediaPipe ObjectDetector fine-tuned) running on-device at ≥ 10 FPS at 640×480. Detects 5 PPE items (helmet, hi-vis, boots, goggles, harness). Each violation draws a bounding box + red text label on screen, demoed live through the phone's back camera on a partner." },
      { id: "R1.2", title: "Fall / impact detection via accelerometer", marks: 9, description: "Phone worn in an armband or lanyard. A TYPE_LINEAR_ACCELERATION / TYPE_ACCELEROMETER filter computes RMS > 2.5g spike + orientation change > 45° from vertical + no re-upright in ~25s → triggers on-screen + vibration + TTS/audio alert, logs to an in-app dashboard showing the last 3 events. Calibrated so normal walking/running does not trigger it." },
      { id: "R1.3", title: "Exclusion-zone proximity (two phones, no BLE hardware)", marks: 8, description: "Phone A = the worker, Phone B = the equipment. Both share Fused Location or ARCore world-tracking pose on a known site coordinate map. When distance ≤ 2m, both phones buzz + TTS: \"Move away from excavator.\" GPS is replaced by ARCore AugmentedFrame pose when indoors." },
      { id: "R1.4", title: "Scaffold / platform tilt check (no external sensor)", marks: 8, description: "Phone (on a lanyard) is laid on the scaffold deck or a real plank/rebar stack. Gravity + gyroscope are filtered (Kalman / complementary). Tilt > 3° sustained 5s triggers a \"Scaffold instability – zone 3\" push alert. Demoed on a tilted phone against a stack of books." },
      { id: "R1.5", title: "Voice-activated safety log + offline sync", marks: 7, description: "Worker speaks \"missing helmet, bay 2\" over headset mic → SpeechRecognizer (offline model where available) → writes a row → syncs to the supervisor phone over WebSocket / Firebase Firestore once connectivity returns. Must still log while in airplane mode." },
      { id: "R1.6", title: "Privacy-by-design", marks: 4, description: "Faces are never stored — only a bounding box + hashed on-device ID. A \"blur-mode\" toggle uses CameraX + ML Kit FaceMesh to mosaic any saved frame. PRIVACY.md shipped with the repo." },
      { id: "NFR", title: "Non-functional requirements", marks: 4, description: "≥ 15 FPS, < 250MB RAM, alert latency < 1.5s, works on Android 10 mid-range hardware, offline-first." },
    ],
    expectedOutcomes: [
      "Field video shows a partner wearing no helmet → on-screen detection → helmet worn → box disappears → green \"OK\" (live on phone, not emulator).",
      "Same or a different video shows a partner falling from a step; the armband accelerometer triggers a red alert + beep.",
      "A third video shows two phones walked around a lot/stairwell until within 2m: both buzz.",
      "Phone placed on the edge of an upturned box (simulating a wobbling plank) triggers the tilt alarm.",
      "A supervisor phone shows a map with red violation pins after airplane-mode logging resumes.",
    ],
    deliverables: STANDARD_DELIVERABLES({
      field: "Three ≥ 60s outdoor clips covering the fall, exclusion-zone, and tilt scenarios above.",
    }),
    scoringBreakdown: SCORING_BREAKDOWN,
    bonus:
      "Fuse the phone microphone with on-device YamNet audio classification: if the phone hears a jackhammer and the worker's PPE 'earplug' class is missing, trigger \"Ear protection required.\" No extra microphone hardware needed.",
    technologies: ["Kotlin / Flutter", "CameraX", "TensorFlow Lite (GPU delegate)", "Google ML Kit", "ARCore", "Fused Location Provider", "SpeechRecognizer", "Room DB", "Firebase Firestore"],
    dataSources: "OSHA incident CSV (public), PPE-COCO construction image set.",
    fieldTrialRequirements: [
      "PPE detection demoed live on a real partner, not a recording.",
      "Fall detection demoed with a real armband-worn phone.",
      "Two-phone exclusion-zone test walked in a real outdoor space.",
      "Tilt sensor demoed on a real tilted surface.",
    ],
    privacyRequirements: PRIVACY_NOTE,
    status: "PUBLISHED",
    maxScore: 200,
  },
  {
    id: "track-2",
    slug: "greenbuild-challenge",
    title: "GreenBuild Challenge",
    emoji: "🌱",
    shortDescription:
      "Scan a material, see its embodied carbon instantly, swap for a lower-carbon alternative, log waste, and export a Net-Zero Material Passport — all from a phone at lunch break.",
    problemStatement:
      "A site engineer receives a delivery of cement bags, a steel beam with an EPD QR sticker, or a bucket of fly-ash and wants to know the embodied carbon impact of that purchase on the spot. Paper EPDs, spreadsheets, and desktop LCA tools are too heavy. With only a phone, a worker should photograph or scan a material sticker, look up its carbon factor from an offline SQLite dataset, swap in lower-carbon alternatives, log waste in kg, see a running carbon-budget bar, and generate a \"Net-Zero Material Passport\" PDF — all during lunch break with no laptop.",
    requirements: [
      { id: "R2.1", title: "Barcode / QR / photo material lookup", marks: 10, description: "Aim the camera at a QR on a bag, scan a 1D barcode, or use \"Identify with camera\" (ML Kit BarcodeScanner / ObjectDetector or TFLite MobileNet classifier) to resolve material type + carbon factor from an offline SQLite EPD database (~500 entries), showing kgCO2e per kg. NFC optional only if the phone already supports it." },
      { id: "R2.2", title: "Real-time embodied carbon calculator", marks: 8, description: "User enters quantities (m³ of concrete, t of rebar, m² of insulation); the kgCO2e total updates every keystroke. A budget bar compares the project to ISO 14064 / GRIHA / LEED caps with a color-coded traffic light." },
      { id: "R2.3", title: "Swap-for-lower-carbon recommender", marks: 8, description: "Each material has a \"swaps\" tab listing 3 alternatives (GGBS concrete, LC3 cement, CLT timber, etc.) showing CO2 delta %, cost delta %, strength delta % from the SQLite table, e.g. \"swap to 50% GGBS → -35% CO2, +12% cost\"." },
      { id: "R2.4", title: "Waste logging with photo proof", marks: 6, description: "Photograph a pile of off-cuts or a broken panel; TFLite segmentation (DeepLabV3 or MediaPipe image_segmentation adapted) identifies it as scrap; the worker enters estimated kg and the app deducts it from a waste budget, showing predicted saved CO2." },
      { id: "R2.5", title: "Water & dust proxy", marks: 4, description: "A form captures curing method / dust suppression used and estimates m³/PM. A barometric pressure drop feeds a \"rain risk → outdoor curing delay\" warning." },
      { id: "R2.6", title: "Material Passport PDF export", marks: 4, description: "One button generates a PDF (PdfDocument / Android PrintManager, no backend server) with project name, material list, per-line kgCO2e, alternatives used, scanned photo, and signature." },
      { id: "R2.7", title: "Offline-first architecture", marks: 4, description: "After the first EPD-db sync (or bundled), the app runs entirely in airplane mode — no network required for any core flow." },
    ],
    expectedOutcomes: [
      "Video starts with a paper QR on a real bag of cement → tap scan → carbon number fills instantly.",
      "User enters \"8 m³ OPC C30\" → calculator shows 2.4t CO2e → swap to GGBS 50% → new 1.56t CO2e shown instantly.",
      "A real off-cut is photographed, 25kg logged, and the waste-saved bar moves.",
      "A passport PDF opens inside the same phone's file viewer.",
      "The whole demo runs for 5 seconds visibly in airplane mode.",
    ],
    deliverables: STANDARD_DELIVERABLES({
      field: "(a) Scan a real printed QR on cement/sand/box outdoors. (b) Photograph and log a real off-cut/scrap piece outdoors. Both must show GPS EXIF or live camera preview.",
    }),
    scoringBreakdown: SCORING_BREAKDOWN,
    bonus:
      "Circular passport via phone NFC (if equipped): tap a printed sticker carrying a phone-generated ID via NfcAdapter → the passport shows on the worker's phone including a \"return-by\" date. No tags are added to the environment.",
    technologies: ["Kotlin / Java or Flutter", "Room", "ML Kit", "CameraX", "TFLite", "PdfDocument", "TYPE_BAROMETRIC_PRESSURE"],
    dataSources: "ICE 2.0 factor CSV (bundled), EPD PDF→CSV, waste factors CSV, local weather API, OSM.",
    fieldTrialRequirements: [
      "Real material scan outdoors with a printed QR.",
      "Real waste off-cut photographed and logged outdoors.",
    ],
    privacyRequirements: PRIVACY_NOTE,
    status: "PUBLISHED",
    maxScore: 200,
  },
  {
    id: "track-3",
    slug: "digital-twin-construction-site",
    title: "Digital Twin Construction Site",
    emoji: "🪞",
    shortDescription:
      "Phone-captured photogrammetry, IFC-lite viewer, QR-based progress tagging, ARCore overlays, and a what-if scenario engine — the phone is the twin's interface.",
    problemStatement:
      "A site twin needs a model + telemetry + scenario engine. Without a drone and without desktop BIM viewers, the team must turn the phone into the capture, visualisation, and simulation device: take a set of photos walking around a model / building / room to reconstruct a point cloud or mesh (photogrammetry may run on a laptop, but the phone app ingests and displays the mesh); all field interactions — progress toggle, scenario selection, AR overlay — happen on the phone. A twin that only works on desktop cannot be judged as a twin; the phone app is the interface.",
    requirements: [
      { id: "R3.1", title: "Phone capture photogrammetry", marks: 9, description: "Walk around the site model / a real structure recording a circular video or 25+ photos; GPS + gravity sensor provide camera orientation via SensorManager / ARCore. Photos may be stitched with Meshroom/COLMAP on any computer, but the phone viewer loads the resulting .obj/.pts/.glb. ARCore depth is an accepted alternative." },
      { id: "R3.2", title: "IFC-lite ingestion on the phone", marks: 8, description: "Use ifcopenshell (or a small server) to translate IFC to simple JSON meshes delivered to the Flutter/Kotlin 3D viewer (three.js in a WebView, or Filament/FBX); the model rotates on the phone screen." },
      { id: "R3.3", title: "Live progress tagging via camera & QR", marks: 8, description: "Scan a printed QR on a pillar; the scan opens the twin and the user toggles \"poured / not poured / late\"; status propagates over WebSocket / Firebase in real time and the twin color-codes the corresponding column." },
      { id: "R3.4", title: "ARCore overlay: \"what should be here right now?\"", marks: 8, description: "Using ARCore AugmentedImage / Geospatial API, project the BIM slab outline onto the live camera view with a red/green fit check; judges can see both the real wall and the overlay simultaneously." },
      { id: "R3.5", title: "Scenario \"what-if\" engine", marks: 8, description: "Pick one of three scenarios (48h rain delay / steel 3wk late / crane moved); a CP-SAT solver (or server) recomputes the completion date; Gantt bars animate and the predicted date delta is shown in large text on the twin screen." },
      { id: "R3.6", title: "Phone-native weather-risk telemetry", marks: 4, description: "Combine battery temperature, barometric pressure, GPS altitude, and Fused Location speed with an OpenWeatherMap lookup into a \"weather risk index\" shown live in a corner widget — no external sensor used." },
      { id: "R3.7", title: "Multi-user sync", marks: 3, description: "Two team phones open the twin; a status change on one appears on the other within ≤ 3s over Firebase / socket.io." },
    ],
    expectedOutcomes: [
      "The 3D mesh rotates in the app, loaded from a real photogrammetric result.",
      "Tapping a real QR on a pillar marks a column red; a partner's phone turns the same column red over the web.",
      "A phone pointed at a real wall shows a BIM rebar overlay via ARCore, wall visible behind it.",
      "Tapping the \"rain\" card changes the project date live on the phone screen.",
      "Phone altitude + pressure feed an offline \"rain risk\" widget.",
    ],
    deliverables: STANDARD_DELIVERABLES({
      video: "≤ 7 min: walk-around capture → 3D viewer → AR overlay → scenario. Mesh compute may run on a computer; the transfer to the phone viewer must be shown.",
      field: "(a) Real walk-around of a parking lot / site perimeter with the phone. (b) ARCore demo on a real wall/door.",
      github: "ifc_importer/, mesh_viewer/, arcore_app/, scenario_solver/, README explaining the PC-side mesh conversion (COLMAP / Open3D) feeding the phone viewer.",
    }),
    scoringBreakdown: SCORING_BREAKDOWN,
    bonus:
      "\"Time-lapse twin\": a 10-second phone video per day of the same real site corner; a TFLite image-similarity pixel-diff per day auto-generates a Gantt deviation line per façade element.",
    technologies: ["ARCore", "Kotlin/Flutter + Filament or three.js in WebView", "Firebase / socket.io", "Room", "SensorManager", "Fused Location", "COLMAP / Open3D (PC-side mesh export)"],
    dataSources: "IFC test files, mesh .obj files, ARCore tracking images / spatial anchors.",
    fieldTrialRequirements: [
      "Real walk-around capture of an outdoor site/perimeter.",
      "ARCore overlay demoed on a real wall or door.",
    ],
    privacyRequirements: PRIVACY_NOTE,
    status: "PUBLISHED",
    maxScore: 200,
  },
  {
    id: "track-4",
    slug: "autonomous-site-inspection",
    title: "Autonomous Site Inspection",
    emoji: "🤖",
    shortDescription:
      "Phone-video walkthroughs, on-device defect detection with severity measurement, design-deviation checks, and auto-generated QA PDF reports — no drones.",
    problemStatement:
      "No drone means no aerial photogrammetry? Wrong — a phone video walked around a site or stairwell gives a dense camera path; the phone's gravity/linear-acceleration sensors plus ARCore provide per-frame pose. A lightweight structure-from-motion result can be pre-generated on a laptop or free Colab server, but the defect-detection model and reporting must run on-device so a worker standing by the slab can tap the screen and see cracks immediately. The team captures the actual video with a phone and the phone is the worker's capture and detection interface — a real drone is not allowed.",
    requirements: [
      { id: "R4.1", title: "Phone-video capture protocol", marks: 8, description: "Record a 40–60s video walking around the structure with camera + GPS metadata + ARCore pose stored per keyframe (CSV/SQLite); at least 110 geotagged key-frames extracted, fully on the phone." },
      { id: "R4.2", title: "BIM / 3D reference on phone", marks: 4, description: "Load a simple pre-converted .glb/.obj into a three.js-in-WebView viewer that rotates on the phone." },
      { id: "R4.3", title: "On-device defect detection", marks: 10, description: "A TFLite model (EfficientNet-seg or YOLOv8n) running on the phone classifies 3 defect classes: concrete crack (measured in mm), rebar spacing (mm), and honeycombing/missing cover — drawing boxes/masks with a severity label from an on-screen ruler, on live phone-captured frames." },
      { id: "R4.4", title: "Deviation vs. design (phone-side check)", marks: 8, description: "Selecting an element (e.g. \"column 5B\") loads the designed rebar spacing from a JSON DB, compares it to the live-detected spacing, and outputs the error in mm with pass/warn/fail color-coding alongside the real photo." },
      { id: "R4.5", title: "Automated QA PDF report on phone", marks: 8, description: "Tapping \"Generate report\" (PdfDocument / PrintManager) produces a PDF with date, GPS location, defect count, severity table, defect photo thumbnails, and a QR stamp containing project + timestamp — all generated on-phone." },
      { id: "R4.6", title: "Ticketing (phone to mock API)", marks: 4, description: "Each failure posts a simulated ticket over Retrofit + OkHttp to a small Firebase/Supabase/mock server; a supervisor sees it via a web panel, and the creation is triggered from the phone." },
      { id: "R4.7", title: "Offline defect model", marks: 3, description: "The defect model runs without network; in airplane mode the defect report is still produced offline, and the ticket syncs once connectivity returns." },
    ],
    expectedOutcomes: [
      "Video opens with a phone recording a real walk-around of a cracked wall or mis-aligned formwork.",
      "Live TFLite bounding box shows e.g. \"1.2mm crack\" on the phone screen inside a real room/gallery.",
      "Selecting an element in the 3D/AR viewer shows e.g. \"error 14mm\".",
      "A PDF export opens inside a PDF viewer on the same phone.",
      "A second reviewer sees the uploaded ticket.",
    ],
    deliverables: STANDARD_DELIVERABLES({
      field: "(a) Walking a phone around the outside of a real building to produce a defect video. (b) Inspecting a real crack/misalignment/mis-placed rebar with the phone detecting it live.",
      github: "capture_app/, defect_model.tflite, compare_engine/, pdf/, ticketing/, README explaining the PC-side 3D pipeline and noting the phone is the operator.",
    }),
    scoringBreakdown: SCORING_BREAKDOWN,
    bonus:
      "\"Continuous scan mode\": swipe the phone slowly over the floor like a scanner; on-device pose + depth (ARCore Depth API on supported devices) builds a per-square-metre severity heat-map, exportable as a severity CSV.",
    technologies: ["TFLite (GPU delegate)", "ARCore", "CameraX", "Kotlin", "Retrofit", "Room", "PdfDocument"],
    dataSources: "Mobile crack dataset (Kaggle), 3D reference .obj, designed rebar spacing JSON.",
    fieldTrialRequirements: [
      "Real outdoor walk-around video producing a defect capture.",
      "Live on-phone detection of a real crack, misalignment, or mis-placed rebar.",
    ],
    privacyRequirements: PRIVACY_NOTE,
    status: "PUBLISHED",
    maxScore: 200,
  },
  {
    id: "track-5",
    slug: "smart-material-logistics-optimizer",
    title: "Smart Material & Logistics Optimizer",
    emoji: "📦",
    shortDescription:
      "A mobile logistics control tower: predictive ordering, QR check-ins, readiness gates, dynamic slot assignment, live truck tracking, and KPI dashboards — no RFID or beacons.",
    problemStatement:
      "On a congested site, a mixer arrives too early, trucks queue, and lay-down areas overflow. With only the phone's camera, GPS, barometer, and notifications, the team must build a mobile logistics control tower: forecast when a batch should leave the supplier; plan truck-arrival windows by checking the site's phone-reported readiness; track high-value materials by scanning the QR sticker on the delivery label plus the phone's location updates every 30 seconds; and use the phone's notification + map as the routing and alert surface. No RFID, no hardware, no beacons.",
    requirements: [
      { id: "R5.1", title: "Predictive material schedule on phone", marks: 8, description: "Given a task list loaded from an in-app JSON/CSV schedule (e.g. \"Pour slab Level 2 — day 45\"), a lead-time database computes \"order cement on Day 38\" and shows it in an in-app calendar with a local reminder (AlarmManager)." },
      { id: "R5.2", title: "QR / barcode material check-in", marks: 10, description: "The driver scans a QR on the waybill (ML Kit BarcodeScanner) → status updates to \"delivered to Zone 5, GPS (lat, lon)\" on the web panel/Firebase; the worker confirms or rejects, triggering \"site not ready\" if a readiness checkbox is unticked." },
      { id: "R5.3", title: "On-site readiness gate", marks: 6, description: "Before a truck is dispatched, the site engineer marks formwork-done / rebar-inspected flags on the phone; the app blocks dispatch on the driver's screen (status turns amber) until flags are set." },
      { id: "R5.4", title: "Dynamic slot assignment (solver)", marks: 8, description: "Load 6 pending deliveries with truck GPS + site laydown capacity; solve with OR-Tools / CP-SAT (server-side allowed, phone just receives the plan) and push a time-slot schedule to the driver's phone with an in-app map." },
      { id: "R5.5", title: "Live truck tracking on phone map", marks: 6, description: "The driver's phone location is polled via FusedLocationProvider (start/arrival taps, no background service); a map on the supervisor's phone shows the truck moving." },
      { id: "R5.6", title: "Cost / wait-time KPI dashboard", marks: 3, description: "The phone view shows KPIs such as \"Idle labor hours saved this week: 32h; truck queue reduced 48% vs last week\" with a simple bar/pie chart." },
      { id: "R5.7", title: "Full offline mode", marks: 3, description: "The QR scanner works without internet; location and check-in events queue to Firestore once connectivity returns." },
    ],
    expectedOutcomes: [
      "A paper waybill with a QR is scanned on a street or workshop and the \"Delivered\" stamp pops up.",
      "The engineer taps \"not ready\" and the driver's screen shows a red block.",
      "A map on the phone shows 2 moving blue-dot trucks driven from their real GPS.",
      "\"Save 3.5h vs last week\" is shown on the KPI dashboard.",
      "A QR scan in airplane mode is still logged to the local DB.",
    ],
    deliverables: STANDARD_DELIVERABLES({
      field: "(a) Outdoors, scan a QR printed on cardboard and show on-screen GPS. (b) A driver-like walk carrying a mock waybill from a laydown area, tracked live on the supervisor's map.",
      github: "tracking_app/, solver/, waybill_generator/ (python script for sample QR waybills), README with sample CSV/schedule.",
    }),
    scoringBreakdown: SCORING_BREAKDOWN,
    bonus:
      "\"Blockchain-inspired provenance\": each rebar bundle has a paper QR containing a SHA-256 hash of the mill certificate; scanning it loads the certificate PDF from app assets / Firebase storage.",
    technologies: ["Kotlin / Flutter", "ML Kit Barcode", "Fused Location / Google Maps SDK", "Firebase Firestore", "OR-Tools server", "AlarmManager"],
    dataSources: "Sample schedule CSV, laydown capacity data, waybill PDFs.",
    fieldTrialRequirements: [
      "Real outdoor QR scan of a printed waybill.",
      "Real driver-style walk tracked on a supervisor map.",
    ],
    privacyRequirements: PRIVACY_NOTE,
    status: "PUBLISHED",
    maxScore: 200,
  },
  {
    id: "track-6",
    slug: "resilient-infrastructure-prototyper",
    title: "Resilient Infrastructure Prototyper",
    emoji: "🌊",
    shortDescription:
      "GPS-driven flood/heat/seismic lookups, parametric resilience redesign, an on-phone structural check, and a paper-fold rapid-shelter configurator with AR verification.",
    problemStatement:
      "A field engineer needs quick climate-resilience guidance from inside a tent or site shed without a laptop. Using the built-in camera, GPS, compass, barometer, and ARCore, the engineer asks \"Will this platform flood?\" or \"Can this temporary shelter stand?\" and the phone uses GPS to look up climate and flood data for that exact location (Copernicus / OpenFlood / FEMA / NOAA style sources), runs a parametric check, and shows a 3D/2D section with a pass/fail card. No external sensors or 3D printer needed — shelters are assembled from folded paper/cardboard with phone-photographed verification.",
    requirements: [
      { id: "R6.1", title: "GPS → climate + flood lookup", marks: 8, description: "Fused Location fetches position and queries flood-depth and heat data via API (or a pre-bundled tile SQLite of 150 test locations), showing the 100-year flood depth at the exact lat/lon." },
      { id: "R6.2", title: "Flood / heat / quake generator", marks: 8, description: "Given building dimensions, story-count, and location type, render a parametric section (SVG/Canvas) for two of: elevated plinth (600mm clearance), amphibious foundation, breakaway wall, insulation/SHGC for heat, or shear-wall count for quake. Tapping \"Redesign\" recalculates instantly." },
      { id: "R6.3", title: "On-phone simplified structural check", marks: 8, description: "Using a small structural model or pre-built JSON stiffness matrix on the phone, compute base shear and drift for a given wind/seismic load (from the climate API or bundled seismic code values) and display pass/fail/warning against limit values." },
      { id: "R6.4", title: "Cost / resilience Pareto chart", marks: 6, description: "Show three alternative designs on a bar graph (MPAndroidChart or Victory in WebView); tapping \"cheapest passing\" makes it the active design." },
      { id: "R6.5", title: "Rapid shelter configurator", marks: 7, description: "Enter number of displaced people + climate zone → compute shelter units (e.g. 2×2.5×2.2m cardboard units) and print a paper-fold cut-out plan as an SVG-to-PdfDocument export that the worker traces or prints." },
      { id: "R6.6", title: "ARCore / camera verification of the real shelter", marks: 5, description: "Lay the phone on a table with the printed plan; ARCore AugmentedImage (or a reference-vs-as-built overlay) checks whether the real 3×3 module matches the design; the tilt sensor confirms a plumb corner." },
      { id: "R6.7", title: "Report export with GPS + timestamp", marks: 3, description: "A PDF export includes location, flood reading, design selected, structural result, and a shelter-layout photo." },
    ],
    expectedOutcomes: [
      "At a real lat/lon, the app shows \"flood 2.1m; raise plinth 0.6m.\"",
      "Tapping \"30mm shear wall\" produces a new configuration instantly.",
      "A cardboard shelter built on a table is scanned by the phone and passes/fails.",
      "The PDF report opens on the phone.",
    ],
    deliverables: STANDARD_DELIVERABLES({
      field: "(a) Real GPS walk outside showing a map pin + live flood result. (b) A real paper-fold: print the SVG, fold a cardboard box model, place the phone on a table, verify via camera/ARCore/tilt.",
      github: "climate_api_cache/, structural/, shelter_designer/, papertable/.",
    }),
    scoringBreakdown: SCORING_BREAKDOWN,
    bonus:
      "\"Multi-hazard phone stress test\": show flood + heat + seismic resilience for the same design as one \"Resilience Score\" badge, or a barometer-trend + GPS-altitude \"flood risk rising within 24h\" forecast.",
    technologies: ["Kotlin", "Fused Location", "Retrofit", "Copernicus / NOAA-style API", "ARCore", "PdfDocument"],
    dataSources: "Bundled climate tiles, soil/seismic-zone table, unit cost sheet.",
    fieldTrialRequirements: [
      "Real outdoor GPS walk with a live flood-risk result.",
      "Real folded cardboard shelter model verified via camera/ARCore/tilt.",
    ],
    privacyRequirements: PRIVACY_NOTE,
    status: "PUBLISHED",
    maxScore: 200,
  },
  {
    id: "track-7",
    slug: "workforce-augmentation-lab",
    title: "Workforce Augmentation Lab",
    emoji: "🧠",
    shortDescription:
      "AR task overlays, an on-device voice field assistant, tacit-knowledge video capture, multilingual training, and accessibility — no AR/VR headset, just the phone.",
    problemStatement:
      "A young bricklayer receives a job on a high-rise balcony with an unusual joint pattern; a Spanish-speaking rebar worker cannot read the English method statement; a retiring foreman will lose his tacit knowledge in six months. The phone alone can teach the worker — with camera + ARCore + TFLite pose/segmentation for a visual overlay, speaker + SpeechRecognizer for a voice assistant that answers from local documents, video to capture the foreman's tricks, and a multilingual overlay (on-device or cloud translation for low latency). No AR/VR headset. No laptop.",
    requirements: [
      { id: "R7.1", title: "Phone AR task overlay", marks: 10, description: "Using ARCore Geospatial/AugmentedImage, project the correct rebar layout, tie sequence, or panel snap-points onto the user's live camera view of a marked wall/corner, with a \"next step / wrong\" indicator plus a voice prompt." },
      { id: "R7.2", title: "Voice field assistant (on-device RAG)", marks: 9, description: "Pressing a large button on a real ladder/scaffold triggers SpeechRecognizer → a retriever over 20 bundled method statements/specs → an answer returned via in-app TTS; offline fallback shows the top 3 hits if a full model isn't available. Accuracy on 20 golden questions ≥ 85%." },
      { id: "R7.3", title: "Video capture for the retiring expert", marks: 7, description: "Record a video of a worker narrating a \"trick of the trade\"; extract key frames and auto-generate a \"Lesson Card\" with a short title (on-device NLP or cloud model), stored in a searchable library on the phone." },
      { id: "R7.4", title: "Multilingual worker interface", marks: 6, description: "At minimum English + 2 other languages (e.g. Hindi + Spanish) via on-device translation (Firebase ML / ML Kit Translate); voice answers are translated into the target language and demoed live on the phone screen." },
      { id: "R7.5", title: "Progress / assessment record", marks: 3, description: "After using the AR task, the worker answers 5 quick quiz questions; the app computes a % score and saves it to Room DB." },
      { id: "R7.6", title: "Accessibility", marks: 3, description: "A high-contrast mode + TTS for visually-impaired users, vibration cues for hard-of-hearing users, and TalkBack labels for major UI elements, proven with a screen recording of TalkBack reading labels." },
      { id: "R7.7", title: "Offline training", marks: 3, description: "AR steps and the 20 bundled documents work fully in airplane mode, including the quiz." },
    ],
    expectedOutcomes: [
      "The phone held up shows an AR wall rebar overlay + \"Correct next step\" on a real wall.",
      "On a ladder / real scaffold / porch, the worker asks a question by voice and receives a TTS answer.",
      "A recorded 60s trick-video is searchable afterward.",
      "Toggling the UI to Hindi shows a translated answer live.",
    ],
    deliverables: STANDARD_DELIVERABLES({
      field: "(a) Real on-site/ladder/scaffold/porch AR overlay + voice Q&A with TTS. (b) A real recorded video of a family member/site friend (consent) telling a trick, then searched and played back.",
      github: "arcore_module/, voice_assistant/, doc_corpus/, video_tricks/, translations/, models/ (TFLite).",
    }),
    scoringBreakdown: SCORING_BREAKDOWN,
    bonus:
      "A live phone-camera hand-recognition AR task: MediaPipe Hands recognises a rebar tie and counts ties vs. target, or a vibration/earpiece cue for the hard-of-hearing during an AR step.",
    technologies: ["Kotlin", "ARCore", "CameraX", "Google ML Kit (translation, object detection, text classification)", "Firebase AI / Whisper / Llama.cpp", "TTS", "Vibrator", "Room", "AccessibilityService"],
    fieldTrialRequirements: [
      "Real AR overlay + voice Q&A demoed on-site or on a real ladder/scaffold.",
      "Real consented video of a worker's trick, recorded and searched back.",
    ],
    privacyRequirements: PRIVACY_NOTE + " Consent is explicitly required for any recorded worker/colleague video.",
    status: "PUBLISHED",
    maxScore: 200,
  },
  {
    id: "track-8",
    slug: "cost-schedule-predictor",
    title: "Cost & Schedule Predictor",
    emoji: "💰",
    shortDescription:
      "Photo/voice progress capture, an on-device forecast model, explainable drivers, live what-if scenario sliders, and recommendations — all from the field, in minutes.",
    problemStatement:
      "A project manager in the field needs to know why the slab is late in 5 minutes, not in a 2-week report. The phone holds the weekly manual progress entry (photo + voice note + numbers), the weather comes from GPS + a free API, the material price index comes from cached app data, and the ML model runs on the phone in TFLite (a small XGBoost model converted) or a serverless endpoint. The phone's camera is a field progress-capture tool: photograph the slab, get an on-device classification of formwork vs. reinforcement vs. poured, feeding the variance forecast.",
    requirements: [
      { id: "R8.1", title: "Historical-project data loaded", marks: 4, description: "The app bundles 400+ historical projects (CSV → Room DB) with schedule/cost columns." },
      { id: "R8.2", title: "Field progress capture (photo, voice)", marks: 10, description: "A real phone photo of a slab zone is classified by an on-device EfficientNet-Lite model (\"not started / formwork / rebar / poured\"), or a voice note via speech-to-text extracts a phrase like \"rebar 70%\" — this is the live feature update." },
      { id: "R8.3", title: "Forecast model on the phone", marks: 8, description: "A converted XGBoost model (via treelite/ONNX→TFLite) predicts schedule slip (days) and cost variance (%) locally in < 0.2s, e.g. \"you will be 6 days late, 1.2% over budget.\"" },
      { id: "R8.4", title: "Explainable AI drivers", marks: 8, description: "For every prediction, list the top-3 drivers from a pre-generated SHAP-style lookup or on-device counterfactual, e.g. \"Change order C2 (+3d), 5 rainy days 14mm (+2d)\", shown on a dashboard bar on the phone." },
      { id: "R8.5", title: "Scenario slider", marks: 6, description: "A SeekBar slider for \"add crew / cement price / add 2 rainy days\" recomputes the live forecast on the same screen instantly." },
      { id: "R8.6", title: "Recommendations", marks: 4, description: "For a bad forecast, list 3 rule-based recommendations with their expected delta (e.g. \"use admixture → -2d, -3k\") and a \"send to PM\" share intent." },
      { id: "R8.7", title: "Dashboard view", marks: 4, description: "A budget S-curve / per-activity Gantt drawn via MPAndroidChart / Victory in WebView on the worker's phone." },
      { id: "R8.8", title: "Offline operation", marks: 2, description: "Model, database, and historical data work without network except for optional live weather." },
    ],
    expectedOutcomes: [
      "A worker on a balcony/porch takes a phone photo → screen shows \"rebar\" classification → progress log updates.",
      "The dashboard shows \"you'll be 5 days late\".",
      "Tapping a driver highlights \"Change order C2\".",
      "Dragging a slider to \"add 2 rainy days\" moves the prediction to 7.5 days.",
      "Recommendations appear and the demo runs in airplane mode.",
    ],
    deliverables: STANDARD_DELIVERABLES({
      field: "(a) Real photo progress capture on an actual construction/porch/stairwell. (b) A real city walk showing an outdoor temperature reading (weather widget/API) + a change-order voice note, plus a slider demo.",
      github: "data/, training/, tflite_model/, xai/, forecast/, dashboard/.",
    }),
    scoringBreakdown: SCORING_BREAKDOWN,
    bonus:
      "A Monte-Carlo P50/P80/P95 distribution with a progress bar, or auto-extracting change orders from 500 text sentences using speech-to-text + an on-device TFLite text classifier for delay-risk.",
    technologies: ["Kotlin", "Firebase Functions (optional)", "TFLite", "Room", "MPAndroidChart", "Retrofit", "SpeechRecognizer", "OpenWeatherMap"],
    dataSources: "Bundled historical project CSVs.",
    fieldTrialRequirements: [
      "Real photo-based progress capture on a real construction/porch/stairwell.",
      "Real outdoor weather + voice change-order note, with a live slider demo.",
    ],
    privacyRequirements: PRIVACY_NOTE,
    status: "PUBLISHED",
    maxScore: 200,
  },
  {
    id: "track-9",
    slug: "modular-prefab-design-accelerator",
    title: "Modular & Prefab Design Accelerator",
    emoji: "🏭",
    shortDescription:
      "Parametric module-splitting, transport-envelope checks, connection detailing, AR crane-sequence validation on a real cardboard build, and cost/handover export.",
    problemStatement:
      "A modular building needs its grid, connections, transport, and crane plan checked by a site engineer on the walk-around. The phone can drive an AR + parametric viewer (.glb in three.js/Filament), and the team prints a paper plan — the only printable output is the phone's PDF export — so the worker can assemble modules from paper/cardboard on a real table, an assembly validation checked by an AR marker. No 3D printing required. The phone can also use ARCore Spatial Anchors for a crane path on real ground.",
    requirements: [
      { id: "R9.1", title: "Phone parametric module-split generator", marks: 8, description: "Select a room layout from presets, or draw on paper and capture it with ML Kit DocumentScanner to extract wall/boundary polygons; split into 2.4×4m modules (Shapely server or on-phone geometry) and display a grid in the three.js viewer." },
      { id: "R9.2", title: "Transport-envelope check", marks: 6, description: "For each 2.4×12×2.8m module, the Maps SDK computes truck-route clearance from a road/bridge-height DB; modules over-height are flagged red with an alert such as \"3.2m clearance — your 3.4m module cannot pass.\"" },
      { id: "R9.3", title: "Connection detailing viewer", marks: 7, description: "Tapping a joint on the three.js viewer opens a 2D connection SVG (bolt pocket, shear stud, connector) with a short spec text." },
      { id: "R9.4", title: "ARCore crane sequence validation", marks: 8, description: "On real open ground, an ARCore anchor placed on the ground shows the next module as a ghost; the worker places a printed marker and the app checks the placement order via ARCore hit-test, displaying total on-site assembly time." },
      { id: "R9.5", title: "Structural feasibility check", marks: 6, description: "The module is sent to a lightweight solver (Firebase function / Retrofit call); the phone shows the pass/fail result and load." },
      { id: "R9.6", title: "Cost / handover export", marks: 3, description: "Compute prefab vs. traditional cost, waste %, and speed gain (e.g. \"prefab 85K; traditional 125K; 40% faster\") and export a PDF BOM + JSON handover package." },
    ],
    expectedOutcomes: [
      "The app shows modules split from a drawn/selected layout.",
      "A transport alert is visible for an over-height module.",
      "Tapping a joint shows the connection detail.",
      "In a parking lot, AR shows the next ghosted module and a printed cardboard marker is placed correctly (or flagged as wrong order).",
      "A handover PDF opens on the phone.",
    ],
    deliverables: STANDARD_DELIVERABLES({
      video: "≤ 7 min showing the paper split, AR walk, and cost.",
      field: "(a) Real AR ground walk in an outdoor space. (b) A real cardboard 3×3 module grid assembled from the app's paper plan, photographed as \"as-built\" vs. design.",
      github: "module_splitter/, route_validator/, arcore_assembly/, handover/, cost_engine/.",
    }),
    scoringBreakdown: SCORING_BREAKDOWN,
    bonus:
      "Material-aware splitting: CLT vs. steel produces different module dimensions and joints, with AR showing the corresponding CLT joint instead.",
    technologies: ["Kotlin", "Shapely / JTS", "three.js or Filament", "ARCore", "Google Maps SDK / Leaflet", "PdfDocument", "Firebase / Retrofit"],
    fieldTrialRequirements: [
      "Real AR ground-walk crane sequence demo.",
      "Real cardboard module assembly checked against the design.",
    ],
    privacyRequirements: PRIVACY_NOTE,
    status: "PUBLISHED",
    maxScore: 200,
  },
  {
    id: "track-10",
    slug: "urban-construction-impact-minimizer",
    title: "Urban Construction Impact Minimizer",
    emoji: "🏙️",
    shortDescription:
      "Phone-based traffic counting, noise mapping via mic + GPS, vibration proxying, dust modeling, and a citizen-complaint pipeline in one unified dashboard.",
    problemStatement:
      "A city project must predict traffic queues, noise cones, dust, and complaints. With only a phone: GPS + OSM + the camera count traffic; the mic samples dB with a calibrated AudioRecord reading to log site noise; GPS + camera provide a dust-visual plume proxy via an air-quality API fallback or an image-based haze classifier; complaints come in via phone voice + text — all on the phone.",
    requirements: [
      { id: "R10.1", title: "Traffic queue from GPS + camera", marks: 9, description: "Hold the phone at a real street corner (or a parking-lot test site) and start a 30s road counter; TFLite vehicle detection classifies trucks vs. cars per frame, computing flow and time-to-clear, e.g. \"truck flow at peak -48%\" vs. baseline after a mitigation window." },
      { id: "R10.2", title: "Noise map from phone mic & GPS", marks: 9, description: "Sample the phone microphone (calibrated dBFS→dB SPL) at 3 points (0/50/100m) from the site while walking and logging distance via GPS; draw dB contours on a map, and flag if a nearby school (OSM Overpass) exceeds 55 dBA." },
      { id: "R10.3", title: "Vibration proxy via accelerometer", marks: 6, description: "Hold the phone on a fence or near a real moving vehicle/street to record accelerometer peak-to-peak readings as a proxy for vibration attenuation vs. distance, with gravity filtered out." },
      { id: "R10.4", title: "Dust model", marks: 6, description: "Pull an air-quality API for the site's GPS point plus an activity schedule, generating a PM10 plume via a Gaussian-plume-lite model, or use a camera + TFLite haze classifier to flag \"Air looks hazy → high dust.\"" },
      { id: "R10.5", title: "Community feedback in a phone app", marks: 6, description: "A \"Report noise\" button captures voice + location and pushes the complaint to a map dashboard with red pins and an SLA counter for last-complaint-handled, visible on a second reviewer's phone." },
      { id: "R10.6", title: "Unified phone dashboard", marks: 4, description: "A mobile-optimised map/card view shows traffic, noise, dust, and complaints together; a \"Mitigation ON\" toggle (e.g. shifting delivery windows) recomputes queue and noise live." },
    ],
    expectedOutcomes: [
      "A user at a street corner/parking lot counts cars with the camera, showing a \"32 veh/min\" overlay.",
      "Walking from the site while recording mic + GPS draws a noise map.",
      "A calibrated dB reading near a real car/speaker/AC shows > 70 dB.",
      "A complaint with GPS is pinned on a map visible from a different reviewer's phone.",
    ],
    deliverables: STANDARD_DELIVERABLES({
      video: "7 min showing the four phone-based measurements.",
      field: "(a) Real traffic count filmed from the phone's live view. (b) Real noise/vibration reading near a street corner or parking lot. (c) A complaint filed by a partner walking with the phone.",
      github: "audio_dB/, traffic_cv/, dust_model/, complaints/, dashboard/.",
    }),
    scoringBreakdown: SCORING_BREAKDOWN,
    bonus:
      "Generate a temporary public-space SVG/printable PDF plan (pedestrian detour, pop-up green space) that the phone's PdfDocument prints for real on-site use.",
    technologies: ["Kotlin", "CameraX", "TFLite vehicle detector", "AudioRecord + dB calibration table", "Fused Location", "Google Maps / Mapbox", "OpenStreetMap Overpass", "OpenAQ", "Firebase"],
    dataSources: "OSM amenity data, PM10 history, dB calibration table.",
    fieldTrialRequirements: [
      "Real traffic count filmed live from the phone.",
      "Real street-corner noise/vibration reading.",
      "Real complaint filed by a partner with GPS attached.",
    ],
    privacyRequirements: PRIVACY_NOTE,
    status: "PUBLISHED",
    maxScore: 200,
  },
];
