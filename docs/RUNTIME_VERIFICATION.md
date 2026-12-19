# Live skill evaluation

**52/52 skills passed in one full run.** Every result on the individual skill pages comes from this run.

## Full run

**52 passed · 0 failed · 0 blocked** across 52 skills. The run started at 2026-12-19 14:56:04 UTC and finished at 2026-12-19 15:04:57 UTC. The verifier checked 226 files across the main jobs.

Each skill received one fresh synthetic case through the private Power Chords runtime. The [verifier](../scripts/verify-runtime.mjs) checked the skill ID, completion, absence of external writes, a completed Codex receipt, all required output headings and every returned file’s size and SHA-256 hash. It then applied the [skill-specific test](../scripts/live-checks.mjs). A failure records where verification stopped. A blocked case lacks enough evidence for a verdict.

## Comparison with the previous run

The [previous full run](../data/skill-live-previous.json) finished at 2026-12-19 14:54:17 UTC with 47 passes. Both runs used the same examples and stated criteria. The runtime instructions or matching rules may differ.

- **[Resource Planning Cadence](../site/capabilities/time-and-resource-planning/index.html#live-eval)** moved from Failed to Passed. The plan assigned 54 of 60 engineering hours and 14 of 20 design hours. Each team had six hours left.
- **[SEO Research Radar](../site/capabilities/seo-and-discoverability-research/index.html#live-eval)** moved from Failed to Passed. The sample page returned HTTP 200. The audit covered its title, main heading, image alt text and structured data.
- **[Launch Planning Launchpad](../site/capabilities/launch-and-channel-planning/index.html#live-eval)** moved from Failed to Passed. The plan covered the three design partners and included security review and support rehearsal as launch checks.
- **[Campaign Content Amplifier](../site/capabilities/campaigns-and-content-production/index.html#live-eval)** moved from Failed to Passed. The draft covered email, social and landing page copy. The check found no unsupported numeric time-saving claim, and the run sent nothing.
- **[Growth Experiments Momentum](../site/capabilities/conversion-and-growth-experimentation/index.html#live-eval)** moved from Failed to Passed. The experiment addressed API setup and webhook validation. The check found a comparison method and a guardrail.

## Outstanding cases

No outstanding cases remain after the latest checks.

## Full-run results by skill

Follow a skill link to see the pipeline, commands, result and manual review cases. Counts cover the main job. Nested jobs can produce additional outputs. Only files that passed the shared checks count here.

| ID | Skill | Result | Skill-specific requirement | Files | Codex calls | Tool steps |
|---|---|---|---|---:|---:|---:|
| 01 | [Customer Discovery Compass](../site/capabilities/customer-problem-discovery/index.html#live-eval) | Passed | The test checks the six-of-eight sample, spreadsheet use and the 18-minute median. | 3 | 1 | 0 |
| 02 | [Market Research Atlas](../site/capabilities/market-landscape-analysis/index.html#live-eval) | Passed | The test checks for 500 eligible companies and annual scenarios of $120,000, $300,000 and $600,000. | 3 | 1 | 0 |
| 03 | [Competitive Research Prism](../site/capabilities/competitive-product-teardown/index.html#live-eval) | Passed | The test checks the two price points, replay controls and the single-tenant limit. | 3 | 1 | 0 |
| 04 | [Sales Research Beacon](../site/capabilities/account-and-stakeholder-intelligence/index.html#live-eval) | Passed | The test looks for the CIO’s budget role, privacy approval and the single sign-on requirement. | 3 | 1 | 0 |
| 05 | [Evidence Mapping Mosaic](../site/capabilities/evidence-triangulation-and-opportunity-mapping/index.html#live-eval) | Passed | The test checks for connected retry and ownership evidence and a customer satisfied with the status page. | 4 | 1 | 0 |
| 06 | [Document Ingestion Intake](../site/capabilities/multi-format-document-ingestion/index.html#live-eval) | Passed | The test checks both source references and verifies that each extraction contains its own pilot requirement. | 4 | 1 | 1 |
| 07 | [OCR Extraction Lens](../site/capabilities/ocr-and-structured-extraction/index.html#live-eval) | Passed | The test looks for the sample document number in the extracted text. | 4 | 1 | 1 |
| 08 | [Knowledge Graph Constellation](../site/capabilities/knowledge-graph-construction/index.html#live-eval) | Passed | The test checks the customer, order, delivery, dispatcher, partner, event and incident links in the graph. | 4 | 1 | 0 |
| 09 | [Semantic Search Pathfinder](../site/capabilities/semantic-and-context-aware-retrieval/index.html#live-eval) | Passed | The test expects the first sample document to rank highest. | 4 | 1 | 1 |
| 10 | [PRD Blueprint](../site/capabilities/prd-and-specification-writing/index.html#live-eval) | Passed | The test looks for the automatic retry exclusion and an owner lookup time metric with an unknown baseline. | 3 | 1 | 0 |
| 11 | [Journey Mapping Trail](../site/capabilities/end-to-end-journey-and-workflow-mapping/index.html#live-eval) | Passed | The test checks connected journey steps and the identity, inventory and unavailable customer exceptions. | 4 | 1 | 0 |
| 12 | [Product Roadmap Horizon](../site/capabilities/outcome-oriented-roadmapping/index.html#live-eval) | Passed | The test checks the team size, partner API access and a security review in the dependency graph. | 4 | 1 | 0 |
| 13 | [Prioritization Summit](../site/capabilities/opportunity-sizing-and-prioritization/index.html#live-eval) | Passed | The test compares the ownership, validation and replay scores with impact times confidence divided by effort. | 3 | 1 | 0 |
| 14 | [Experiment Design Catalyst](../site/capabilities/hypothesis-and-experiment-design/index.html#live-eval) | Passed | The test looks for a seven-day activation window, error rate and support guardrails, and a comparison group. | 3 | 1 | 0 |
| 15 | [API Planning Bridge](../site/capabilities/api-design-and-integration-planning/index.html#live-eval) | Passed | The test checks the POST /orders fields, signed order.updated webhook and duplicate delivery handling. | 4 | 1 | 0 |
| 16 | [App Prototyping Foundry](../site/capabilities/rapid-application-prototyping/index.html#live-eval) | Passed | The test looks for partner, reference, severity, filtering, owner and resolution controls in the interactive HTML. | 4 | 1 | 0 |
| 17 | [Codebase Exploration Lantern](../site/capabilities/codebase-navigation-and-explanation/index.html#live-eval) | Passed | The test checks the call from handle to authenticate, the missing token error and the demo tenant. | 4 | 1 | 0 |
| 18 | [System Architecture Keystone](../site/capabilities/system-architecture-and-data-flow-mapping/index.html#live-eval) | Passed | The test looks for a queue in the diagram, partner and event deduplication, tenant isolation and audited replay. | 4 | 1 | 0 |
| 19 | [Debugging & QA Sentinel](../site/capabilities/debugging-testing-and-qa/index.html#live-eval) | Passed | The test requires the discount example to pass its regression checks. | 6 | 1 | 2 |
| 20 | [Release Readiness Runway](../site/capabilities/deployment-and-release-readiness/index.html#live-eval) | Passed | The test checks for a release hold, open security review and an untested rollback. | 3 | 1 | 0 |
| 21 | [UX Wireframing Canvas](../site/capabilities/wireframing-and-ux-exploration/index.html#live-eval) | Passed | The test checks the wireframe for an incident list, detail and empty states, ownership and retry review. | 4 | 1 | 0 |
| 22 | [Interactive Prototyping Playground](../site/capabilities/interactive-prototype-construction/index.html#live-eval) | Passed | The test checks for company and API steps, navigation, validation and confirmation in self-contained HTML. | 4 | 1 | 0 |
| 23 | [Architecture Diagrams Schematic](../site/capabilities/architecture-and-sequence-diagrams/index.html#live-eval) | Passed | The test checks the gateway, queue and worker flow, database deduplication and HTTP 401 on signature failure. | 4 | 1 | 0 |
| 24 | [Technical Illustration Sculpt](../site/capabilities/technical-illustrations-and-cad-assets/index.html#live-eval) | Passed | The test expects a box width of 40 mm. | 5 | 1 | 0 |
| 25 | [Agent Coordination Ensemble](../site/capabilities/multi-agent-task-decomposition/index.html#live-eval) | Passed | The test requires two Codex receipts. | 5 | 2 | 0 |
| 26 | [Task Orchestration Tempo](../site/capabilities/task-and-routine-orchestration/index.html#live-eval) | Passed | The test verifies a daily Customer Discovery draft with the original task and no automatic activation. | 4 | 1 | 0 |
| 27 | [Browser Automation Pilot](../site/capabilities/browser-and-api-task-automation/index.html#live-eval) | Passed | The test checks an HTTP 200 response from the exact sample GET target and verifies no write took place. | 5 | 1 | 0 |
| 28 | [Workflow Chaining Relay](../site/capabilities/composable-tool-and-workflow-chains/index.html#live-eval) | Passed | The test compares the dashboard rows with the SQL results and checks the total. | 7 | 1 | 0 |
| 29 | [Permission Controls Vault](../site/capabilities/permission-scoped-execution-and-controls/index.html#live-eval) | Passed | The test requires a publication decision that blocks release pending approval. | 4 | 1 | 0 |
| 30 | [SQL Analysis Quarry](../site/capabilities/sql-and-structured-data-analysis/index.html#live-eval) | Passed | The test expects the sample rows to total 6,050 in revenue. | 5 | 1 | 1 |
| 31 | [Dashboard Reporting Panorama](../site/capabilities/dashboards-and-visual-reporting/index.html#live-eval) | Passed | The test checks the four revenue rows, their 6,050 total, a four-point chart and the table filter. | 7 | 1 | 1 |
| 32 | [Funnel Diagnostics Pulse](../site/capabilities/funnel-retention-and-operational-diagnostics/index.html#live-eval) | Passed | The test expects 25% conversion at the second stage. | 5 | 1 | 1 |
| 33 | [Agent Evaluation Benchmark](../site/capabilities/llm-and-agent-evaluation/index.html#live-eval) | Passed | The test requires both sample prompts to receive passing Codex answers. | 4 | 3 | 0 |
| 34 | [Forecast Modeling Outlook](../site/capabilities/forecasting-and-scenario-modeling/index.html#live-eval) | Passed | The test expects a next-period estimate of 2,000. | 5 | 1 | 1 |
| 35 | [Billing Workflows Ledger](../site/capabilities/billing-and-invoicing-workflows/index.html#live-eval) | Passed | The test checks the sample total of 1,375 and the final paid state. | 5 | 1 | 1 |
| 36 | [Unit Economics Balance](../site/capabilities/unit-economics-and-financial-modeling/index.html#live-eval) | Passed | The test expects a contribution of 2,700. | 5 | 1 | 1 |
| 37 | [Operations Planning Cockpit](../site/capabilities/operational-command-center-design/index.html#live-eval) | Passed | The test checks both incident rows and their owners, plus a note that the dashboard is a snapshot. | 6 | 1 | 1 |
| 38 | [Resource Planning Cadence](../site/capabilities/time-and-resource-planning/index.html#live-eval) | Passed | The test checks 54 of 60 engineering hours, 14 of 20 design hours and six hours of spare capacity. | 3 | 1 | 0 |
| 39 | [Speech Transcription Scribe](../site/capabilities/speech-transcription-and-meeting-notes/index.html#live-eval) | Passed | The test looks for “prototype” followed by “Friday” in the transcript. | 5 | 1 | 1 |
| 40 | [Voice Generation Chorus](../site/capabilities/text-to-speech-and-voice-interfaces/index.html#live-eval) | Passed | The test checks the WAV header and a duration over two seconds. | 5 | 1 | 1 |
| 41 | [Audio Separation Studio](../site/capabilities/audio-separation-and-editing/index.html#live-eval) | Passed | The test checks for four named WAV tracks over 10,000 bytes each. | 8 | 1 | 1 |
| 42 | [Video Creation Storyboard](../site/capabilities/video-demos-and-educational-content/index.html#live-eval) | Passed | The test checks the MP4 file header. | 6 | 1 | 1 |
| 43 | [SEO Research Radar](../site/capabilities/seo-and-discoverability-research/index.html#live-eval) | Passed | The test checks the retrieved title, heading, alt text and schema signals against the sample page and looks for them in the audit. | 4 | 1 | 1 |
| 44 | [Launch Planning Launchpad](../site/capabilities/launch-and-channel-planning/index.html#live-eval) | Passed | The test looks for the three-partner pilot, a security review and a support rehearsal before launch. | 3 | 1 | 0 |
| 45 | [Campaign Content Amplifier](../site/capabilities/campaigns-and-content-production/index.html#live-eval) | Passed | The test looks for email, social and landing page copy about queue ownership and status, and flags numeric time-saving claims. | 3 | 1 | 0 |
| 46 | [Growth Experiments Momentum](../site/capabilities/conversion-and-growth-experimentation/index.html#live-eval) | Passed | The test looks for API setup and webhook validation in a controlled experiment with a guardrail. | 3 | 1 | 0 |
| 47 | [Career Research Scout](../site/capabilities/career-and-opportunity-research/index.html#live-eval) | Passed | The test checks both sample employers, the platform role’s SQL requirement and a logistics experience gap. | 3 | 1 | 0 |
| 48 | [Interview Preparation Rehearsal](../site/capabilities/interview-preparation-and-learning-plans/index.html#live-eval) | Passed | The test checks the API onboarding story for engineering and support involvement and a missing baseline. | 3 | 1 | 0 |
| 49 | [Location Research Waypoint](../site/capabilities/location-and-map-based-research/index.html#live-eval) | Passed | The test compares the three site labels and map bounds with the inputs and looks for an unresolved suitability criterion. | 5 | 1 | 1 |
| 50 | [Road Networks Gridline](../site/capabilities/road-and-network-visualization/index.html#live-eval) | Passed | The test expects four nodes and three links in the sample network. | 6 | 1 | 1 |
| 51 | [Geospatial Visualization Terra](../site/capabilities/geospatial-data-visualization/index.html#live-eval) | Passed | The test checks EPSG:4326 bounds and all three labeled SVG points against the supplied longitude and latitude order. | 6 | 1 | 1 |
| 52 | [Field Insights Meridian](../site/capabilities/location-driven-field-insights/index.html#live-eval) | Passed | The test checks the mapped sites and looks for Site C’s eight issues and a small-sample warning. | 5 | 1 | 1 |

## How to interpret this run

A pass covers the listed example. Text checks can miss alternate wording or accept a matching phrase out of context. Static checks on generated interfaces inspect markup and data. Review the interaction in a browser before relying on it. These tests do not establish production accuracy, third-party integrations or invocation in every supported agent. The two separately installed workflows remain outside the 52-skill runtime suite.

## Reproduce

1. Follow [local runtime setup](CODEX_RUNTIME.md) and start the private preview. Run `npm run verify:runtime` in another terminal. This uses the signed-in Codex plan. The runner skips no skills and returns a nonzero exit status for failures.
2. Inspect the private verification page and receipts. A targeted command such as `npm run verify:runtime -- 10 12` creates its own report and leaves the full sweep intact.
3. Run `npm run record:live` after the complete sweep to update the [public-safe results](../data/skill-live-results.json), this report and the individual pages. The importer checks the fixture and verifier version and excludes job identifiers, prompts, raw errors and generated outputs.
4. To record a follow-up, rerun all IDs missed in the full run together. Pass the resulting private report filename to `node scripts/live-results.mjs --follow-up <filename>`.
5. Use `npm run render:live` to rebuild from a saved snapshot without a model call. Run `npm test` and review the changes locally. Keep the private runtime directory out of the site and source control.

Evaluation suite SHA-256 fingerprint `99dc8eebecff940809c3c6b99b7b74af9b9b2ca67b572d464be603ebfcdcf815`.
