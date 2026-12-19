import {liveChecks} from './live-checks.mjs';
// Scope: the optional local CapabilityRuntime, not the downloaded instructions or
// the separate Workroom templates. A verifier assertion describes a test, never a pass.
import guides from '../data/capability-guides.json' with {type: 'json'};

const engine = 'src/runtime/engine.mjs';
const artifacts = 'src/runtime/artifacts.mjs';
const native = 'scripts/runtime/native.py';
const network = 'src/runtime/network.mjs';
const pipeline = 'src/runtime/pipeline.mjs';
const runtimeTests = 'test/runtime.test.mjs';
const nativeTests = 'test/runtime-native.test.mjs';
const breadthTests = 'test/runtime-breadth.test.mjs';
const policyTests = 'test/runtime-refund.test.mjs';
const liveVerifier = 'scripts/verify-runtime.mjs';
const byId = new Map(guides.capabilities.map(c => [c.id, c]));

function entry(route, automated, limit, ...files) {
  return {route, automated, limit, files};
}

function draft(route, limit) {
  return entry(route, null, limit, breadthTests);
}

function graph(route, limit) {
  return entry(route,
    'The renderer requires 1 to 40 distinct nodes, at most 100 links and a declared node at each end of every link.',
    limit, artifacts, runtimeTests);
}

function preview(route, limit) {
  return entry(route, 'The run requires an HTML file and checks generated file names, types and sizes.', limit);
}

// In the offline suite, these paths stop before optional tools or HTTP access.
const rejectionOnly = {
  '07':'a missing image',
  '09':'a request to use a remote URL',
  '39':'a missing audio file',
  '40':'a script over 6,000 characters',
  '41':'a missing audio file',
  '42':'a storyboard with only one scene',
  '43':'a missing URL'
};

const coverage = {
  '01': draft(
    'Codex turns customer notes into a problem brief, ranked pain points and interview questions.',
    'Compare the ranking with the original observations. The runtime does not count how many customers reported each problem.'),
  '02': draft(
    'Codex uses the supplied estimates and sources to draft market scenarios and list assumptions.',
    'Recalculate each market size and check the source date. There is no separate market sizing calculator.'),
  '03': draft(
    'Codex compares the available product evidence and drafts a feature matrix with supporting observations.',
    'Verify prices and feature availability against dated evidence for the same plan and region.'),
  '04': draft(
    'Codex organizes account notes into a brief, a stakeholder map and a list of open decisions.',
    'Confirm decision rights and approval status from the notes. A job title alone cannot establish either.'),
  '05': graph(
    'Codex proposes links between observations and opportunities. The runtime draws the tree as an SVG.',
    'Trace each opportunity to a source and look for contradictory evidence. The graph check allows cycles.'),
  '06': entry(
    'The document reader extracts text and builds an index before Codex summarizes it. It tries OCR on PDFs with no text.',
    'The reader rejects empty text and files over 100,000 extracted characters. PDFs are limited to 100 pages, or 20 for OCR. The full task and evidence must fit within 95,000 characters.',
    'Check mixed scans page by page. A PDF with some readable text may still have missing image-only pages.',
    native),
  '07': entry(
    'Tesseract reads the first supported image and records words, confidence scores and bounding boxes for Codex.',
    'The runtime requires a PNG, JPEG or WebP image.',
    'Compare uncertain fields with the image. The runtime does not apply a minimum confidence threshold.',
    native),
  '08': graph(
    'Codex proposes entities and relationships from the supplied evidence. The runtime draws them as an SVG.',
    'Review duplicate entities and the source for each link. Valid node IDs do not establish that a relationship exists.'),
  '09': entry(
    'The reader filters documents by access, status and dates. MiniLM ranks passages and passes up to five matches to Codex.',
    'The runtime requires a match, a citation to retrieved evidence and verbatim excerpts.',
    'Confirm access labels and check that each excerpt supports the claim. Unlabelled documents default to eligible.',
    'scripts/runtime/retrieval.py', pipeline, policyTests),
  '10': draft(
    'Codex drafts requirements and acceptance criteria, lists exclusions and separates the current baseline from the proposed target. The measurement plan explains how to collect missing data.',
    'Trace requirements to decisions and test each acceptance criterion. The runtime cannot verify stakeholder sign-off.'),
  '11': graph(
    'Codex maps the customer journey and exceptions. The runtime renders the steps and handoffs as an SVG.',
    'Compare the order, owners and exception paths with recorded sessions. A valid diagram can skip a real step.'),
  '12': graph(
    'Codex lists headcount by role and the planning horizon, then explains how capacity affects sequencing. The runtime draws an SVG linking milestones to dependencies.',
    'Check for circular dependencies and verify any date or staffing commitment with the plan owner.'),
  '13': draft(
    'Codex drafts a priority matrix, decision rationale and assumptions using the supplied criteria.',
    'Recompute the scores and vary uncertain weights to see whether the ranking changes.'),
  '14': draft(
    'Codex drafts the hypothesis, experiment design and event tracking plan from the brief.',
    'Verify sample size, assignment rules and exposure events separately. The runtime does not simulate the experiment.'),
  '15': graph(
    'Codex outlines the API contract, sequence and failure paths. The runtime draws the sequence as an SVG.',
    'Test payloads, retries and error responses against an authorized test service. Diagram validation makes no API calls.'),
  '16': preview(
    'Codex generates a self-contained application for an HTML preview.',
    'Exercise form errors, state changes and reloads in a browser. The file check does not run the application.'),
  '17': graph(
    'Codex reads supplied source excerpts and proposes a call graph. The runtime renders it as an SVG.',
    'Verify each symbol and call site in the source. The runtime does not resolve imports or execute the code.'),
  '18': graph(
    'Codex describes components and data flows. The runtime renders the proposed architecture as an SVG.',
    'Compare system boundaries and data paths with deployment evidence before describing them as live.'),
  '19': entry(
    'With JavaScript source and assertions, QuickJS runs the tests. If any fail, the runtime retests the proposed fix.',
    'QuickJS runs up to 30 assertions and rejects a fix that still fails.',
    'Code needs assertions. Without code, the result is a triage report. Run the full project suite separately.',
    native, nativeTests),
  '20': draft(
    'Codex uses release evidence to draft a readiness checklist, runbook and rollback plan.',
    'Verify the build, deployment logs and rollback rehearsal. This workflow does not deploy the release.'),
  '21': preview(
    'Codex turns the proposed user flow into an annotated HTML wireframe.',
    'Review keyboard navigation, small screens and error states in a browser. The runtime only checks for a preview file.'),
  '22': preview(
    'Codex builds an HTML prototype with proposed navigation, form states and test scenarios.',
    'Try valid and invalid submissions, back navigation and recovery. No browser test runs against the generated prototype.'),
  '23': graph(
    'Codex describes the system or message sequence as nodes and links. The runtime draws the SVG.',
    'Check arrow direction and event order against the source. A valid link can still point the wrong way.'),
  '24': entry(
    'The runtime turns three numeric dimensions into a rectangular STL model. Otherwise it requires an SVG illustration.',
    'Each box dimension must be greater than zero and at most 10,000 mm.',
    'Inspect the dimensions and tolerances before fabrication. The SVG path only checks that an illustration file exists.',
    artifacts, runtimeTests),
  '25': entry(
    'Codex plans the work, the runtime draws the dependency graph and a separate Codex call reviews the plan.',
    'The renderer checks node IDs and link endpoints.',
    'Check for cycles, missing owners and unresolved findings. The reviewer does not execute the assigned tasks.',
    artifacts, runtimeTests),
  '26': entry(
    'The runtime drafts a routine. Explicit activation starts an in-memory timer for up to ten runs.',
    'Activation checks the task, rejects chains and other routines as targets and allows intervals from one minute to 14 days.',
    'Confirm the first run and its output. Active timers do not survive a server restart.',
    runtimeTests),
  '27': entry(
    'The HTTP client reads a URL directly for GET requests. It holds a proposed write for review.',
    'The client checks the target URL. Each write needs a matching single-use approval for the exact request.',
    'Verify the response and resulting state. The HTTP client does not drive an interactive browser session.',
    network, runtimeTests),
  '28': entry(
    'The runtime runs two to four skills in order, passing the previous result and any SQL rows to the next step.',
    'It rejects nested chains, schedules, HTTP writes and handoffs over 40,000 characters. A failed step stops the chain.',
    'Check that each step interpreted the previous output correctly. Preserving data cannot guarantee its meaning.',
    pipeline, policyTests, breadthTests),
  '29': entry(
    'The runtime classifies proposed actions as reads, writes requiring approval or publications requiring release approval.',
    'It records a decision per action. Omitting the actions field selects sample actions. An empty list produces no decisions.',
    'Compare decisions with the actual permissions in the target service. This report does not change access controls.'),
  '30': entry(
    'SQLite runs the supplied query or a Codex draft against an in-memory table, then saves the query and rows.',
    'The database blocks writes and file attachments and rejects results over 1,000 rows.',
    'Review filters, grouping and column types. A read-only query can still answer the wrong question.',
    native, nativeTests),
  '31': entry(
    'The calculator summarizes numeric columns and plots a series when available. The runtime builds a filterable HTML dashboard.',
    'It requires 1 to 5,000 input rows and records both the total row count and the number shown.',
    'Filtering hides table rows without changing the chart or totals. Check totals against all rows. The preview shows up to 1,000.',
    native, artifacts, breadthTests),
  '32': entry(
    'The calculator uses ordered stage counts or intersects user sets across stages to compute conversion rates.',
    'It requires stage and count or user fields and rejects negative stage counts.',
    'Check event order and cohort dates. Membership across stages alone cannot establish the order of user actions.',
    native, nativeTests),
  '33': entry(
    'The scorer grades supplied answers or generates up to six live answers, then reports failures and a pass rate.',
    'Each of 1 to 100 cases needs one text or duration rule. Citation and forbidden phrase checks are optional.',
    'Use a separate rubric for reasoning and open-ended writing. The scorer only tests the specified rules.',
    'src/runtime/evaluation.mjs', breadthTests, policyTests),
  '34': entry(
    'The calculator fits a linear trend in row order and adds scenarios 15% below and above the estimate.',
    'It requires at least three numeric observations.',
    'Check that periods are equally spaced and compare with held-out data. The scenario spread is a fixed assumption.',
    native, nativeTests),
  '35': entry(
    'A local state machine totals line items, applies the supplied tax rate and records invoice events.',
    'It validates quantities, prices, the tax rate and allowed event transitions.',
    'An omitted rate defaults to zero. The simulation assumes an issue event unless you supply an event list. Use an empty list for a draft.',
    artifacts, runtimeTests),
  '36': entry(
    'The calculator sums revenue and cost, then computes contribution and margin across the supplied rows.',
    'It requires both columns in the first row and leaves the margin blank when revenue is zero.',
    'Check for missing or nonnumeric values before relying on the totals. The calculator treats them as zero.',
    native),
  '37': entry(
    'The runtime builds a filterable operations dashboard and summarizes numeric columns when rows or CSV are supplied.',
    'The calculator checks the row limit and records the number of rows included in the preview.',
    'Check timestamps and escalation rules. The dashboard is a snapshot. Filtering hides rows without recalculating totals.',
    native, artifacts),
  '38': entry(
    'Codex reports available, planned and remaining hours together for each team or role. For tabular inputs, the local calculator also summarizes numeric columns.',
    'For tabular input, the calculator checks row count and counts the numeric observations in each summary.',
    'Compare assignments with individual availability and dependencies. The calculator does not detect scheduling conflicts.',
    native),
  '39': entry(
    'Whisper tiny.en transcribes the audio into timed segments before Codex drafts decisions and follow-ups.',
    'The runtime requires a supported audio file and rejects an empty transcript.',
    'Listen back to verify names, speakers and commitments. The English transcription model does not identify speakers.',
    native),
  '40': entry(
    'The macOS system voice reads the text into a 22,050 Hz WAV file. The runtime records its duration.',
    'The narrator accepts 1 to 6,000 characters.',
    'Listen for mispronunciations, rushed passages and unwanted pauses. File checks cannot assess intelligibility.',
    native),
  '41': entry(
    'Demucs separates the supplied audio into vocals, drums, bass and other sounds on the local CPU.',
    'The processor rejects silent audio and clips longer than two minutes.',
    'Listen to each track for bleed and distortion, then check timing against the original mix.',
    native),
  '42': entry(
    'Codex drafts scenes and FFmpeg encodes the illustrated text slides as a silent H.264 video.',
    'The prompt requests 2 to 6 scenes. The renderer accepts up to 12, and an encoder failure stops the run.',
    'Watch for clipped titles and missing lines. The renderer limits each title to 45 characters and each body to seven lines.',
    native),
  '43': entry(
    'The reader fetches up to four supplied URLs and extracts titles, headings, metadata and image details for Codex.',
    'The audit requires a source and rejects unsuccessful HTTP responses. Tests check title extraction and missing alt attributes.',
    'Compare the raw HTML with the rendered page. Search rankings and traffic require separate measurements.',
    network, runtimeTests),
  '44': draft(
    'Codex turns the brief into a launch plan, channel messaging and a go or no-go checklist.',
    'Verify each owner, date and channel commitment. The workflow cannot confirm that a launch took place.'),
  '45': draft(
    'Codex turns the brief and channel constraints into draft copy and creative specifications.',
    'Review claims, permissions and channel limits before publication. The runtime does not submit the campaign.'),
  '46': draft(
    'Codex ranks proposed growth experiments and describes how to measure their outcomes.',
    'Check the baseline, comparison group and attribution window. The runtime does not calculate causal lift.'),
  '47': draft(
    'Codex compares opportunities with the supplied profile and drafts a shortlist and application tracker.',
    'Check listing dates and eligibility with the original sources. The workflow does not apply or contact anyone.'),
  '48': draft(
    'Codex uses role requirements and supplied experience to draft interview stories and a practice plan.',
    'Compare each claim of ownership and impact with the original experience. The runtime cannot verify career history.'),
  '49': entry(
    'Codex compares candidate sites. With geographic inputs, the local renderer also draws a coordinate map.',
    'The renderer requires usable points or lines and rejects coordinates outside longitude and latitude bounds.',
    'Confirm each candidate with a dated source. Valid coordinates do not establish availability or travel time.',
    native),
  '50': entry(
    'The renderer splits GeoJSON lines into segments and counts shared endpoints, junctions and dead ends.',
    'It checks coordinate bounds.',
    'Supply connected lines for topology. Points alone create no links, and crossings need an explicit shared vertex.',
    native),
  '51': entry(
    'The renderer plots coordinate rows, GeoJSON points or lines on an SVG scaled to the data bounds.',
    'It requires plottable coordinates and checks longitude and latitude ranges.',
    'Review omitted layers and scale. The display stretches axes independently and does not render polygons.',
    native),
  '52': entry(
    'The runtime maps geographic inputs or summarizes observations. The report pairs safe site labels with issue counts, explains sample limitations and proposes field interventions.',
    'The map checks coordinate ranges. The table calculator checks the row count when it runs.',
    'Supply non-geographic observations as structured rows. CSV goes to the map and needs coordinates. Check sampling bias and remove identifying locations.',
    native)
};

export function coverageFor(id) {
  const capability = byId.get(id);
  const record = coverage[id];
  if (!capability || !record) throw Error('Missing runtime coverage for skill ' + id);
  const {route, limit} = record;
  const automated = record.automated ??
    `The runtime requires all ${capability.outputs.length} deliverables to contain at least 20 characters each and checks that the structured output parses as JSON.`;
  const live=liveChecks.get(id);
  const files = [engine,...record.files,liveVerifier,live.source];
  if(rejectionOnly[id]) files.push('test/skill-tools.mjs');
  const offline = rejectionOnly[id]
    ? `The standard suite tests rejection of ${rejectionOnly[id]}. A separate tool test runs ${id==='43'?'a local page audit':'the native tool on sample data'} with a simulated model response.`
    : id==='27'
    ? 'The offline test checks rejection of a missing request and pauses a simulated write for approval. It cancels the request before sending.'
    : 'Offline tests check that invalid runs stop. A simulated model response exercises the workflow steps, output headings and files.';
  return {route, automated, limit, files, offline, rejectionOnly:Boolean(rejectionOnly[id]), liveCheck:live.description};
}
