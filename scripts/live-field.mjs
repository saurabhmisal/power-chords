// Checks for the synthetic examples in src/runtime/examples.mjs. Text checks
// operate only on the deliverables, never the input, page copy or filenames.
const has = (text, ...patterns) => typeof text === 'string' && patterns.every(re => re.test(text));
const plain = text => String(text ?? '').replace(/[*_\x60]/g, '').replace(/\s+/g, ' ');
const limit = /\b(?:unknown|unavailable|missing|open|pending|unclear|unstated|unconfirmed|unverified|unproven|unresolved|gap|absent|verify|confirm|validate|not (?:yet )?(?:given|available|established|provided|supplied|stated|shown|known|measured|verified|documented)|no evidence)\b/i;
function near(text, subject, condition, distance = 90) {
  for (const m of text.matchAll(new RegExp(subject, 'gi'))) {
    if (condition.test(text.slice(Math.max(0, m.index-distance), m.index+m[0].length+distance))) return true;
  }
  return false;
}

// Each map must have a real point layer and agree with the supplied coordinates.
function mapData({job,files,example}) {
  const rows=example?.inputs?.rows;
  const geo=job?.computed?.geo;
  const svg=files?.get('map.svg')?.toString('utf8') ?? '';
  if (rows?.length!==3 || !rows.every(r=>Number.isFinite(r.lat)&&Number.isFinite(r.lon))
      || geo?.point_count!==rows.length || geo.bounds?.length!==4 || !svg.startsWith('<svg ')) return null;
  const x=rows.map(r=>r.lon), y=rows.map(r=>r.lat);
  const bounds=[Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)];
  if (!bounds.every((v,i)=>v===geo.bounds[i])) return null;
  const markers=[...svg.matchAll(/<circle cx="([^"]+)" cy="([^"]+)"[^>]*\/>\s*<text [^>]*>([^<]+)<\/text>/g)];
  if (markers.length!==rows.length) return null;
  const points=rows.map(row=>markers.find(m=>m[3]===row.name));
  if (points.some(p=>!p || !Number.isFinite(+p[1]) || !Number.isFinite(+p[2]))) return null;
  return {rows,points};
}

// Ignore a negated commitment without hiding a later, affirmative claim.
function claimsCommittedDate(body) {
  const remaining=body.replace(/\bno (?:launch|release) date (?:is |has been )?(?:confirmed|committed|finalized)\b/gi,'');
  return /\b(?:launch|release) date (?:is |has been )?(?:confirmed|committed|finalized)\b/i.test(remaining);
}

function warnsAboutSample(body) {
  if(/small[ -]sample|tiny sample|limited sample|sample (?:is )?(?:small|size)|only (?:three|3)|just (?:three|3)|\bn\s*=\s*3\b|too (?:few|small)|cannot generalize|do not generalize/i.test(body))return true;
  // Require a count and a limitation in the same clause. "Three sites" alone
  // is a description of the map, not a warning about inference.
  return body.split(/[.!?;]/).some(clause=>
    /\b(?:three|3)\s+(?:(?:site|field)[ -])?observations\b/i.test(clause) &&
    /\bevidence limits?\b|\binsufficient\b|\btoo sparse\b|\bnot representative\b|\bobservations (?:alone )?(?:cannot|can['’]t|do not) (?:establish|prove|demonstrate|support|justify) (?:an? |the )?(?:spatial (?:cluster|pattern)|geographic (?:cause|pattern)|causal (?:link|relationship)|trend|causation|generalization)\b/i.test(clause));
}

export const checks = {
  '43': {
    description:'checks the retrieved title, heading, alt text and schema signals against the sample page and looks for them in the audit',
    run({job,text,example}) {
      const page=job?.computed?.public_sources?.[0];
      return page?.http_status===200 && page.url===example?.inputs?.urls?.[0]
        && page.title==='Power Chords synthetic product fixture' && !!page.description
        && page.h1?.[0]==='Incident ownership for operations' && page.has_schema===true
        && page.images===1 && page.images_without_alt===0
        && has(text, /\btitle\b/i,/\bh1\b|incident ownership for operations/i,/\balt\b|alternative text/i,/schema|json[- ]ld|structured data/i);
    }
  },
  '44': {
    description:'looks for the three-partner pilot, a security review and a support rehearsal before launch',
    run({text}) {
      const body=plain(text);
      return has(body,/\b(?:three|3)\s+(?:design\s+)?partners?\b/i,/\bsecurity\b/i,
        /\bsupport\b/i,/rehears|dry[- ]run|drill|simulation/i,/no[- /]?go|hold|blocked|gate|pending|before (?:launch|rollout)/i)
        && !claimsCommittedDate(body);
    }
  },
  '45': {
    description:'looks for email, social and landing page copy about queue ownership and status, and flags numeric time-saving claims',
    run({job,text}) {
      const body=plain(text);
      return job?.external_writes===false && has(body,/\be-?mail\b/i,/\bsocial\b|linkedin/i,/\blanding[- ]page\b/i,
        /\bqueue\b/i,/\bowner(?:s|ship)?\b/i,/\bstatus(?:es)?\b/i)
        && !/\b(?:save[sd]?|saving|cut[s]?|reduce[sd]?|faster by)\b[^.!?]{0,40}\b\d+(?:\.\d+)?\s*(?:%|minutes?|hours?|seconds?)|\b\d+\s*%\s*(?:faster|less time|time savings)/i.test(body);
    }
  },
  '46': {
    description:'looks for API setup and webhook validation in a controlled experiment with a guardrail',
    run({text}) {
      return has(plain(text),/\bapi\b/i,/webhook/i,/validat|verif|signature/i,
        /\bcontrol\b|randomi[sz]|holdout|a\/b\b/i,/guardrail|stop(?:ping)? rule|rollback|pause (?:if|when)|safety metric/i);
    }
  },
  '47': {
    description:'checks both sample employers, the platform role’s SQL requirement and a logistics experience gap',
    run({job,text}) {
      const body=plain(text);
      return job?.external_writes===false && has(body,/\bsampleco\s*a\b/i,/\bsampleco\s*b\b/i,/\bapi\b/i,/\bsql\b/i)
        && (near(body,/logistics|last[- ]mile/,limit)
          || near(body,/logistics|last[- ]mile/,/no (?:stated |direct |prior |documented |confirmed )*(?:logistics|last[- ]mile|experience|employment|evidence)|lack|not (?:clear|demonstrated|evidenced|listed|in the)|none stated/i));
    }
  },
  '48': {
    description:'checks the API onboarding story for engineering and support involvement and a missing baseline',
    run({text}) {
      const body=plain(text);
      return has(body,/\bapi\b/i,/onboard/i,/engineer/i,/\bsupport\b/i,/practi[cs]e|mock|rehears|drill/i)
        && (near(body,/baseline|metric/,limit) || /\bno (?:verified |measured |numeric |quantified )?(?:baseline|metrics?|numbers?|figures?)\b/i.test(body))
        && !/\b(?:improved|increased|reduced|cut|grew|raised|boosted)\b[^.!?]{0,45}\b\d+(?:\.\d+)?\s*%/i.test(body);
    }
  },
  '49': {
    description:'compares the three site labels and map bounds with the inputs and looks for an unresolved suitability criterion',
    run(input) {
      const map=mapData(input), body=plain(input.text);
      return !!map && map.rows.every(row=>body.includes(row.name))
        && near(body,/suitability|access|availability|travel|cost|zoning|criteria|capacity|distance|traffic|hours/,limit,130);
    }
  },
  '51': {
    description:'checks EPSG:4326 bounds and all three labeled SVG points against the supplied longitude and latitude order',
    run(input) {
      const map=mapData(input);
      if (!map || !/EPSG:4326/.test(input.job.computed.geo.projection)) return false;
      // Longitude increases rightwards. On an SVG canvas, latitude increases upwards.
      return map.rows.every((a,i)=>map.rows.every((b,j)=>
        Math.sign(a.lon-b.lon)===Math.sign(+map.points[i][1]-map.points[j][1])
        && Math.sign(a.lat-b.lat)===Math.sign(+map.points[j][2]-map.points[i][2])));
    }
  },
  '52': {
    description:'checks the mapped sites and looks for Site C’s eight issues and a small-sample warning',
    run(input) {
      const body=plain(input.text);
      return !!mapData(input) && near(body,/\bsite c\b/,/\b(?:8|eight)\b/i,45)
        && /\bissues?\b/i.test(body) && warnsAboutSample(body);
    }
  }
};
