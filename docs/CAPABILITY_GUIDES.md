# Power Chords capability guides

Browse all 55 skills in the [skill library](https://powerchords.lazo.tools/library.html). Open an editor to change sample inputs, preview the result and save a draft. Each guide covers setup and checks.

```bash
node scripts/capabilities-cli.mjs list
node scripts/capabilities-cli.mjs show no-ai-slop
node scripts/capabilities-cli.mjs install 10 --agent codex --project .
```

Use a skill’s name or slug to install it individually. The portable bundle and `--all` include the 52 numbered instruction packs. Skills with local dependencies use their own installers. See the [runtime guide](CODEX_RUNTIME.md) for supported inputs and verification limits.

| ID | Skill | Browser | Family | Current status |
|---|---|---|---|---|
| 01 | [Customer Discovery Compass](../capabilities/customer-problem-discovery/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#customer-problem-discovery) | Research & Discovery | Codex workspace |
| 02 | [Market Research Atlas](../capabilities/market-landscape-analysis/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#market-landscape-analysis) | Research & Discovery | Codex workspace |
| 03 | [Competitive Research Prism](../capabilities/competitive-product-teardown/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#competitive-product-teardown) | Research & Discovery | Codex workspace |
| 04 | [Sales Research Beacon](../capabilities/account-and-stakeholder-intelligence/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#account-and-stakeholder-intelligence) | Research & Discovery | Codex workspace |
| 05 | [Evidence Mapping Mosaic](../capabilities/evidence-triangulation-and-opportunity-mapping/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#evidence-triangulation-and-opportunity-mapping) | Research & Discovery | Codex workspace |
| 06 | [Document Ingestion Intake](../capabilities/multi-format-document-ingestion/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#multi-format-document-ingestion) | Document Intelligence | Codex workspace |
| 07 | [OCR Extraction Lens](../capabilities/ocr-and-structured-extraction/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#ocr-and-structured-extraction) | Document Intelligence | Codex workspace |
| 08 | [Knowledge Graph Constellation](../capabilities/knowledge-graph-construction/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#knowledge-graph-construction) | Document Intelligence | Codex workspace |
| 09 | [Semantic Search Pathfinder](../capabilities/semantic-and-context-aware-retrieval/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#semantic-and-context-aware-retrieval) | Document Intelligence | Codex workspace |
| 10 | [PRD Blueprint](../capabilities/prd-and-specification-writing/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#prd-and-specification-writing) | Product & Strategy | Codex workspace |
| 11 | [Journey Mapping Trail](../capabilities/end-to-end-journey-and-workflow-mapping/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#end-to-end-journey-and-workflow-mapping) | Product & Strategy | Codex workspace |
| 12 | [Product Roadmap Horizon](../capabilities/outcome-oriented-roadmapping/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#outcome-oriented-roadmapping) | Product & Strategy | Codex workspace |
| 13 | [Prioritization Summit](../capabilities/opportunity-sizing-and-prioritization/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#opportunity-sizing-and-prioritization) | Product & Strategy | Codex workspace |
| 14 | [Experiment Design Catalyst](../capabilities/hypothesis-and-experiment-design/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#hypothesis-and-experiment-design) | Product & Strategy | Codex workspace |
| 15 | [API Planning Bridge](../capabilities/api-design-and-integration-planning/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#api-design-and-integration-planning) | Engineering & Integration | Codex workspace |
| 16 | [App Prototyping Foundry](../capabilities/rapid-application-prototyping/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#rapid-application-prototyping) | Engineering & Integration | Codex workspace |
| 17 | [Codebase Exploration Lantern](../capabilities/codebase-navigation-and-explanation/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#codebase-navigation-and-explanation) | Engineering & Integration | Codex workspace |
| 18 | [System Architecture Keystone](../capabilities/system-architecture-and-data-flow-mapping/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#system-architecture-and-data-flow-mapping) | Engineering & Integration | Codex workspace |
| 19 | [Debugging & QA Sentinel](../capabilities/debugging-testing-and-qa/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#debugging-testing-and-qa) | Engineering & Integration | Codex workspace |
| 20 | [Release Readiness Runway](../capabilities/deployment-and-release-readiness/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#deployment-and-release-readiness) | Engineering & Integration | Codex workspace |
| 21 | [UX Wireframing Canvas](../capabilities/wireframing-and-ux-exploration/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#wireframing-and-ux-exploration) | Design & Creation | Codex workspace |
| 22 | [Interactive Prototyping Playground](../capabilities/interactive-prototype-construction/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#interactive-prototype-construction) | Design & Creation | Codex workspace |
| 23 | [Architecture Diagrams Schematic](../capabilities/architecture-and-sequence-diagrams/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#architecture-and-sequence-diagrams) | Design & Creation | Codex workspace |
| 24 | [Technical Illustration Sculpt](../capabilities/technical-illustrations-and-cad-assets/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#technical-illustrations-and-cad-assets) | Design & Creation | Codex workspace |
| 25 | [Agent Coordination Ensemble](../capabilities/multi-agent-task-decomposition/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#multi-agent-task-decomposition) | Agentic Automation | Codex workspace |
| 26 | [Task Orchestration Tempo](../capabilities/task-and-routine-orchestration/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#task-and-routine-orchestration) | Agentic Automation | Codex workspace |
| 27 | [Browser Automation Pilot](../capabilities/browser-and-api-task-automation/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#browser-and-api-task-automation) | Agentic Automation | Codex workspace |
| 28 | [Workflow Chaining Relay](../capabilities/composable-tool-and-workflow-chains/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#composable-tool-and-workflow-chains) | Agentic Automation | Codex workspace |
| 29 | [Permission Controls Vault](../capabilities/permission-scoped-execution-and-controls/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#permission-scoped-execution-and-controls) | Agentic Automation | Codex workspace |
| 30 | [SQL Analysis Quarry](../capabilities/sql-and-structured-data-analysis/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#sql-and-structured-data-analysis) | Data & Evaluation | Codex workspace |
| 31 | [Dashboard Reporting Panorama](../capabilities/dashboards-and-visual-reporting/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#dashboards-and-visual-reporting) | Data & Evaluation | Codex workspace |
| 32 | [Funnel Diagnostics Pulse](../capabilities/funnel-retention-and-operational-diagnostics/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#funnel-retention-and-operational-diagnostics) | Data & Evaluation | Codex workspace |
| 33 | [Agent Evaluation Benchmark](../capabilities/llm-and-agent-evaluation/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#llm-and-agent-evaluation) | Data & Evaluation | Codex workspace |
| 34 | [Forecast Modeling Outlook](../capabilities/forecasting-and-scenario-modeling/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#forecasting-and-scenario-modeling) | Data & Evaluation | Codex workspace |
| 35 | [Billing Workflows Ledger](../capabilities/billing-and-invoicing-workflows/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#billing-and-invoicing-workflows) | Business & Operations | Codex workspace |
| 36 | [Unit Economics Balance](../capabilities/unit-economics-and-financial-modeling/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#unit-economics-and-financial-modeling) | Business & Operations | Codex workspace |
| 37 | [Operations Planning Cockpit](../capabilities/operational-command-center-design/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#operational-command-center-design) | Business & Operations | Codex workspace |
| 38 | [Resource Planning Cadence](../capabilities/time-and-resource-planning/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#time-and-resource-planning) | Business & Operations | Codex workspace |
| 39 | [Speech Transcription Scribe](../capabilities/speech-transcription-and-meeting-notes/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#speech-transcription-and-meeting-notes) | Voice & Media | Codex workspace |
| 40 | [Voice Generation Chorus](../capabilities/text-to-speech-and-voice-interfaces/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#text-to-speech-and-voice-interfaces) | Voice & Media | Codex workspace |
| 41 | [Audio Separation Studio](../capabilities/audio-separation-and-editing/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#audio-separation-and-editing) | Voice & Media | Codex workspace |
| 42 | [Video Creation Storyboard](../capabilities/video-demos-and-educational-content/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#video-demos-and-educational-content) | Voice & Media | Codex workspace |
| 43 | [SEO Research Radar](../capabilities/seo-and-discoverability-research/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#seo-and-discoverability-research) | Marketing & Go-to-Market | Codex workspace |
| 44 | [Launch Planning Launchpad](../capabilities/launch-and-channel-planning/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#launch-and-channel-planning) | Marketing & Go-to-Market | Codex workspace |
| 45 | [Campaign Content Amplifier](../capabilities/campaigns-and-content-production/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#campaigns-and-content-production) | Marketing & Go-to-Market | Codex workspace |
| 46 | [Growth Experiments Momentum](../capabilities/conversion-and-growth-experimentation/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#conversion-and-growth-experimentation) | Marketing & Go-to-Market | Codex workspace |
| 47 | [Career Research Scout](../capabilities/career-and-opportunity-research/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#career-and-opportunity-research) | Professional Enablement | Codex workspace |
| 48 | [Interview Preparation Rehearsal](../capabilities/interview-preparation-and-learning-plans/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#interview-preparation-and-learning-plans) | Professional Enablement | Codex workspace |
| 49 | [Location Research Waypoint](../capabilities/location-and-map-based-research/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#location-and-map-based-research) | Spatial & Field Intelligence | Codex workspace |
| 50 | [Road Networks Gridline](../capabilities/road-and-network-visualization/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#road-and-network-visualization) | Spatial & Field Intelligence | Codex workspace |
| 51 | [Geospatial Visualization Terra](../capabilities/geospatial-data-visualization/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#geospatial-data-visualization) | Spatial & Field Intelligence | Codex workspace |
| 52 | [Field Insights Meridian](../capabilities/location-driven-field-insights/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#location-driven-field-insights) | Spatial & Field Intelligence | Codex workspace |
| no-ai-slop | [No AI Slop](../workflows/no-ai-slop/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#no-ai-slop) | Document Intelligence | Local agent |
| prism | [Prism](../workflows/prism/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#prism) | Product & Strategy | Local agent |
| reel-to-knowledge | [ReverseReel](../workflows/reel-to-knowledge/README.md) | [Open editor](https://powerchords.lazo.tools/editor.html#reel-to-knowledge) | Voice & Media | Local agent |

## User controls

Review the destination and dependencies before installation. Use `--dest` to target another skills folder. Only use `--force` when the installer supports it and you intend to replace an existing skill. Workroom controls use the local settings API.
