import {resolutionCodes} from './temporalResolutions.ts';

export const formatCodes=['CSV','XLSX','JSON','XML','GEOJSON','RDF','API','PDF','ZIP','OTHER'] as const;
const isRetiredFormat=(code:string)=>code==='PDF'||code==='RDF';
export const selectableFormatCodes=formatCodes.filter(code=>!isRetiredFormat(code));
export function hasRetiredFormats(formats:DatasetMetadata['publication_formats']){return formats?.some(isRetiredFormat)??false;}
export const natureCodes=['raw','statistical','mixed'] as const;
export type DatasetMetadata={publication_formats?:string[]|null;publication_format_other?:string|null;data_nature?:string|null;temporal_resolution?:string|null;coverage_mode?:string|null;coverage_start?:string|null;coverage_end?:string|null;contains_personal_data?:boolean|null};
export const metadataKeys=['publication_formats','publication_format_other','data_nature','temporal_resolution','coverage_mode','coverage_start','coverage_end','contains_personal_data'] as const;
export function metadataPayload(v:DatasetMetadata){return Object.fromEntries(metadataKeys.map(k=>[k,v[k]??null]));}
export function calendarDate(v:unknown):v is string{return typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;}
export function validMetadata(v:DatasetMetadata){
 const f=v.publication_formats;
 return (f==null||Array.isArray(f)&&f.length>0&&f.length<=10&&new Set(f).size===f.length&&f.every(x=>(formatCodes as readonly string[]).includes(x)))&&(v.publication_format_other==null||typeof v.publication_format_other==='string'&&v.publication_format_other.trim().length>0&&v.publication_format_other.length<=100&&!!f?.includes('OTHER'))&&(v.data_nature==null||(natureCodes as readonly string[]).includes(v.data_nature))&&(v.temporal_resolution==null||v.temporal_resolution==='other'||(resolutionCodes as readonly string[]).includes(v.temporal_resolution))&&(v.coverage_mode==null||['range','as_of','ongoing'].includes(v.coverage_mode))&&(v.coverage_start==null||calendarDate(v.coverage_start))&&(v.coverage_end==null||calendarDate(v.coverage_end)&&v.coverage_mode==='range')&&(!v.coverage_start||!v.coverage_end||v.coverage_start<=v.coverage_end)&&(v.contains_personal_data==null||typeof v.contains_personal_data==='boolean');
}
export function metadataIssues(v:DatasetMetadata):(keyof DatasetMetadata)[]{
 const out:(keyof DatasetMetadata)[]=[];
 if(!v.publication_formats?.length||hasRetiredFormats(v.publication_formats))out.push('publication_formats');
 if(v.publication_formats?.includes('OTHER')&&!v.publication_format_other?.trim())out.push('publication_format_other');
 if(!v.data_nature)out.push('data_nature');if(!v.temporal_resolution||v.temporal_resolution==='other')out.push('temporal_resolution');
 if(v.contains_personal_data!==false)out.push('contains_personal_data');
 return out;
}
