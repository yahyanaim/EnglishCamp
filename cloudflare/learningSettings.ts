import type {LearnerDatabase} from './learners';

/**
 * Owner switches for the learning journey, kept in the same key/value table as the usage caps
 * (cloud_usage_settings). The usage-cap reader ignores these keys, and this reader ignores the caps.
 * A missing row means the default applies.
 */
export const LEARNING_SETTINGS={
 planPreviewLock:{min:0,max:1,default:1,label:'Require payment to unlock the full plan'},
} as const;
export type LearningSettingKey=keyof typeof LEARNING_SETTINGS;
export const learningSettingKeys=Object.keys(LEARNING_SETTINGS) as LearningSettingKey[];
export const validLearningSetting=(key:LearningSettingKey,value:unknown)=>Number.isInteger(value)&&(value as number)>=LEARNING_SETTINGS[key].min&&(value as number)<=LEARNING_SETTINGS[key].max;

export async function learningSettings(db:LearnerDatabase){
 const values={} as Record<LearningSettingKey,number>;
 for(const key of learningSettingKeys)values[key]=LEARNING_SETTINGS[key].default;
 try{
  const row=await db.prepare(`SELECT json_group_object(key,value) payload FROM cloud_usage_settings WHERE key IN (${learningSettingKeys.map(()=>'?').join(',')})`).bind(...learningSettingKeys).first<{payload:string}>();
  for(const[key,value]of Object.entries(JSON.parse(row?.payload||'{}')))if(key in LEARNING_SETTINGS&&validLearningSetting(key as LearningSettingKey,value))values[key as LearningSettingKey]=value as number;
 }catch{/* Table missing or unreadable: defaults apply. */}
 return values;
}

/** Saves owner switches with one audit row per change. Returns the number of changed settings. */
export async function saveLearningSettings(db:LearnerDatabase,input:unknown){
 if(!input||typeof input!=='object'||Array.isArray(input))return {error:'Choose the settings to save.'} as const;
 const entries=Object.entries(input as Record<string,unknown>);
 if(!entries.length||entries.length>learningSettingKeys.length)return {error:'Choose the settings to save.'} as const;
 const before=await learningSettings(db),at=Math.floor(Date.now()/1000),writes=[];
 for(const[key,value]of entries){
  if(!(key in LEARNING_SETTINGS))return {error:'Unknown setting.'} as const;
  const k=key as LearningSettingKey;
  if(!validLearningSetting(k,value))return {error:`${LEARNING_SETTINGS[k].label} has an invalid value. Nothing was saved.`} as const;
  if(before[k]===value)continue;
  writes.push(db.prepare('INSERT INTO cloud_usage_settings(key,value,updated_at) VALUES(?,?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value,updated_at=excluded.updated_at').bind(k,value,at),
   db.prepare("INSERT INTO cloud_admin_audit(at,action,detail) VALUES(?,'membership-settings',?)").bind(at,`${LEARNING_SETTINGS[k].label}: ${before[k]?'on':'off'} → ${value?'on':'off'}`));
 }
 if(writes.length)await db.batch(writes);
 return {changed:writes.length/2,settings:{...before,...Object.fromEntries(entries)} as Record<LearningSettingKey,number>} as const;
}
