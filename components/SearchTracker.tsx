'use client';

import {useEffect,useRef} from 'react';
import {trackGaEvent} from '@/lib/analytics';

export default function SearchTracker({term,resultsCount}:{term:string;resultsCount:number}){
  const sent=useRef('');
  useEffect(()=>{
    const clean=term.trim();
    if(!clean)return;
    const key=`${clean}|${resultsCount}|${window.location.pathname}`;
    if(sent.current===key)return;
    sent.current=key;
    trackGaEvent('search',{search_term:clean,results_count:resultsCount});
    if(resultsCount===0){
      trackGaEvent('search_no_results',{search_term:clean,results_count:0});
    }
  },[term,resultsCount]);
  return null;
}
