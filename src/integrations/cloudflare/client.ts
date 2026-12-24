import { QueryBuilder, Result } from '../../../shared/query';
import type { AuthEvent, Session, User } from './authTypes';
import type { Database, Tables } from './types';
type Table = keyof (Database["public"]["Tables"] & Database["public"]["Views"]);
type JoinedRow<K extends Table> = Tables<K> & (
  K extends "cart_items" ? {products?: import("@/types").Product} :
  K extends "sales_pages" ? {products?: Tables<"products">} :
  K extends "products" ? {categories?: Tables<"categories">} :
  unknown
);
type AuthResult = {session?: Session; user?: User; recovery_code?: string};
type RpcResult = {
  duplicate_status: {isBlocked: boolean; remainingMinutes: number; message: string; whatsappNumber: string};
  spin: {offer: Tables<"spin_offers">; coupon_code: string};
  get_spin_coupon: Tables<"spin_entries">[];
};
type FunctionResult = {success?: boolean; data?: unknown; error?: string; message?: string; trackingCode?: string};
async function call<T = AuthResult>(path:string,body?:unknown,method=body===undefined?'GET':'POST',keepalive=false):Promise<Result<T>> {
  try {
    const response=await fetch('/api/'+path,{method,keepalive,credentials:'same-origin',headers:body===undefined?{}:{'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)});
    const result=await response.json() as { data?: T; count?: number; error?: {message?: string; code?:string} };
    if(!response.ok||result.error){const message=typeof result.error==='string'?result.error:result.error?.message;return {data:null,error:Object.assign(new Error(message||'Request failed'),{code:result.error?.code,status:response.status})};}
    return result.data!==undefined?{data:result.data,error:null,count:result.count}:{data:result as T,error:null};
  } catch {return {data:null,error:new Error('Cannot reach the application API. Run the Pages Functions server or try again later.')};}
}
const listeners=new Set<(event:AuthEvent,session:Session|null)=>void>();
const channel=typeof BroadcastChannel!=='undefined'?new BroadcastChannel('shop-auth'):null;
async function emit(event:AuthEvent,broadcast=true){const r=await call('auth/session');const session=r.data?.session||null;listeners.forEach(fn=>fn(event,session));if(broadcast)channel?.postMessage(event);}
channel?.addEventListener('message',e=>{if(['SIGNED_IN','SIGNED_OUT','USER_UPDATED'].includes(e.data))void emit(e.data,false);});
const auth={
  async getSession(){const r=await call('auth/session');return {data:{session:(r.data?.session||null) as Session|null},error:r.error};},
  async getUser(){const r=await call('auth/session');return {data:{user:(r.data?.user||null) as User|null},error:r.error};},
  onAuthStateChange(callback:(event:AuthEvent,session:Session|null)=>void){listeners.add(callback);return {data:{subscription:{unsubscribe(){listeners.delete(callback);}}}};},
  async signUp(input:{email:string;password:string;options?:{data?:{full_name?:string};emailRedirectTo?:string}}){const r=await call('auth/signup',{email:input.email,password:input.password,full_name:input.options?.data?.full_name});if(!r.error)await emit('SIGNED_IN');return r;},
  async signInWithPassword(input:{email:string;password:string}){const r=await call('auth/login',input);if(!r.error)await emit('SIGNED_IN');return r;},
  async signOut(){const r=await call('auth/logout',{});if(!r.error)await emit('SIGNED_OUT');return r;},
  async updateUser(input:{password?:string;email?:string}){const r=await call('auth/update',input);if(!r.error)await emit('USER_UPDATED');return r;},
  async recover(input:{email:string;password:string;recovery_code:string}){const r=await call('auth/recover',input);if(!r.error)await emit('SIGNED_OUT');return r;},
};
const encoded=(bucket:string,path:string)=>[bucket,...path.split('/')].map(encodeURIComponent).join('/');
export const api={
  siteSettings:()=>call<Tables<'site_settings'>[]>('site-settings'),
  from:<K extends Table>(table:K)=>new QueryBuilder<JoinedRow<K>>(table,q=>call('database',q)),
  rpc:<K extends string>(name:K,input:unknown={})=>call<K extends keyof RpcResult ? RpcResult[K] : unknown>('rpc/'+encodeURIComponent(name),input),
  checkout:(input:unknown)=>call<{id:string; total_amount:number}>('checkout',input),
  auth,
  functions:{invoke:(name:string,options?:{body?:unknown;keepalive?:boolean})=>call<FunctionResult>('functions/'+encodeURIComponent(name),options?.body||{},'POST',options?.keepalive)},
  storage:{from:(bucket:string)=>({
    async upload(path:string,file:Blob,_options?:{upsert?:boolean}){try{const r=await fetch('/api/media/'+encoded(bucket,path),{method:'PUT',credentials:'same-origin',headers:{'Content-Type':file.type||'application/octet-stream'},body:file});const result=await r.json() as { data?: {path:string}; count?: number; error?: {message?: string; code?:string} };
      if(r.ok&&file.type.startsWith('image/')&&!path.includes('.responsive-')){
        try{const {imageVariantsUpload}=await import('@/lib/imageVariantsUpload');const variants=await imageVariantsUpload(file);
          await Promise.allSettled(variants.map(({width,blob})=>fetch('/api/media/'+encoded(bucket,path+'.responsive-'+width+'.webp'),{method:'PUT',credentials:'same-origin',headers:{'Content-Type':'image/webp'},body:blob})));
        }catch{/* Unsupported browser/image: the public media handler falls back to the original. */}
      }
      return r.ok?{...result,error:null}:{data:null,error:new Error(result.error?.message||'Upload failed')};}catch{return {data:null,error:new Error('Upload failed')};}},
    getPublicUrl(path:string){return {data:{publicUrl:new URL('/api/media/'+encoded(bucket,path),window.location.origin).href}};},
    async remove(paths:string[]){for(const path of paths){try{const r=await fetch('/api/media/'+encoded(bucket,path),{method:'DELETE',credentials:'same-origin'});if(!r.ok)return {error:new Error('Delete failed')};}catch{return {error:new Error('Delete failed')};}}return {error:null};},
  })},
};
