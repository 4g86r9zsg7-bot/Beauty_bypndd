'use client';
import {OPEN_CONSENT_EVENT} from '@/lib/consent';
export default function CookieSettingsButton(){
  return <button type="button" onClick={()=>window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))} className="flex min-h-11 items-center underline-offset-4 hover:underline">Cookies</button>;
}
