# Crowd Safety Predictor

CROWDLENS

AI-Powered Crowd Intelligence & 

Public Safety Platform

Challenge Level 2 

48-Hour Hackathon Challenge for Final-Year Students (2-Member Teams)





📜 TABLE OF CONTENTS

Executive Summary

Problem Statement: The Invisible Crisis

Problem Drivers: Why This Happens

Hackathon Objectives

Crowd Taxonomy & Event Context

Analytics Engine: Detection & Prediction

Technical Requirements

Evaluation Metrics & Scoring (200 Marks Total)

Deliverables

48-Hour Sprint Timeline

Judging Criteria

Constraints & Disclaimers





🎯 EXECUTIVE SUMMARY

CROWDLENS is a real-time, privacy-first AI platform designed to predict and prevent crowd-related disasters by transforming passive CCTV networks into proactive public safety guardians. Leveraging computer vision, edge AI, and predictive analytics, the system detects early warning signs of dangerous crowd behavior and structural overloads—before they escalate into tragedies.

This 48-hour hackathon challenges 2-member teams of final-year students to build a production-ready prototype that:

Ingests live/recorded video feeds from events

Analyzes crowd dynamics in real time

Predicts safety threats with <2-second latency

Maintains absolute privacy (no facial recognition, no individual tracking)

🔥 Core Innovation: Turn every camera into a predictive safety sensor—without ever identifying a single person.

Total Marks: 200 (100 Base + 100 Bonus for Innovation & Real-World Demo)





🔴 PROBLEM STATEMENT: THE INVISIBLE CRISIS IN INDIA’S CROWDS

📉 The Scale of the Tragedy

India is the global epicenter of crowd-related disasters, with over 2,500 incidents annually—ranging from stampedes at religious gatherings to structural collapses at public events. These are preventable human tragedies with devastating consequences:

Incident

Year

Location

Casualties

Root Cause

AI Prevention Potential

Maha Kumbh Mela Stampede

2019

Prayagraj, UP

40+ dead

Crowd surge at bridge bottleneck

✅ Density + Flow Analysis

Elphinstine Road Stampede

2022

Mumbai, MH

22 dead

Post-event rush, poor barricading

✅ Reverse Flow Detection

Rajasthan Temple Tragedy

2023

Rajsamand, RJ

35+ dead

Narrow exit, unmanaged queue

✅ Bottleneck Flow Rate

Morbi Bridge Collapse

2022

Morbi, GJ

135+ dead

Structural overload (overcrowding)

✅ Mass Load Estimate

Chennai Stadium Crush

2021

Chennai, TN

12 dead

Sudden crowd surge after match

✅ Stampede Risk Index

💔 The Human Cost:

1,000+ deaths in the last 5 years from crowd-related incidents

10,000+ injuries—many leading to lifelong disabilities

Economic loss: ₹5,000+ crores in compensation, legal battles, and reputational damage

🚨 The Systemic Failure

Despite millions of CCTVs across India, 99% of monitoring is reactive:

Security staff watch hundreds of screens simultaneously, missing early warning signs

No predictive tools are deployed at scale—zero Indian cities use AI for crowd safety

Manual monitoring fails under:

Fatigue (12+ hour shifts)

Distraction (multiple screens)

Lack of expertise (untrained to spot crowd dynamics patterns)

Structural risks (bridges, staircases, barricades) are never monitored in real-time

⏳ The Critical Gap

Current systems answer: "What just happened?" (Post-incident analysis)

CROWDLENS must answer: "What is about to happen—and where?" (Pre-emptive alerts)

💡 The Hard Truth: India’s crowd safety infrastructure is stuck in the 1980s. While the world uses AI for recommendation engines, we still rely on human eyes to prevent mass casualties.










🔥 PROBLEM DRIVERS: 

WHY THIS HAPPENS (AND WHY IT’S GETTING WORSE)

📈 1. Urbanization & Mass Events

India’s urban population will reach 600M+ by 2030 (40% of total)

Religious gatherings (Kumbh Mela, Sabarimala, Amarnath Yatra) draw 50M+ pilgrims annually

Sports & entertainment events (IPL, concerts, political rallies) see exponential growth

Public transport hubs handle millions daily with no crowd intelligence

🏗️ 2. Aging Infrastructure

70% of India’s bridges are over 50 years old (NITI Aayog)

Stadiums, temples, and public spaces designed for 1980s crowd sizes—not today’s 10x density

No real-time structural load monitoring for pedestrian bridges, flyovers, or viewing galleries

👁️ 3. Surveillance Without Intelligence

30M+ CCTVs installed across India—but 99% are passive (forensic only)

No integration between cameras, no analytics, no alerts

Human limitations:

Attention span: 20 minutes (studies show 40% of critical events missed)

Cognitive load: 1 guard monitoring 50+ screens = inevitable failures

💰 4. Economic & Legal Pressures

Event organizers cut costs on crowd management to maximize profits

Insurance premiums skyrocket after incidents—forcing event shutdowns

Legal liabilities make organizers risk-averse, but no tools exist to mitigate risks proactively

🌍 5. Global Lessons Ignored

South Korea (2022): 158 dead in Seoul Halloween stampede → AI crowd monitoring adopted nationwide

UK (2021): AI-based density tracking in stadiums reduced incidents by 60%

Singapore (2020): Smart nation sensors predict crowd surges with 92% accuracy

India: Still waiting for its first large-scale AI crowd safety deployment

🚀 The Opportunity: India doesn’t need to reinvent the wheel—it needs to deploy it at scale before the next tragedy strikes.










🎯 HACKATHON OBJECTIVES: 

WHAT YOU’LL BUILD IN 48 HOURS

🏆 Primary Objective

Develop a prototype of CROWDLENS—a real-time, privacy-first AI system that:

Ingests live/recorded video feeds from events

Analyzes crowd dynamics using computer vision + predictive models

Predicts safety threats (crowd surges, structural overloads) before they occur

Alerts security teams with actionable, location-specific warnings in <2 seconds

🎯 Secondary Objectives (Stretch Goals)

Objective

Description

Innovation Potential

Multi-Camera Fusion

Correlate data from multiple angles

✅ 3D crowd modeling

Edge Deployment

Optimize for Raspberry Pi + Coral TPU

✅ Offline capability

Mobile Responder App

GPS-tagged alerts to security phones

✅ Faster response

Historical Replay

Post-incident analysis with scrubbable timelines

✅ Training tool

Audio Fusion

Integrate microphone data for aggression detection

✅ Multimodal AI

Real-Life Demo

Test on actual crowd footage with measurable accuracy

✅ 100 Bonus Marks

📊 Success Metrics

Metric

Target

Why It Matters

Stampede Prediction Precision

≥80%

Fewer false alarms = Trust from security teams

Alert Latency

<2 seconds

Faster than human reaction time (250–500ms)

Privacy Compliance

100%

No facial recognition, no individual tracking

Structural Load Accuracy

±15% of ground truth

Prevents bridge/staircase collapses

Crowd Density mAP

≥0.78

Accurate crowd counting in dense scenes

💡 Learning Objectives for Final-Year Students

By the end of this hackathon, you will:
✅ Master Computer Vision: Implement YOLOv8, optical flow, and pose estimation
✅ Build Real-Time Systems: Design low-latency pipelines with Kafka/Redis/WebSockets
✅ Apply AI Ethics: Develop privacy-first architectures
✅ Understand Crowd Physics: Model social force dynamics and turbulence metrics
✅ Deploy Edge AI: Optimize models for resource-constrained devices
✅ Solve Real-World Problems: Your code could save hundreds of lives





🔥 Your Mission: In 48 hours, build a system that sees what humans can’t—and saves lives before they’re lost.





🏷️ CROWD TAXONOMY & EVENT CONTEXT

📍 Event Classification (6 Types)

Event Type

Visual Signatures

Risk Profile

Temple Festival

Traditional attire, diyas, narrow corridors

High stampede risk in bottlenecks; rear crowds unaware of front compression

Sports Stadium

Uniform colors, seated sections, wave patterns

Crush risk at exits; post-match surge compression

Concert/EDM

Stage-facing, raised hands, phone lights

Trampling; mosh pit density spikes; heat exhaustion clusters

Protest/Rally

Flags, banners, police lines, chanting

Rapid escalation to volatile; kettling; dispersal patterns

Procession

Linear movement, slow pace, intermittent stops

Compression at halts; stop-wave propagation

Public Gathering

Mixed orientation, static clusters

General density management; vulnerable demographics

📈 Crowd Dynamics States (6-Class Classification)

State

Definition

Visual Biomarkers

Passive

Static/slow-moving; low energy

Standing still, seated, minimal arm movement

Active

Purposeful movement; normal energy

Walking, queueing, cheering, clapping

Aggressive

Hostile body language; confrontation

Chest-forward posture, pointing, pushing

Volatile

Unstable; rapid state-switch potential

Sudden direction changes, raised voices

Panic

Flight response; disordered evacuation

Running against flow, falling, dropped items

Dispersing

Controlled/uncontrolled exit

Radial outward flow, emptying central zones










🤖 ANALYTICS ENGINE: DETECTION & PREDICTION

🔍 Demographic Profiling (Aggregate Only)

Privacy-First Design:

No face recognition (age/gender from silhouette gait + body proportions)

No individual records (only histograms per zone)

Metric

Method

Output

Age Distribution

Gait analysis + body proportions

% Child/Young Adult/Adult/Elderly

Group Density

Social force model (velocity clustering)

People/m² per grid cell

Flow Velocity

Optical flow + pose tracking

m/s per directional stream

Flow Turbulence

Velocity vector variance

Disorder index

Grid Architecture:

Divide frame into 5m × 5m cells (calibrated by reference objects)

Each cell reports density, velocity, demographic mix

📊 Crowd Dynamics Feature Vector (20 Features)

#

Feature

Source

Physics Meaning

F1

density_ppm2

Detection grid

People/m² (>6 = danger)

F2

velocity_mean

Optical flow

Average movement speed

F3

velocity_variance

Optical flow

Speed inconsistency = turbulence

F4

direction_entropy

Heading vectors

Low = laminar, High = chaotic

F5

compressibility_index

Density gradient

Rate of density increase

F6

pressure_proxy

Social force model

F = density × velocity² (rising = crush risk)

F7

bottleneck_flow_rate

Gate/exit ROI

People/minute through chokepoints

F8

queue_disorder

Line detection

Deviation from straight queue

F9

fallen_person_flag

Pose estimation

Anomaly: horizontal body in crowd

F10

arm_raised_ratio

Pose keypoints

% with raised arms (cheering vs. distress)

F11

jumping_frequency

Vertical motion FFT

Rhythmic (concert) vs. irregular (panic)

F12

interpersonal_distance

Detection spacing

Collapsing distance = compression danger

F13

reverse_flow_ratio

Direction analysis

% moving against dominant flow (evacuation sign)

F14

edge_pressure

Barrier proximity

Crowd stacking against fences/walls

F15

age_vulnerability_index

Aggregate demographics

Weighted score: children + elderly in high-density zones

F16

stop_wave_propagation

Temporal analysis

Front-stop signal traveling backward

F17

audio_aggression_proxy

Spectral analysis

Low-frequency energy surge (shouting)

F18

structural_load_kN

Density × avg weight

Estimated force on bridge deck/stair tread

F19

vibration_resonance

Video motion mag.

Bridge/stair oscillation under rhythmic crowd

F20

time_to_critical

Predictive model

Minutes until predicted stampede threshold

Stampede Prediction Model

Physics-Based + ML Hybrid:




Stampede Risk Index (SRI) =

  0.30 × f(density_ppm2) +

  0.20 × f(pressure_proxy) +

  0.15 × f(velocity_variance) +

  0.15 × f(compressibility_index) +

  0.10 × f(reverse_flow_ratio) +

  0.05 × f(fallen_person_flag) +

  0.05 × f(age_vulnerability_index)

Prediction Horizon: Time-series forecast on last 90 seconds of features

Output: "Stampede risk critical in 4 minutes at Zone-B"

Alert Levels:

SRI Range

Alert Level

Action

0–30

🟢 GREEN

Normal monitoring

31–55

🟡 YELLOW

Increased vigilance; alert ground staff

56–75

🟠 ORANGE

Reposition barricades; PA announcement

76–90

🔴 RED

Active crowd management; halt entry

91–100

⚫ BLACK

Immediate evacuation; notify disaster response

🏗️ Structural Overload Detection

For bridges, flyovers, staircases, viewing galleries:

Signal

Detection Method

Threshold

Mass Load Estimate

Headcount × 70kg avg

vs. rated capacity (e.g., 5kN/m²)

Dynamic Load Factor

Rhythmic jumping/marching frequency

Resonance risk if crowd freq ≈ structural natural freq

Visual Deformation

Motion magnification (handrail/deck)

>2mm displacement

Flow-Induced Vibration

Camera shake frequency analysis

Anomalous oscillation patterns

Alert Logic:

python

Copy

IF mass_load > 0.80 × rated_capacity AND dynamic_factor > 1.5:

    TRIGGER "Structural Overload Warning"




IF visual_deformation > 2mm OR resonance_detected:

    TRIGGER "Immediate Evacuation of Structure"





⚙️ TECHNICAL REQUIREMENTS

🖥️ Computer Vision Pipeline

Must-Have Components:

Component

Recommended Models/Methods

People Detection

YOLOv8 / RT-DETR / YOLO-NAS

Multi-Object Tracking

ByteTrack / OC-SORT (ephemeral IDs)

Pose Estimation

MoveNet / YOLOv8-pose

Optical Flow

Farneback / RAFT

Motion Magnification

Eulerian video magnification

Supported Camera Configurations:

View

Use Case

Key Analytics

Overhead/Drone

Density mapping, flow vectors

Grid-based density, turbulence

Eye-Level Fixed

Behavior classification

Pose dynamics, audio sync

Structural View

Bridge/stair load monitoring

Motion magnification, edge pressure

🌐 Backend & Real-Time Engine

Component

Technology

Purpose

Stream Processing

Kafka / Redis Streams

Multi-camera feed ingestion

Time-Series DB

InfluxDB / TimescaleDB

Per-second feature storage

Prediction API

FastAPI

SRI & structural alerts (<500ms latency)

Geospatial Grid

PostGIS / Custom Grid Engine

Pixel-to-real-world mapping

Alert Bus

WebSocket / SSE

Push alerts to dashboards/mobile





📱 Dashboard (Web App)

Must-Have Features:
✅ Multi-camera mosaic with color-coded zone overlays (🟢🟡🟠🔴⚫)
✅ Toggle heatmap layers: density, turbulence, stampede risk
✅ Auto-classified event archetype badge with confidence score
✅ Dynamic crowd state panel (Passive → Panic)
✅ Predictive timeline: SRI graph (last 10 mins) + forecast line
✅ Structural load gauge with resonance indicator
✅ Auto-generated incident log (timestamp, zone, severity, action)

Bonus Features:
🔹 Mobile responder app (push notifications with GPS-tagged alerts)
🔹 Evacuation simulator (exit routing from crowd distribution)
🔹 Historical replay (scrub past footage with analytics)
🔹 Audio aggression fusion (from venue microphones)
🔹 Multi-language alert announcements






🔒 Privacy & Ethics Architecture

Mandatory Principles:
✔ No Facial Recognition (age/gender from gait/silhouette only)
✔ Ephemeral IDs (exist only for video frame sequence; no persistence)
✔ Aggregate Only (demographics as histograms per zone; no individual records)
✔ Audit Trail (log all alert triggers with feature snapshots)
✔ Consent Zones (signage: "This area uses anonymous AI for crowd safety")





📈 EVALUATION METRICS & SCORING (200 MARKS TOTAL)

🏆 Base Evaluation (100 Marks)

#

Metric

Target

Weight

Marks

M1

Crowd Detection mAP

≥ 0.78

15%

15

M2

Event Type Classification Accuracy

≥ 0.85

10%

10

M3

Dynamics State F1 (6-class)

≥ 0.75

15%

15

M4

Stampede Prediction Precision

≥ 0.80

20%

20

M5

Fallen Person Detection Recall

≥ 0.90

10%

10

M6

Structural Load Correlation

±15% of ground truth

10%

10

M7

Alert Latency

<2 sec

10%

10

M8

Presentation & Ethics

—

10%

10

Total

100%

100

✨ BONUS EVALUATION (100 Marks)

Category

Criteria

Max Marks

Description

Innovation

Novel algorithms, unique features, creative problem-solving

40

Beyond standard CV/ML approaches

New Features

Additional functionalities not in base requirements

30

E.g., audio fusion, mobile app, edge deployment

Real-Life Demo

Testing on actual crowd footage with measurable accuracy

30

Proven effectiveness on real-world data

Total

100

💡 Scoring Notes:

Base Score (100 Marks): Mandatory for all teams

Bonus Score (100 Marks): Awarded for exceptional innovation, additional features, and real-world validation

Maximum Possible: 200 Marks

Penalty: Submissions 48–72 hrs late: -10 Marks | 72–96 hrs late: -20 Marks





📦 DELIVERABLES

ID

Item

Details

Marks Allocation

D1

CV/ML Pipeline (/ml)

Detection, tracking, optical flow, pose estimation, SRI model, structural analysis. Fully documented with model cards.

M1–M6

D2

Backend & Streaming (/backend)

Ingestion API, time-series DB, WebSocket alert bus, prediction endpoints (<500ms latency).

M7

D3

Dashboard (/dashboard)

React/Vue web app with multi-camera view, heatmaps, predictive timeline, structural gauges.

M8

D4

Dataset (/data)

10+ video clips (synthetic/open-source: UCF Crowd, WWW Crowd, FDST). Annotated for density/dynamics.

Base Requirement

D5

Model Card

Per-event performance, confusion matrices, failure modes.

M1–M6

D6

Demo Video (2 min)

Screen recording: Upload clip → system classifies event → density heatmap → SRI climbs → alert triggers → structural gauge.

M8

D7

Slide Deck (10 slides)

8-min presentation + 4-min Q&A. Public safety narrative, deployment path, crowd dynamics physics.

M8

D8

Innovation Documentation

Detailed explanation of new features, algorithms, and real-life testing.

Bonus (100)





⏳ 48-HOUR SPRINT TIMELINE (2-Member Team)

Optimized for maximum output in 48 hours with 2 members.

Hours

Phase

Tasks

Milestone

Focus Areas

0–2

Setup & First Light

Team formation, repo init, CV pipeline scaffold, test video curation

✅ First frame processed with detection boxes

CV Pipeline Setup

2–8

Core Detection Stack

Crowd detection + tracking on dense scenes, optical flow, density grid

✅ Density heatmap rendering live

M1, M3

8–18

Intelligence Layer

Event classifier, dynamics state classifier, SRI scoring, fallen-person detection

✅ Alert triggers on test video

M2, M4, M5

18–24

Dashboard Integration

Mentor check-in, dashboard wireframe → live, WebSocket alerts, multi-camera mosaic

✅ Dashboard shows real-time overlay

D3, M7

24–36

Structural & Advanced

Structural load module, motion magnification, bridge/stair overload logic, time-series forecasting

✅ Structural gauge functional

M6, Bonus Features

36–44

Polish & Privacy Audit

Privacy audit (no face storage, ephemeral IDs), alert latency optimization, edge-case testing

✅ Ethics architecture verified

M8, Bonus (Innovation)

44–48

Final Assembly

Demo video, slide deck, README, real-life demo testing

✅ Repo locked & submitted

D6–D8, Bonus (Real-Life Demo)

💡 Pro Tip for 2-Member Teams:

Member 1: CV Pipeline + Backend (Hours 0–24)

Member 2: Dashboard + Integration (Hours 12–48)

Overlap (12–24): Collaborate on API contracts & data flow





🏆 JUDGING CRITERIA

Base Criteria (100 Marks)

Criteria

Weight

What Wins

Safety Prediction

25%

High stampede precision, plausible structural load, low false alarms, real predictive horizon with countdown-to-critical

Privacy-by-Design

20%

Aggregate-only analytics, zero facial recognition, ephemeral tracking IDs, transparent signage, breach-proof architecture

Crowd Science Depth

20%

Social force modeling, pressure physics, turbulence metrics, age-vulnerability weighting, event-specific baselines

System Integration

15%

Smooth video → detection → scoring → alert → dashboard pipeline. <2s latency. Multi-camera support.

Presentation

10%

Compelling public safety narrative, realistic deployment path, confident Q&A on crowd dynamics

Technical Robustness

10%

Clean code, optimized models, scalable architecture

Bonus Criteria (100 Marks)

Criteria

Max Marks

What Wins

Innovation

40

Novel algorithms, unique problem-solving, creative use of AI/ML

New Features

30

Additional functionalities (mobile app, edge deployment, audio fusion, etc.)

Real-Life Demo

30

Proven effectiveness on actual crowd footage with measurable accuracy





⚠️ CONSTRAINTS & DISCLAIMERS

🛡️ Decision Support Only

This is a decision-support tool for security operations centers.

Trained personnel must validate all alerts before action.

CrowdLens augments human judgment—it does not replace it.

🔒 Privacy is Non-Negotiable

Hard constraint: If the database is breached, no individual can be identified or profiled.

Aggregate histograms only.

📉 Synthetic Data Limitations

Models trained on synthetic scenes may not generalize to real festival densities, lighting, or cultural clothing.

Real deployment requires field validation.

⚖️ Bias Awareness

Gait-based age estimation and clothing-based classification carry demographic bias risks.

Document accuracy variance across attire types (traditional vs. western) and body types in your Model Card (D5).

📜 Liability Disclaimer

"CrowdLens provides probabilistic risk assessment only. It does not prevent stampedes or structural failures. Event organizers remain responsible for physical safety measures, capacity enforcement, and emergency protocols."





🚀 READY TO CHANGE THE FUTURE OF PUBLIC SAFETY?

Turn every camera into a guardian.

Predict the moment before chaos.

Protect the crowd without profiling the person.

⏰ Duration: 48 Hours (Strict) 👥 Team Size: 2 Members Only ⚠️ Penalties: 48–72 hrs: -10 Marks | 72–96 hrs: -20 Marks 🎯 Total Marks: 200 (100 Base + 100 Bonus for Innovation & Real-Life Demo)


I want to create a platform put hackathon name while clicking go to this hackathon create a platform for this

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/d4111559-b2d7-4998-9f64-1bfdbae92931).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
