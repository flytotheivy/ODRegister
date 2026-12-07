import {metadataIssues,type DatasetMetadata} from './datasetMetadata.ts';
import {hvdIssues,type HvdKey} from './hvd.ts';
import type {DraftItem} from './draftApi.ts';
export type SubmissionIssue={index:number;field:'items'|'title'|'theme_id'|'personal_data_confirmation'|keyof DatasetMetadata|HvdKey};
export function submissionIssues(items:DraftItem[],activeThemeIds:string[]):SubmissionIssue[]{
 if(items.length===0)return [{index:0,field:'items'}];
 return items.flatMap((item,index)=>{
  const result:SubmissionIssue[]=[];
  if(!item.title?.trim())result.push({index,field:'title'});
  if(!item.theme_id||!activeThemeIds.includes(item.theme_id))result.push({index,field:'theme_id'});
  if(item.personal_data_confirmation!==true)result.push({index,field:'personal_data_confirmation'});
  result.push(...[...metadataIssues(item),...hvdIssues(item)].map(field=>({index,field})));
  return result;
 });
}
export function changedItem(item:DraftItem,field:keyof DraftItem,value:unknown):DraftItem{
 const dependent=field==='is_hvd'&&value!==true?{hvd_category:null,hvd_portal_url:null}:field==='coverage_mode'&&value!=='range'?{coverage_end:null}:field==='publication_formats'&&!(value as string[]|null)?.includes('OTHER')?{publication_format_other:null}:{};
 return {...item,...dependent,[field]:value,...(field!=='personal_data_confirmation'&&item[field]!==value?{personal_data_confirmation:false}:{})};
}
