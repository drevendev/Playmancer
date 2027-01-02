// Bounded feature-based Bridge experiment for versioned static catalogs.
// A route is evidence of metadata connections, not measured player usefulness.
import { findBridgeRoute } from './bridge.js';

const GROUPS = [{ key: 'mechanics', weight: .7 }, { key: 'themes', weight: .3 }];
export const BRIDGE_ROUTE_METHOD_VERSION = 'bridge-features-preview-4';
const VERSION = BRIDGE_ROUTE_METHOD_VERSION;
function decimalRatio(value) {
  const [mantissa, exponent = '0'] = String(value).split('e');
  const [whole, fraction = ''] = mantissa.split('.');
  const scale = fraction.length - Number(exponent);
  let numerator = BigInt(whole + fraction), denominator = 1n;
  if (scale > 0) denominator = 10n ** BigInt(scale);
  if (scale < 0) numerator *= 10n ** BigInt(-scale);
  return { numerator, denominator };
}
function requireId(value, name) {
  if (typeof value !== 'string' || !/^[a-z0-9]+:[a-z0-9][a-z0-9._-]*$/.test(value))
    throw new TypeError(`${name} must be a canonical game ID`);
  return value;
}
function assertFeatureList(value, name) {
  if (value === null || value === undefined) return null;
  if (!Array.isArray(value) || value.some(x => typeof x !== 'string' || !x.trim()))
    throw new TypeError(`${name} must be an array of feature strings or null`);
  if (new Set(value).size !== value.length) throw new TypeError(`duplicate ${name}`);
  return [...value];
}
function featureEvidence(a,b, includeGroups = true, leftCache = null, rightCache = null, requiredCoverageUnits = 7) {
  let coverage=0;
  let numerator=0n, denominator=1n, coverageUnits=0;
  const groups=[];
  for(const {key,weight} of GROUPS) {
    if(a[key]===null || b[key]===null) continue;
    const left=leftCache?.[key] ?? new Set(a[key]);
    const right=rightCache?.[key] ?? new Set(b[key]);
    // Pair screening is O(n²): construct explanation arrays only for chosen route steps.
    let sharedCount = 0;
    for (const feature of left) if (right.has(feature)) sharedCount++;
    const union = left.size + right.size - sharedCount;
    if (includeGroups) {
      const shared=[...left].filter(x=>right.has(x)).sort();
      const gained=[...right].filter(x=>!left.has(x)).sort();
      const lost=[...left].filter(x=>!right.has(x)).sort();
      groups.push({ group:key, shared, gained, lost });
    }
    coverage += weight;
    const units = key === 'mechanics' ? 7 : 3;
    coverageUnits += units;
    if (union) {
      numerator = numerator * BigInt(union) + BigInt(units * sharedCount) * denominator;
      denominator *= BigInt(union);
    }
  }
  // Jaccard is a rational number of feature counts. Convert it to Number once
  // for display, but keep the exact fraction for thresholds and route ordering.
  const exactSimilarity = coverageUnits >= requiredCoverageUnits
    ? { numerator, denominator: denominator * BigInt(coverageUnits) } : null;
  return { affinity: exactSimilarity === null ? null
    : Number(exactSimilarity.numerator) / Number(exactSimilarity.denominator),
    coverage, groups, exactSimilarity };
}
function classify(game, {platform, coopOnly}, exclusions, positiveOnlyPlatforms) {
  if (exclusions.has(game.id)) return 'excluded';
  let unknown = false;
  if (platform !== 'any') {
    if (game.platforms === null) unknown = true;
    else if (!game.platforms.includes(platform)) {
      // Source-backed real pilot platform lists are positive observations,
      // not exhaustive evidence of incompatibility.
      if (positiveOnlyPlatforms) unknown = true;
      else return 'fail'; // Authored synthetic profiles are exhaustive.
    }
  }
  // A confirmed negative co-op observation still defeats an unknown platform.
  if (coopOnly && game.coop === false) return 'fail';
  if (coopOnly && game.coop === null) unknown = true;
  return unknown ? 'unknown' : 'pass';
}
// Keep the dense pair-work ceiling while admitting sparse catalogs.
export function bridgeCatalogWithinLimit(catalog) {
  return Array.isArray(catalog) && catalog.length>0 && catalog.length<=2000 &&
    (catalog.length<=250 || catalog.filter(g=>g?.mechanics!=null || g?.themes!=null).length<=250);
}
export function reviewedPilot(snapshotId) {
  return snapshotId === 'multi-store-identity-alias-enrichment-127-2026-12-05' ||
    snapshotId.startsWith('wikidata-genre-pilot-') ||
    snapshotId.startsWith('multi-store-genre-pilot-') ||
    ['54-2026-11-26','58-2026-11-27','62-2026-11-27','66-2026-11-28','70-2026-11-28','74-2026-11-28','78-2026-11-29','84-2026-11-29','87-2026-11-29','90-2026-11-30','95-2026-12-01','101-2026-12-01','104-2026-12-01','107-2026-12-02','110-2026-12-02','112-2026-12-02','115-2026-12-03','116-2026-12-03','119-2026-12-03','121-2026-12-04','122-2026-12-04','125-2026-12-04','127-2026-12-05','129-2026-12-05','131-2026-12-06','133-2026-12-06','134-2026-12-06','135-2026-12-07','137-2026-12-07','138-2026-12-07','140-2026-12-08','142-2026-12-08','144-2026-12-09','146-2026-12-09','148-2026-12-10','150-2026-12-10','151-2026-12-10','152-2026-12-11','155-2026-12-11','156-2026-12-11','157-2026-12-12','158-2026-12-12','159-2026-12-12','161-2026-12-12','162-2026-12-13','166-2026-12-13','168-2026-12-13','171-2026-12-15','174-2026-12-15','175-2026-12-16','177-2026-12-16','178-2026-12-16','181-2026-12-17','182-2026-12-17','183-2026-12-17','185-2026-12-18','186-2026-12-18','187-2026-12-18','189-2026-12-19','190-2026-12-20','191-2026-12-20','192-2026-12-20','194-2026-12-21','195-2026-12-22','196-2026-12-23','198-2026-12-23','200-2026-12-23','201-2026-12-24','203-2026-12-24','204-2026-12-26','206-2026-12-26','207-2026-12-26','208-2026-12-27','209-2026-12-27','210-2026-12-27','212-2026-12-28','213-2026-12-28','214-2026-12-28','216-2026-12-28','218-2026-12-29','220-2026-12-29','221-2026-12-29','223-2026-12-30','225-2026-12-30','235-2026-12-30','241-2026-12-31','246-2026-12-31','249-2026-12-31','252-2027-01-01','256-2027-01-01','260-2027-01-01','264-2027-01-02','267-2027-01-02'].some(suffix => snapshotId === 'multi-store-identity-candidate-' + suffix);
}
export function buildBridgePreview({catalog, snapshotId, startId, endId,
    platform='any',coopOnly=false,excluded=[],maxHops=4,minSimilarity=.1}={}) {
  requireId(startId,'startId');requireId(endId,'endId');
  if(startId===endId) throw new RangeError('Bridge needs two distinct explicit favorites');
  if(typeof snapshotId!=='string' || !snapshotId.trim()) throw new TypeError('snapshotId is required');
  if(!bridgeCatalogWithinLimit(catalog)) throw new RangeError('Bridge requires 1–2,000 total records and at most 250 with recorded feature data');
  if(!Array.isArray(excluded) || excluded.some(id => typeof id!=='string') || new Set(excluded).size!==excluded.length) throw new TypeError('Invalid exclusions');
  if(typeof platform!=='string' || !platform.trim() || typeof coopOnly!=='boolean') throw new TypeError('Invalid hard constraints');
  if(!Number.isInteger(maxHops)||maxHops<1||maxHops>8) throw new RangeError('maxHops must be 1–8');
  if(typeof minSimilarity!=='number' || !Number.isFinite(minSimilarity)||minSimilarity<0||minSimilarity>1) throw new RangeError('minSimilarity must be in [0,1]');
  const ids=new Map();
  for(const raw of catalog) {
    if(!raw || typeof raw!=='object') throw new TypeError('game must be an object');
    const id=requireId(raw.id,'game id');
    if(ids.has(id)) throw new TypeError(`duplicate game ID: ${id}`);
    const normalized={id, mechanics:assertFeatureList(raw.mechanics,'mechanics'),
      themes:assertFeatureList(raw.themes,'themes'),platforms:assertFeatureList(raw.platforms,'platforms'),
      coop:raw.coop??null};
    if(![true,false,null].includes(normalized.coop)) throw new TypeError('Invalid coop metadata');
    ids.set(id,normalized);
  }
  if(!ids.has(startId)||!ids.has(endId)) throw new RangeError('Unrecognized endpoint');
  for(const id of excluded) if(!ids.has(id)) throw new TypeError('Unknown excluded game ID');
  const exclusions=new Set(excluded);
  const constraints={platform,coopOnly};
  // Only the declared CC0/owner real-pilot snapshots use non-exhaustive
  // positive platform receipts. Do not infer that policy for other fixtures.
  const positiveOnlyPlatforms = reviewedPilot(snapshotId);
  const states=new Map([...ids.values()].map(g=>[g.id,classify(g,constraints,exclusions,positiveOnlyPlatforms)]));
  const common={catalog_snapshot_id:snapshotId,route_method_version:VERSION,
    start_id:startId,end_id:endId,max_hops:maxHops,min_similarity:minSimilarity,
    constraints, excluded_candidate_ids:[...exclusions].sort(),
    eligibility:{pass:0,fail:0,unknown:0,excluded:0}};
  for(const state of states.values()) common.eligibility[state]++;
  for(const id of [startId,endId]) {
    if(states.get(id)!=='pass') return {...common,status:'unavailable-endpoint',reason:states.get(id),affected_id:id};
  }
  const eligible=[...ids.values()].filter(g=>states.get(g.id)==='pass').sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
  // Build immutable feature lookup sets once, not inside every eligible pair.
  const featuresById = new Map(eligible.map(game => [game.id, {
    mechanics: game.mechanics === null ? null : new Set(game.mechanics),
    themes: game.themes === null ? null : new Set(game.themes)
  }]));
  const edges=[];
  // An explicitly versioned real pilot can use the 30%-coverage genre signal
  // without asserting absent mechanics. The usual 70%-coverage gate remains.
  const requiredCoverageUnits = positiveOnlyPlatforms &&
    eligible.every(game => game.mechanics === null) ? 3 : 7;
  // Disjoint counts over unordered eligible pairs: unknown evidence is not zero fit.
  const pairEvidence={insufficient:0,zero_support:0,below_threshold:0,connected:0};
  const thresholdRatio = decimalRatio(minSimilarity);
  // Wholly unknown records cannot contribute edges under either coverage policy.
  // Count their pairs analytically as insufficient, not as zero support.
  const comparable=eligible.filter(g=>g.mechanics!==null || g.themes!==null);
  pairEvidence.insufficient=(eligible.length*(eligible.length-1)-comparable.length*(comparable.length-1))/2;
  for(let i=0;i<comparable.length;i++)for(let j=i+1;j<comparable.length;j++){
    const e=featureEvidence(comparable[i],comparable[j], false,
      featuresById.get(comparable[i].id), featuresById.get(comparable[j].id), requiredCoverageUnits);
    if(e.affinity===null) pairEvidence.insufficient++;
    else if(e.affinity<=0) pairEvidence.zero_support++;
    else if(e.exactSimilarity.numerator * thresholdRatio.denominator <
            thresholdRatio.numerator * e.exactSimilarity.denominator)
      pairEvidence.below_threshold++;
    else {
      pairEvidence.connected++;
      edges.push({from:comparable[i].id,to:comparable[j].id,
        similarity:e.affinity,exactSimilarity:e.exactSimilarity});
    }
  }
  common.pair_evidence=pairEvidence;
  const route=findBridgeRoute({nodes:eligible.map(g=>g.id),edges},startId,endId,{maxHops});
  if(route.status!=='route') return {...common,status:'no-route',reason:route.reason,eligible_count:eligible.length,edge_count:edges.length};
  const steps=[];
  for(let i=1;i<route.nodes.length;i++){
    const from=route.nodes[i-1],to=route.nodes[i];
    const evidence=featureEvidence(ids.get(from),ids.get(to), true, null, null, requiredCoverageUnits);
    steps.push({from,to,affinity:evidence.affinity,evidence_coverage:evidence.coverage,
      groups:evidence.groups});
  }
  return {...common,status:'route',nodes:route.nodes,hops:route.hops,
    total_cost:route.totalCost,steps,eligible_count:eligible.length,edge_count:edges.length};
}
