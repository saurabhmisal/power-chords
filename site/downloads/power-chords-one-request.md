# Power Chords · One request

## Start Here
1. **Describe your task.** Tell the app what you want to do and what you want back.
2. **Add your material.** Attach or paste the notes or files the app is allowed to use.
3. **Use one request.** Copy the starter prompt, fill in the brackets, and review the draft you get back.

**Example** Use these signup complaints to find what to fix first, write a short plan, and sketch the improved signup screen.

### Starter prompt

> My goal is [what I want to do]. Use [the material attached or pasted below]. Give me [the result I want].
>
> Use the Power Chords skills that fit this goal. Use each step’s result in the next step. Return one draft with the sources you used, what you completed, and anything I should check. Keep the work in draft. If a tool or source is missing, say what you could do with the material provided.
>
> If you cannot read installed skills or the attached guide, follow this sequence in the chat: find the issues and cite the notes, turn the strongest evidence into a plan with checks for success, then create the requested draft or describe it in text. Use only the steps that fit my goal.

Paste the prompt into your AI app. Attach the skill instructions or the compact guide if the app can read files. If you have already installed the skills, the app can look up the right instructions.

In Pencil with the one-request workflow, choose Documents → Create a draft → From one request. Review the steps and sources before you run it.

## How the skills work together

Choose only the skills that help reach the requested result. Match each step’s output to what the next step needs. Use the notes or files supplied by the user as evidence. Tell the user which claims need checking and what is missing. Where an app lacks a tool, give a text draft or plan and mark the step that needs the tool.

Example sequence for the signup task: Customer Discovery Compass → PRD Blueprint → App Prototyping Foundry. Group the complaints with their supporting quotes, turn the findings into a brief with success checks, then use that brief to sketch the updated form.

## Skill guide

### Customer Discovery Compass
ID: `customer-problem-discovery` · Customers and research

Example: Give it notes from gym members who cut workouts short. Get a list of the problems they mentioned and questions to ask next.

- **Bring** Interview notes · current workflow · user complaints · observed failures
- **Steps** Identify the affected persona and job-to-be-done → Separate observations from assumptions → Map the current workflow and top frictions → Write testable problem hypotheses → Define discovery questions and evidence gaps
- **Produces** Customer problem brief · prioritized pain points · interview questions

### Market Research Atlas
ID: `market-landscape-analysis` · Customers and research

Example: Describe a lunch delivery business and how far it can deliver. Get an estimate of how many people it can reach and how many orders to plan for.

- **Bring** Target customer segment · geography · competitors · pricing assumptions
- **Steps** Define a precise addressable customer segment → Compare top-down and bottom-up sizing → Identify adoption and pricing assumptions → Run low-base-high scenarios → Flag where market estimates lack sources
- **Produces** Market sizing memo · TAM/SAM/SOM scenarios · assumption register

### Competitive Research Prism
ID: `competitive-product-teardown` · Customers and research

Example: Give it the booking pages for three hotels. Get a side-by-side view of when guests see the price, fees, and cancellation rules.

- **Bring** Competitor URLs or feature matrices · target use case · customer requirements
- **Steps** Choose the comparison dimensions → Gather feature and pricing evidence → Separate marketed claims from tested behaviors → Identify strengths and gaps → Recommend differentiated opportunities
- **Produces** Competitive teardown matrix · evidence log · differentiation hypotheses

### Sales Research Beacon
ID: `account-and-stakeholder-intelligence` · Customers and research

Example: Share notes about a school considering new software. Get a list of who wants to try it, who approves it, and what each person needs to know.

- **Bring** Account notes · stakeholder list · CRM exports · meeting transcripts
- **Steps** Identify the account's objectives and constraints → Map roles and decision influence → Summarize commitments with owners → Mark unanswered questions and access boundaries → Prepare targeted follow-up questions
- **Produces** Account brief · stakeholder map · open-items ledger

### Evidence Mapping Mosaic
ID: `evidence-triangulation-and-opportunity-mapping` · Customers and research

Example: Give it survey answers and kitchen diaries about recipes people skipped. See which reasons appear in both and what change to try first.

- **Bring** Research notes · metrics · support tickets · observations
- **Steps** Group signals by customer job and friction → Link each claim to available evidence → Score confidence and business relevance → Surface contradictions → Form opportunity statements and next experiments
- **Produces** Opportunity solution tree · evidence-to-opportunity map

### Document Ingestion Intake
ID: `multi-format-document-ingestion` · Documents and writing

Example: Give it a washing machine manual, warranty, and receipt. Get a short guide to the pages that explain repairs and coverage.

- **Bring** PDFs · spreadsheets · text files · contracts · authorized document access
- **Steps** Inventory files and provenance → Extract accessible text and structure → Normalize sections and metadata → Preserve source references and version dates → Flag inaccessible scanned or password-protected files
- **Produces** Normalized document index · section summaries · source map

### OCR Extraction Lens
ID: `ocr-and-structured-extraction` · Documents and writing

Example: Give it a photo of a taxi receipt. Get the date, trip number, and fare as editable text, with any blurry digits flagged for review.

- **Bring** Scans · image files · expected fields · sample schema
- **Steps** Check image quality and language support → Use available OCR tools only with permission → Extract target fields and coordinates when supported → Validate formats and low-confidence values → Route uncertain fields to manual review
- **Produces** Structured extraction JSON · field-confidence report

### Knowledge Graph Constellation
ID: `knowledge-graph-construction` · Documents and writing

Example: Give it old family letters. See a family tree with a reference to the letter that supports each connection.

- **Bring** Documents · entities · identifiers · relationship definitions
- **Steps** Define the graph schema → Extract entities and candidate links → Deduplicate identifiers → Attach source evidence to each edge → Identify central nodes and missing relationships
- **Produces** Entity-relationship graph · provenance map · query examples

### Semantic Search Pathfinder
ID: `semantic-and-context-aware-retrieval` · Documents and writing

Example: Ask when your dog last went to the groomer. Get an answer from your receipts and notes with a link to the record it came from.

- **Bring** Authorized knowledge corpus · question · access policies · freshness requirements
- **Steps** Interpret the information need → Apply source permissions before retrieval → Choose keyword or semantic strategy → Rank passages by relevance and recency → Synthesize with exact citations and unresolved gaps
- **Produces** Cited answer · retrieval trace · coverage assessment

### PRD Blueprint
ID: `prd-and-specification-writing` · Product planning

Example: Describe how diners should split a bill. Get a feature brief that explains who pays for shared items and how to test the total.

- **Bring** Customer notes · constraints · desired outcome · baseline metrics
- **Steps** State problem and target users → Convert observations into evidence-backed requirements → Define non-goals and dependencies → Specify success metrics and acceptance criteria → List decisions and gaps for review
- **Produces** PRD · acceptance criteria · measurement plan

### Journey Mapping Trail
ID: `end-to-end-journey-and-workflow-mapping` · Product planning

Example: Share what happens when a courier misses a return pickup. Get a map of each step and who handles problems along the way.

- **Bring** Personas · process notes · service states · support contacts
- **Steps** Define start and end states → List actions, touchpoints and system transitions → Identify friction and failure paths → Show frontstage/backstage dependencies → Propose measurement points
- **Produces** Journey map · swimlane · pain-point inventory

### Product Roadmap Horizon
ID: `outcome-oriented-roadmapping` · Product planning

Example: Tell it why readers stop using your book app. Get a plan that puts the changes most likely to help readers finish books first.

- **Bring** North-star metric · strategies · initiatives · capacity constraints
- **Steps** Define measurable outcomes → Group opportunities into strategic bets → Assess dependencies and risk → Sequence learning and releases → Name decision checkpoints
- **Produces** Outcome roadmap · milestone hypotheses · dependency map

### Prioritization Summit
ID: `opportunity-sizing-and-prioritization` · Product planning

Example: Compare shared grocery lists with a quick reorder button. Get a ranking that weighs how many people each idea helps against the work it takes.

- **Bring** Opportunity list · customer impact signals · implementation estimates
- **Steps** Choose scoring criteria and weights → Capture supporting evidence → Evaluate impact, confidence, effort and risk → Show sensitivity to uncertain scores → Recommend a decision and next validation step
- **Produces** Priority matrix · decision rationale · assumption list

### Experiment Design Catalyst
ID: `hypothesis-and-experiment-design` · Product planning

Example: Propose a new cinema seat picker. Get a plan to compare it with the old layout and measure how many visitors finish booking.

- **Bring** Hypothesis · population · baseline · metric definition · guardrails
- **Steps** Declare intervention and control → Define eligibility and assignment → Specify primary metric and guardrails → Plan exposure logging and sample-size review → Define stopping and decision rules
- **Produces** Experiment design brief · event instrumentation plan

### API Planning Bridge
ID: `api-design-and-integration-planning` · Software and testing

Example: Describe how a bus ticket app asks another service to reserve a seat. Get a step-by-step plan for what happens if the reply is delayed or the app tries again.

- **Bring** System context · API documentation · payloads · security requirements
- **Steps** Define actors and trust boundary → List request and response contracts → Specify auth, retries, rate limits and idempotency → Plan error handling and observability → Define staged verification and rollback
- **Produces** Integration contract checklist · sequence flow · test matrix

### App Prototyping Foundry
ID: `rapid-application-prototyping` · Software and testing

Example: Describe a pizza checkout with pickup and delivery. Get a small web page you can click through to check the price and address field.

- **Bring** Problem statement · users · preferred stack · feature scope
- **Steps** Constrain the smallest useful slice → Draft UI and data entities → Generate runnable scaffolding when coding tools are available → Implement representative happy and error paths → Explain setup, test and missing integrations
- **Produces** Prototype source · run instructions · known limitations

### Codebase Exploration Lantern
ID: `codebase-navigation-and-explanation` · Software and testing

Example: Point it at a podcast app’s code. See where the Save button stores an episode and which other buttons use the same code.

- **Bring** Repository access · entry points · user question · runtime stack
- **Steps** Map directories and dependencies → Identify entry points and request paths → Trace key data structures → Summarize architectural tradeoffs → Cite file paths and exact symbols
- **Produces** Codebase guide · key call graph · question-specific walkthrough

### System Architecture Keystone
ID: `system-architecture-and-data-flow-mapping` · Software and testing

Example: Describe how your app uploads a photo. Get a diagram showing where the photo goes and what each part does if the connection drops.

- **Bring** Requirements · throughput expectations · constraints · existing systems
- **Steps** Clarify functional and nonfunctional needs → Define components and data boundaries → Model synchronous and async flows → Identify failure modes and observability → Explain tradeoffs and open questions
- **Produces** Architecture decision record · data-flow diagram · interface map

### Debugging & QA Sentinel
ID: `debugging-testing-and-qa` · Software and testing

Example: Show it a chat app that displays the same message twice after a timeout. Get steps to reproduce the problem and checks to confirm the fix.

- **Bring** Bug report · logs · reproduction · code access · expected behavior
- **Steps** Form a minimal reproduction → Compare observed and expected states → Narrow likely causes using evidence → Propose instrumentation and targeted fixes → Define regression tests and rollback
- **Produces** Bug triage report · reproduction steps · regression checklist

### Release Readiness Runway
ID: `deployment-and-release-readiness` · Software and testing

Example: Share your plan to update a shop scanner before opening. Get a checklist for deciding when it’s safe to update and how to restore the old version.

- **Bring** Release scope · changelog · test evidence · deployment steps
- **Steps** Review prerequisites and risks → Verify QA, performance and security gates → Plan phased rollout and monitoring → Document rollback and customer communications → Record go/no-go ownership
- **Produces** Release readiness checklist · runbook · rollback plan

### UX Wireframing Canvas
ID: `wireframing-and-ux-exploration` · Design and diagrams

Example: Describe a laundry pickup form regular customers use every week. Get a simple screen sketch that shows where they can confirm or change their address.

- **Bring** Persona · task · accessibility needs · current screen behavior
- **Steps** Map key user decisions → Sketch multiple interaction patterns → Critique information hierarchy → Check accessibility and edge cases → Select assumptions to validate in usability tests
- **Produces** UX exploration brief · annotated wireframe outline

### Interactive Prototyping Playground
ID: `interactive-prototype-construction` · Design and diagrams

Example: Describe booking a tennis court that someone else can reserve first. Get a clickable mockup of choosing a time, losing the slot, and picking another.

- **Bring** Interaction spec · designs · component library · development environment
- **Steps** Choose target flows → Create simple navigable screens using supported tools → Bind representative state changes → Show validation and error paths → Run a basic usability walkthrough
- **Produces** Prototype source or link · flow notes · test scenarios

### Architecture Diagrams Schematic
ID: `architecture-and-sequence-diagrams` · Design and diagrams

Example: Describe how a front desk asks a resident to approve a visitor. Get a diagram showing each message and what happens if nobody answers.

- **Bring** Components · actors · requests · system boundaries
- **Steps** Pick diagram style appropriate to question → Define participant names → Draw happy path and exception path → Annotate trust and data boundaries → Cross-check diagrams against requirements
- **Produces** Mermaid or SVG diagram · textual explanation

### Technical Illustration Sculpt
ID: `technical-illustrations-and-cad-assets` · Design and diagrams

Example: Give it the measurements of a shelf and a wall opening. Get a dimensioned drawing to check whether the shelf fits.

- **Bring** Target object · dimensions · geometry constraints · desired output format
- **Steps** Identify required views and scale → Define materials and spatial relationships → Generate geometry with an available CAD or illustration tool → Validate dimensions and exported formats → Document approximations
- **Produces** CAD model or illustrated asset · design notes · verification checklist

### Agent Coordination Ensemble
ID: `multi-agent-task-decomposition` · Automating tasks

Example: Describe a party you need to plan. Get a task list showing what can happen at the same time and what must wait for the guest count.

- **Bring** Goal · deliverable · available tools · permissions · deadlines
- **Steps** Define success criteria → Decompose independent and dependent tasks → Assign clear contracts to specialist agents → Establish checkpoints and escalation → Reconcile outputs into one decision
- **Produces** Task dependency graph · agent briefs · integration checklist

### Task Orchestration Tempo
ID: `task-and-routine-orchestration` · Automating tasks

Example: Describe when you water a fern and how you tell if the soil is damp. Get a reminder plan that handles wet, dry, and unknown soil conditions.

- **Bring** Trigger conditions · authorized systems · desired outcome · owner
- **Steps** Define triggers and cadence → Enumerate actions and idempotency boundaries → Add human approvals for external writes → Configure failure and retry policy → Record run history and disable controls
- **Produces** Routine definition · execution plan · monitoring checklist

### Browser Automation Pilot
ID: `browser-and-api-task-automation` · Automating tasks

Example: Describe how you save a monthly file from a website you can access. Get a repeatable set of steps that checks the month and avoids duplicate downloads.

- **Bring** Authorized target · workflow steps · data schema · login constraints
- **Steps** Confirm access scope → Prefer stable APIs when available → Model browser steps and failure recovery → Restrict credentials and side effects → Add preview, approval and audit for writes
- **Produces** Automation plan · tested script where supported · audit requirements

### Workflow Chaining Relay
ID: `composable-tool-and-workflow-chains` · Automating tasks

Example: Show it a flight confirmation. Get a plan that reads the flight details, checks the time zone, and puts them in a calendar draft for review.

- **Bring** Outcome · available capabilities · input and output schemas
- **Steps** Define task graph and contracts → Check tool availability → Pass typed outputs between steps → Validate intermediate results → Add retries and human review → Record provenance
- **Produces** Workflow DAG · capability bindings · final artifact

### Permission Controls Vault
ID: `permission-scoped-execution-and-controls` · Automating tasks

Example: Describe a household app with a shared chores list and private notes. Get a list of what guests and residents can view or change.

- **Bring** Actors · resource scope · data classification · action categories
- **Steps** Inventory sensitive operations → Assign least-privilege scopes → Separate read from write actions → Add approval checkpoints and revocation → Design audit logging and retention
- **Produces** Permission matrix · action policy · audit checklist

### SQL Analysis Quarry
ID: `sql-and-structured-data-analysis` · Data and reports

Example: Give it a shop’s sales spreadsheet with refunds. Get a table of sales by category and see how including refunds changes the totals.

- **Bring** Schema · CSV or SQL source · business questions · metric definitions
- **Steps** Validate schema and data access → Profile nulls and duplicates → Define trustworthy aggregates → Run queries when SQL tools are available → Analyze segments and uncertainty
- **Produces** SQL queries · analytic memo · reproducible tables

### Dashboard Reporting Panorama
ID: `dashboards-and-visual-reporting` · Data and reports

Example: Give it a week of electricity readings. Get a simple chart layout that makes the evening spikes easy to spot.

- **Bring** Approved dataset · metrics · audience · reporting cadence
- **Steps** Clarify decisions the dashboard supports → Define KPIs and denominators → Choose useful chart types → Surface changes and data-quality caveats → Validate filters and refresh criteria
- **Produces** Dashboard specification · charts where runtime exists

### Funnel Diagnostics Pulse
ID: `funnel-retention-and-operational-diagnostics` · Data and reports

Example: Share course sign-up and lesson records. See where learners stop and which missing records might explain the drop.

- **Bring** Event schema · exposure logs · time window · cohorts
- **Steps** Define consistent funnel stages → Check instrumentation and identity stitching → Compare drop-offs and cohorts → Inspect retention and lag effects → Recommend focused interventions and experiments
- **Produces** Funnel analysis · retention hypotheses · instrumentation gaps

### Agent Evaluation Benchmark
ID: `llm-and-agent-evaluation` · Data and reports

Example: Give it draft AI replies and the policy those replies should follow. Get a scorecard showing wrong answers and missing references.

- **Bring** Agent outputs · benchmark cases · rubrics · model settings
- **Steps** Define failure taxonomy → Build representative eval cases → Score correctness and safety → Compare revisions on holdouts → Review regressions with human oversight
- **Produces** Evaluation plan · case set · scored report when tests run

### Forecast Modeling Outlook
ID: `forecasting-and-scenario-modeling` · Data and reports

Example: Give it possible airfares and the number of people travelling. See how the trip cost changes in a low, middle, and high scenario.

- **Bring** Baseline dataset · assumptions · unit economics · time horizon
- **Steps** Define drivers and units → Build best-base-worst cases → Stress-test sensitive inputs → Estimate confidence ranges where justified → Identify decisions triggered by thresholds
- **Produces** Scenario model · sensitivity table · assumptions log

### Billing Workflows Ledger
ID: `billing-and-invoicing-workflows` · Running a business

Example: Describe a studio membership renewal. Get a flowchart showing when staff mark an invoice paid and what they review if the payment fails.

- **Bring** Customer plan · billing events · tax rules · payment provider contracts
- **Steps** Map billable events and invoice states → Define tax and currency requirements → Specify retries and reconciliation → Add approvals and audit → Test exceptional conditions before deployment
- **Produces** Billing workflow design · state model · test matrix

### Unit Economics Balance
ID: `unit-economics-and-financial-modeling` · Running a business

Example: Give it a bakery’s cake price, ingredients, packaging, and delivery costs. See how much is left from each sale as delivery gets more expensive.

- **Bring** Revenue · direct costs · acquisition assumptions · cohort behavior
- **Steps** Choose meaningful cost and revenue units → Calculate contribution margin when data supplied → Distinguish CAC, retention and gross margin → Stress-test assumptions → Propose commercial levers
- **Produces** Unit economics model · sensitivity analysis · decision memo

### Operations Planning Cockpit
ID: `operational-command-center-design` · Running a business

Example: Share a repair queue and who is on duty. Get a layout for a board that shows which jobs are urgent, assigned, or waiting.

- **Bring** Objectives · team updates · incidents · service metrics
- **Steps** Identify operating KPIs and thresholds → Map commitments and owners → Design a decision-first dashboard → Add alerting and escalation paths → Separate operational facts from recommendations
- **Produces** Operations cockpit specification · action register

### Resource Planning Cadence
ID: `time-and-resource-planning` · Running a business

Example: Give it a café’s shifts and busiest hours. See which hours are short-staffed and how moving a shift changes coverage.

- **Bring** Milestones · staffing · skill constraints · dependencies
- **Steps** Estimate work items → Map available capacity → Identify critical dependencies → Plan sequencing and buffers → Define replanning triggers
- **Produces** Capacity plan · staffing scenarios · dependency chart

### Speech Transcription Scribe
ID: `speech-transcription-and-meeting-notes` · Audio and video

Example: Give it a recording of a meeting. Get a written record of what was said, a list of decisions, and follow-up tasks.

- **Bring** Audio with authorized recording consent · languages · diarization needs
- **Steps** Confirm consent and access → Use a speech-to-text engine if available → Preserve timestamps and speaker uncertainty → Extract decisions and action items → Verify names and consequential claims
- **Produces** Timestamped transcript · decision log · follow-up list

### Voice Generation Chorus
ID: `text-to-speech-and-voice-interfaces` · Audio and video

Example: Give it a bedtime story and describe where the narrator should pause. Get a spoken version to review for pace and pronunciation.

- **Bring** Approved text · voice selection · language · output format
- **Steps** Check rights to use voice and content → Select a supported TTS runtime → Generate and inspect audio → Normalize pacing and pronunciation → Export the requested format
- **Produces** Audio file · pronunciation notes · generation metadata

### Audio Separation Studio
ID: `audio-separation-and-editing` · Audio and video

Example: Give it your band’s rehearsal recording. Separate the vocals from the instruments so the singer can practise with the backing track.

- **Bring** Audio source · desired stems · quality and usage rights
- **Steps** Verify permissions for audio use → Choose a compatible stem-separation runtime → Identify target stems → Render and compare audible artifacts → Export stems with quality caveats
- **Produces** Isolated stems · mix notes · processing metadata

### Video Creation Storyboard
ID: `video-demos-and-educational-content` · Audio and video

Example: Give it the steps for making tomato toast. Get a shot-by-shot plan with captions timed for a short cooking video.

- **Bring** Script · product access · assets · target channels
- **Steps** Define audience and storyboard → Gather approved screenshots or recordings → Capture or generate media with available runtimes → Edit captions and sequencing → Verify claims, consent and licensing
- **Produces** Storyboard · render files when media tools are available · publishing checklist

### SEO Research Radar
ID: `seo-and-discoverability-research` · Marketing and sales

Example: Give it a web page about a local walk. Get suggestions for the page title and the details people look for, like distance and where the walk starts.

- **Bring** Website · audience · target keywords · performance metrics
- **Steps** Inspect available pages and technical signals → Map intent to keywords → Identify content and technical gaps → Prioritize recommendations → Define measurement and review cadence
- **Produces** SEO audit · content opportunity backlog

### Launch Planning Launchpad
ID: `launch-and-channel-planning` · Marketing and sales

Example: Describe a bike rental launch at a station and on campus. Get a list of where to announce it, what to say, and what to check before launch.

- **Bring** Target segment · product promise · launch constraints · channels
- **Steps** Define launch goals and offer → Map audiences and channels → Sequence rollout workstreams → Define go/no-go checklist and owner → Specify success and rollback metrics
- **Produces** Launch plan · messaging matrix · go/no-go checklist

### Campaign Content Amplifier
ID: `campaigns-and-content-production` · Marketing and sales

Example: Tell it your florist can deliver today if people order by 2 pm. Get an email and a WhatsApp draft that both make the deadline clear.

- **Bring** Value proposition · brand guidance · customer evidence · audience
- **Steps** Define campaign message hierarchy → Draft channel-specific copy → Create reusable assets with supported tools → Design approval and experimentation → Check claims against evidence
- **Produces** Campaign briefs · draft copy · creative asset specs

### Growth Experiments Momentum
ID: `conversion-and-growth-experimentation` · Marketing and sales

Example: Show it where sellers stop while listing an item. Get ideas to test, like letting them add a photo later, and a way to measure whether more people finish.

- **Bring** Channel and funnel data · segment mix · guardrail metrics
- **Steps** Map the acquisition-to-activation funnel → Locate high-confidence friction → Prioritize growth hypotheses → Design a controlled test → Track incrementality and downstream retention
- **Produces** Growth experiment backlog · measurement plan

### Career Research Scout
ID: `career-and-opportunity-research` · Jobs and interviews

Example: Share your experience, location preferences, and a few job listings. Get a shortlist that explains which roles fit and which details you still need to check.

- **Bring** Candidate profile · job listings · location constraints · company data
- **Steps** Define role and experience filters → Review current postings where access exists → Assess fit without inventing qualifications → Build an application prioritization matrix → Track deadlines and links
- **Produces** Opportunity shortlist · fit analysis · application tracker

### Interview Preparation Rehearsal
ID: `interview-preparation-and-learning-plans` · Jobs and interviews

Example: Tell it how you shortened a form and reduced wait times. Get a practice answer that explains what you did and what changed.

- **Bring** Role description · company context · candidate achievements · interview round
- **Steps** Map competencies to evidence → Draft STAR stories using real metrics → Build question bank and case prompts → Run mock evaluation if supported → Identify weak spots to practice
- **Produces** Interview prep guide · STAR stories · practice plan

### Location Research Waypoint
ID: `location-and-map-based-research` · Maps and places

Example: Tell it where you are and that you need a library desk after 7 pm. Get a shortlist showing distance and which opening hours still need checking.

- **Bring** Target geography · local context · constraints · map data
- **Steps** Clarify geographic scope → Retrieve authorized or public location data → Compare suitability and accessibility → Show sources and freshness → Identify decisions requiring field verification
- **Produces** Location research brief · candidate map references

### Road Networks Gridline
ID: `road-and-network-visualization` · Maps and places

Example: Give it two driving routes to a park. Compare their time and tolls on a map so you can see what each route saves.

- **Bring** Road network data · target region · vehicle constraints
- **Steps** Define network nodes and edges → Validate topology and data freshness → Identify chokepoints and coverage gaps → Compare routing or accessibility scenarios → Produce a readable network summary
- **Produces** Network visualization plan · topology analysis · risk map

### Geospatial Visualization Terra
ID: `geospatial-data-visualization` · Maps and places

Example: Give it park counts and shade estimates by neighbourhood. Get a map layout that shows where shaded options are easiest to find.

- **Bring** Geocoded data · boundaries · desired comparisons · coordinate systems
- **Steps** Check CRS and geocode validity → Choose 2D or 3D projection → Represent density, time or categories accurately → Add legends and uncertainty → Validate sampled locations
- **Produces** Map/scene specification · visualization output when runtime available

### Field Insights Meridian
ID: `location-driven-field-insights` · Maps and places

Example: Share site notes about a confusing station entrance and a broken tap. Get a short list of issues and what to check on your next visit.

- **Bring** Site visits · field notes · GPS with consent · performance data
- **Steps** Join spatial observations to operational outcomes → Segment by site or region → Find potential spatial drivers → Propose targeted field experiments → Summarize privacy and data-quality concerns
- **Produces** Field-insights report · interventions · test plan

### No AI Slop
ID: `no-ai-slop` · Documents and writing

Example: Give it a long shop announcement. Get a shorter version that keeps the original meaning, including plans that are still uncertain.

- **Bring** A draft · An editing or audit request · Constraints on wording and scope
- **Steps** Read the bundled editorial policy. → Identify the requested operation and passage. → Edit only supported issues or report findings for an audit. → Compare the result with the source and the editorial checklist.
- **Produces** An edit or a list of findings, as requested

### Prism
ID: `prism` · Product planning

Example: Describe a plan to let AI draft customer service replies. Get a comparison of your options and a small test to run before rolling it out.

- **Bring** A product decision or draft · Who is affected · Evidence and constraints
- **Steps** Frame the decision around a user and an outcome. → Check which sources apply and what they leave unanswered. → Compare alternatives and make the strongest case against the recommendation. → Pick a small test and say what would change the decision.
- **Produces** A recommendation with alternatives · Source limits · A validation plan

### ReverseReel
ID: `reel-to-knowledge` · Audio and video

Example: Give it a short cooking video you can use. Get searchable notes with timestamps for steps like when to add the herbs.

- **Bring** A permitted clip up to three minutes long · Captions or local speech recognition
- **Steps** Check media access, file size and duration. → Read captions or transcribe the audio locally. → Extract timestamped passages and optional on-screen text. → Save a Markdown note and index the passages in SQLite. → Search for a phrase and compare the timestamp with the clip.
- **Produces** A Markdown note with its source and timestamps · Searchable passages in a local index
