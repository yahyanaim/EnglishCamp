import type {LearnerDatabase} from './learners';

/**
 * Owner-editable daily caps for the services that cost money. A value saved in D1 overrides the Worker
 * variable; with nothing saved the Worker variable (or its built-in default) applies, exactly as before.
 * Saved values are bounded more tightly than Worker variables so the dashboard can never open a costly cap.
 */
export const USAGE_SETTINGS={
 coachDailyPerLearner:{env:'AI_COACH_DAILY_PER_LEARNER',min:1,max:100,label:'Coach messages per learner',unit:'messages'},
 coachDailyGlobal:{env:'AI_COACH_DAILY_GLOBAL',min:10,max:1000,label:'Coach messages, whole site',unit:'messages'},
 pronunciationDailyPerLearner:{env:'AI_PRONUNCIATION_DAILY_PER_LEARNER',min:1,max:20,label:'Pronunciation checks per learner',unit:'checks'},
 pronunciationDailyGlobal:{env:'AI_PRONUNCIATION_DAILY_GLOBAL',min:10,max:500,label:'Pronunciation checks, whole site',unit:'checks'},
 speechDailyChars:{env:'SPEECH_DAILY_CHARS_PER_LEARNER',min:1000,max:100000,label:'Natural audio per learner',unit:'characters'},
 placementDailyGlobal:{env:'PLACEMENT_AI_DAILY_GLOBAL',min:10,max:1000,label:'Placement assessments, whole site (each kind)',unit:'assessments'},
} as const;
export type UsageSettingKey=keyof typeof USAGE_SETTINGS;
export const usageSettingKeys=Object.keys(USAGE_SETTINGS) as UsageSettingKey[];
export const validUsageSetting=(key:UsageSettingKey,value:unknown)=>Number.isInteger(value)&&(value as number)>=USAGE_SETTINGS[key].min&&(value as number)<=USAGE_SETTINGS[key].max;

// Per-isolate cache: limits are read on every costly request, so one D1 read per 30 seconds per isolate is enough.
const TTL=30_000,cache=new WeakMap<object,{at:number;values:Partial<Record<UsageSettingKey,number>>}>();
export function clearUsageSettingsCache(db:LearnerDatabase){cache.delete(db as object);}
export async function savedUsageSettings(db:LearnerDatabase,fresh=false){
 const hit=cache.get(db as object);if(!fresh&&hit&&Date.now()-hit.at<TTL)return hit.values;
 const values:Partial<Record<UsageSettingKey,number>>={};
 try{
  const row=await db.prepare("SELECT json_group_object(key,value) payload FROM cloud_usage_settings").first<{payload:string}>();
  for(const[key,value]of Object.entries(JSON.parse(row?.payload||'{}')))if(key in USAGE_SETTINGS&&validUsageSetting(key as UsageSettingKey,value))values[key as UsageSettingKey]=value as number;
 }catch{/* Table missing or unreadable: fall back to Worker variables. */}
 cache.set(db as object,{at:Date.now(),values});return values;
}
/** The env the limit functions read, with saved owner values laid over the Worker variables. */
export async function withUsageOverrides<T extends object>(db:LearnerDatabase,env:T|undefined):Promise<T>{
 const saved=await savedUsageSettings(db),overlay:Record<string,string>={};
 for(const[key,value]of Object.entries(saved))overlay[USAGE_SETTINGS[key as UsageSettingKey].env]=String(value);
 return {...(env||{}),...overlay} as T;
}
