import React, { useState, useEffect } from 'react';

const SKIN = '#FBBF80';
const DARK = '#1e293b';
const GREY = '#cbd5e1';
const BAR = '#64748b';
const PLATE = '#334155';
const BENCH = '#7c3aed';
const FLOOR = '#e2e8f0';

// Each exercise has 3 frames: start, mid, end
// We cycle through them to show the movement

const frames = {
  'Bench Press': [
    // Frame 1: arms down, bar at chest
    (
      <svg viewBox="0 0 200 160" width="100%" height="100%">
        <rect x="20" y="105" width="160" height="14" rx="5" fill={BENCH}/>
        <rect x="25" y="119" width="10" height="22" rx="3" fill={BENCH}/>
        <rect x="165" y="119" width="10" height="22" rx="3" fill={BENCH}/>
        <rect x="45" y="88" width="110" height="18" rx="7" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
        <circle cx="160" cy="95" r="12" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
        <line x1="60" y1="91" x2="60" y2="72" stroke={SKIN} strokeWidth="8" strokeLinecap="round"/>
        <line x1="140" y1="91" x2="140" y2="72" stroke={SKIN} strokeWidth="8" strokeLinecap="round"/>
        <rect x="30" y="66" width="140" height="7" rx="3" fill={BAR}/>
        <rect x="30" y="58" width="13" height="22" rx="3" fill={PLATE}/>
        <rect x="157" y="58" width="13" height="22" rx="3" fill={PLATE}/>
        <text x="100" y="150" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="600">Start — bar at chest</text>
      </svg>
    ),
    // Frame 2: arms halfway up
    (
      <svg viewBox="0 0 200 160" width="100%" height="100%">
        <rect x="20" y="105" width="160" height="14" rx="5" fill={BENCH}/>
        <rect x="25" y="119" width="10" height="22" rx="3" fill={BENCH}/>
        <rect x="165" y="119" width="10" height="22" rx="3" fill={BENCH}/>
        <rect x="45" y="88" width="110" height="18" rx="7" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
        <circle cx="160" cy="95" r="12" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
        <line x1="60" y1="91" x2="60" y2="60" stroke={SKIN} strokeWidth="8" strokeLinecap="round"/>
        <line x1="140" y1="91" x2="140" y2="60" stroke={SKIN} strokeWidth="8" strokeLinecap="round"/>
        <rect x="30" y="54" width="140" height="7" rx="3" fill={BAR}/>
        <rect x="30" y="46" width="13" height="22" rx="3" fill={PLATE}/>
        <rect x="157" y="46" width="13" height="22" rx="3" fill={PLATE}/>
        <text x="100" y="150" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="600">Mid — pushing up</text>
      </svg>
    ),
    // Frame 3: arms extended
    (
      <svg viewBox="0 0 200 160" width="100%" height="100%">
        <rect x="20" y="105" width="160" height="14" rx="5" fill={BENCH}/>
        <rect x="25" y="119" width="10" height="22" rx="3" fill={BENCH}/>
        <rect x="165" y="119" width="10" height="22" rx="3" fill={BENCH}/>
        <rect x="45" y="88" width="110" height="18" rx="7" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
        <circle cx="160" cy="95" r="12" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
        <line x1="60" y1="91" x2="60" y2="46" stroke={SKIN} strokeWidth="8" strokeLinecap="round"/>
        <line x1="140" y1="91" x2="140" y2="46" stroke={SKIN} strokeWidth="8" strokeLinecap="round"/>
        <rect x="30" y="40" width="140" height="7" rx="3" fill={BAR}/>
        <rect x="30" y="32" width="13" height="22" rx="3" fill={PLATE}/>
        <rect x="157" y="32" width="13" height="22" rx="3" fill={PLATE}/>
        <text x="100" y="150" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="600">End — arms extended</text>
      </svg>
    ),
  ],

  'Barbell Squat': [
    <svg viewBox="0 0 200 170" width="100%" height="100%">
      <rect x="25" y="155" width="150" height="6" rx="3" fill={FLOOR}/>
      <rect x="30" y="62" width="140" height="7" rx="3" fill={BAR}/>
      <rect x="30" y="54" width="13" height="22" rx="3" fill={PLATE}/><rect x="157" y="54" width="13" height="22" rx="3" fill={PLATE}/>
      <rect x="84" y="69" width="32" height="52" rx="10" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
      <circle cx="100" cy="56" r="13" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
      <line x1="84" y1="82" x2="65" y2="74" stroke={SKIN} strokeWidth="7" strokeLinecap="round"/>
      <line x1="116" y1="82" x2="135" y2="74" stroke={SKIN} strokeWidth="7" strokeLinecap="round"/>
      <line x1="92" y1="121" x2="87" y2="152" stroke={SKIN} strokeWidth="9" strokeLinecap="round"/>
      <line x1="108" y1="121" x2="113" y2="152" stroke={SKIN} strokeWidth="9" strokeLinecap="round"/>
      <ellipse cx="85" cy="155" rx="12" ry="5" fill={DARK}/><ellipse cx="115" cy="155" rx="12" ry="5" fill={DARK}/>
      <text x="100" y="172" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="600">Start — standing</text>
    </svg>,
    <svg viewBox="0 0 200 170" width="100%" height="100%">
      <rect x="25" y="155" width="150" height="6" rx="3" fill={FLOOR}/>
      <rect x="25" y="78" width="150" height="7" rx="3" fill={BAR}/>
      <rect x="25" y="70" width="13" height="22" rx="3" fill={PLATE}/><rect x="162" y="70" width="13" height="22" rx="3" fill={PLATE}/>
      <rect x="80" y="85" width="40" height="42" rx="10" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
      <circle cx="100" cy="72" r="13" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
      <line x1="80" y1="97" x2="55" y2="90" stroke={SKIN} strokeWidth="7" strokeLinecap="round"/>
      <line x1="120" y1="97" x2="145" y2="90" stroke={SKIN} strokeWidth="7" strokeLinecap="round"/>
      <line x1="90" y1="127" x2="70" y2="152" stroke={SKIN} strokeWidth="9" strokeLinecap="round"/>
      <line x1="110" y1="127" x2="130" y2="152" stroke={SKIN} strokeWidth="9" strokeLinecap="round"/>
      <ellipse cx="68" cy="155" rx="12" ry="5" fill={DARK}/><ellipse cx="132" cy="155" rx="12" ry="5" fill={DARK}/>
      <text x="100" y="172" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="600">Mid — descending</text>
    </svg>,
    <svg viewBox="0 0 200 170" width="100%" height="100%">
      <rect x="25" y="155" width="150" height="6" rx="3" fill={FLOOR}/>
      <rect x="22" y="95" width="156" height="7" rx="3" fill={BAR}/>
      <rect x="22" y="87" width="13" height="22" rx="3" fill={PLATE}/><rect x="165" y="87" width="13" height="22" rx="3" fill={PLATE}/>
      <rect x="76" y="98" width="48" height="30" rx="10" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
      <circle cx="100" cy="86" r="13" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
      <line x1="76" y1="110" x2="45" y2="105" stroke={SKIN} strokeWidth="7" strokeLinecap="round"/>
      <line x1="124" y1="110" x2="155" y2="105" stroke={SKIN} strokeWidth="7" strokeLinecap="round"/>
      <line x1="86" y1="128" x2="60" y2="152" stroke={SKIN} strokeWidth="9" strokeLinecap="round"/>
      <line x1="114" y1="128" x2="140" y2="152" stroke={SKIN} strokeWidth="9" strokeLinecap="round"/>
      <ellipse cx="57" cy="155" rx="12" ry="5" fill={DARK}/><ellipse cx="143" cy="155" rx="12" ry="5" fill={DARK}/>
      <text x="100" y="172" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="600">Bottom — below parallel</text>
    </svg>,
  ],

  'Deadlift': [
    <svg viewBox="0 0 200 170" width="100%" height="100%">
      <rect x="25" y="155" width="150" height="6" rx="3" fill={FLOOR}/>
      <rect x="35" y="132" width="130" height="9" rx="4" fill={BAR}/>
      <rect x="28" y="118" width="16" height="28" rx="4" fill={PLATE}/><rect x="156" y="118" width="16" height="28" rx="4" fill={PLATE}/>
      <rect x="80" y="80" width="40" height="55" rx="12" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
      <circle cx="100" cy="67" r="13" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
      <line x1="82" y1="105" x2="57" y2="135" stroke={SKIN} strokeWidth="8" strokeLinecap="round"/>
      <line x1="118" y1="105" x2="143" y2="135" stroke={SKIN} strokeWidth="8" strokeLinecap="round"/>
      <line x1="92" y1="135" x2="85" y2="153" stroke={SKIN} strokeWidth="9" strokeLinecap="round"/>
      <line x1="108" y1="135" x2="115" y2="153" stroke={SKIN} strokeWidth="9" strokeLinecap="round"/>
      <ellipse cx="83" cy="155" rx="12" ry="5" fill={DARK}/><ellipse cx="117" cy="155" rx="12" ry="5" fill={DARK}/>
      <text x="100" y="172" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="600">Start — hip hinge down</text>
    </svg>,
    <svg viewBox="0 0 200 170" width="100%" height="100%">
      <rect x="25" y="155" width="150" height="6" rx="3" fill={FLOOR}/>
      <rect x="35" y="110" width="130" height="9" rx="4" fill={BAR}/>
      <rect x="28" y="96" width="16" height="28" rx="4" fill={PLATE}/><rect x="156" y="96" width="16" height="28" rx="4" fill={PLATE}/>
      <rect x="83" y="72" width="34" height="42" rx="10" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
      <circle cx="100" cy="60" r="13" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
      <line x1="83" y1="90" x2="60" y2="110" stroke={SKIN} strokeWidth="8" strokeLinecap="round"/>
      <line x1="117" y1="90" x2="140" y2="110" stroke={SKIN} strokeWidth="8" strokeLinecap="round"/>
      <line x1="93" y1="114" x2="88" y2="153" stroke={SKIN} strokeWidth="9" strokeLinecap="round"/>
      <line x1="107" y1="114" x2="112" y2="153" stroke={SKIN} strokeWidth="9" strokeLinecap="round"/>
      <ellipse cx="86" cy="155" rx="12" ry="5" fill={DARK}/><ellipse cx="114" cy="155" rx="12" ry="5" fill={DARK}/>
      <text x="100" y="172" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="600">Mid — bar off floor</text>
    </svg>,
    <svg viewBox="0 0 200 170" width="100%" height="100%">
      <rect x="25" y="155" width="150" height="6" rx="3" fill={FLOOR}/>
      <rect x="35" y="80" width="130" height="9" rx="4" fill={BAR}/>
      <rect x="28" y="66" width="16" height="28" rx="4" fill={PLATE}/><rect x="156" y="66" width="16" height="28" rx="4" fill={PLATE}/>
      <rect x="83" y="44" width="34" height="55" rx="10" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
      <circle cx="100" cy="31" r="13" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
      <line x1="83" y1="65" x2="58" y2="80" stroke={SKIN} strokeWidth="8" strokeLinecap="round"/>
      <line x1="117" y1="65" x2="142" y2="80" stroke={SKIN} strokeWidth="8" strokeLinecap="round"/>
      <line x1="93" y1="99" x2="89" y2="153" stroke={SKIN} strokeWidth="9" strokeLinecap="round"/>
      <line x1="107" y1="99" x2="111" y2="153" stroke={SKIN} strokeWidth="9" strokeLinecap="round"/>
      <ellipse cx="87" cy="155" rx="12" ry="5" fill={DARK}/><ellipse cx="113" cy="155" rx="12" ry="5" fill={DARK}/>
      <text x="100" y="172" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="600">End — lockout</text>
    </svg>,
  ],

  'Pull-ups': [
    <svg viewBox="0 0 200 170" width="100%" height="100%">
      <rect x="20" y="14" width="160" height="10" rx="5" fill={BAR}/>
      <line x1="26" y1="8" x2="26" y2="24" stroke={GREY} strokeWidth="5"/>
      <line x1="174" y1="8" x2="174" y2="24" stroke={GREY} strokeWidth="5"/>
      <line x1="72" y1="22" x2="65" y2="54" stroke={SKIN} strokeWidth="7" strokeLinecap="round"/>
      <line x1="128" y1="22" x2="135" y2="54" stroke={SKIN} strokeWidth="7" strokeLinecap="round"/>
      <rect x="82" y="54" width="36" height="56" rx="11" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
      <circle cx="100" cy="42" r="13" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
      <line x1="92" y1="110" x2="86" y2="155" stroke={SKIN} strokeWidth="9" strokeLinecap="round"/>
      <line x1="108" y1="110" x2="114" y2="155" stroke={SKIN} strokeWidth="9" strokeLinecap="round"/>
      <text x="100" y="168" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="600">Start — dead hang</text>
    </svg>,
    <svg viewBox="0 0 200 170" width="100%" height="100%">
      <rect x="20" y="14" width="160" height="10" rx="5" fill={BAR}/>
      <line x1="26" y1="8" x2="26" y2="24" stroke={GREY} strokeWidth="5"/>
      <line x1="174" y1="8" x2="174" y2="24" stroke={GREY} strokeWidth="5"/>
      <line x1="72" y1="22" x2="72" y2="48" stroke={SKIN} strokeWidth="7" strokeLinecap="round"/>
      <line x1="128" y1="22" x2="128" y2="48" stroke={SKIN} strokeWidth="7" strokeLinecap="round"/>
      <rect x="82" y="48" width="36" height="52" rx="11" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
      <circle cx="100" cy="36" r="13" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
      <line x1="92" y1="100" x2="86" y2="140" stroke={SKIN} strokeWidth="9" strokeLinecap="round"/>
      <line x1="108" y1="100" x2="114" y2="140" stroke={SKIN} strokeWidth="9" strokeLinecap="round"/>
      <text x="100" y="168" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="600">Mid — pulling up</text>
    </svg>,
    <svg viewBox="0 0 200 170" width="100%" height="100%">
      <rect x="20" y="14" width="160" height="10" rx="5" fill={BAR}/>
      <line x1="26" y1="8" x2="26" y2="24" stroke={GREY} strokeWidth="5"/>
      <line x1="174" y1="8" x2="174" y2="24" stroke={GREY} strokeWidth="5"/>
      <line x1="72" y1="22" x2="80" y2="38" stroke={SKIN} strokeWidth="7" strokeLinecap="round"/>
      <line x1="128" y1="22" x2="120" y2="38" stroke={SKIN} strokeWidth="7" strokeLinecap="round"/>
      <rect x="82" y="38" width="36" height="48" rx="11" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
      <circle cx="100" cy="26" r="13" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
      <line x1="92" y1="86" x2="86" y2="125" stroke={SKIN} strokeWidth="9" strokeLinecap="round"/>
      <line x1="108" y1="86" x2="114" y2="125" stroke={SKIN} strokeWidth="9" strokeLinecap="round"/>
      <text x="100" y="168" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="600">Top — chin over bar</text>
    </svg>,
  ],

  'Push-ups': [
    <svg viewBox="0 0 200 130" width="100%" height="100%">
      <rect x="0" y="110" width="200" height="6" rx="3" fill={FLOOR}/>
      <rect x="38" y="82" width="124" height="18" rx="7" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
      <circle cx="165" cy="89" r="12" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
      <line x1="52" y1="94" x2="38" y2="110" stroke={SKIN} strokeWidth="8" strokeLinecap="round"/>
      <line x1="148" y1="94" x2="162" y2="110" stroke={SKIN} strokeWidth="8" strokeLinecap="round"/>
      <line x1="40" y1="92" x2="22" y2="110" stroke={SKIN} strokeWidth="9" strokeLinecap="round"/>
      <line x1="150" y1="92" x2="168" y2="110" stroke={SKIN} strokeWidth="9" strokeLinecap="round"/>
      <text x="100" y="126" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="600">Start — arms extended</text>
    </svg>,
    <svg viewBox="0 0 200 130" width="100%" height="100%">
      <rect x="0" y="110" width="200" height="6" rx="3" fill={FLOOR}/>
      <rect x="38" y="90" width="124" height="18" rx="7" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
      <circle cx="165" cy="97" r="12" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
      <line x1="52" y1="100" x2="42" y2="110" stroke={SKIN} strokeWidth="8" strokeLinecap="round"/>
      <line x1="148" y1="100" x2="158" y2="110" stroke={SKIN} strokeWidth="8" strokeLinecap="round"/>
      <line x1="40" y1="99" x2="22" y2="110" stroke={SKIN} strokeWidth="9" strokeLinecap="round"/>
      <line x1="150" y1="99" x2="168" y2="110" stroke={SKIN} strokeWidth="9" strokeLinecap="round"/>
      <text x="100" y="126" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="600">Mid — lowering</text>
    </svg>,
    <svg viewBox="0 0 200 130" width="100%" height="100%">
      <rect x="0" y="110" width="200" height="6" rx="3" fill={FLOOR}/>
      <rect x="38" y="98" width="124" height="16" rx="7" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
      <circle cx="165" cy="104" r="12" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
      <line x1="52" y1="108" x2="45" y2="110" stroke={SKIN} strokeWidth="8" strokeLinecap="round"/>
      <line x1="148" y1="108" x2="155" y2="110" stroke={SKIN} strokeWidth="8" strokeLinecap="round"/>
      <line x1="40" y1="106" x2="22" y2="110" stroke={SKIN} strokeWidth="9" strokeLinecap="round"/>
      <line x1="150" y1="106" x2="168" y2="110" stroke={SKIN} strokeWidth="9" strokeLinecap="round"/>
      <text x="100" y="126" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="600">Bottom — chest near floor</text>
    </svg>,
  ],

  'Overhead Press': [
    <svg viewBox="0 0 200 170" width="100%" height="100%">
      <rect x="25" y="155" width="150" height="6" rx="3" fill={FLOOR}/>
      <ellipse cx="85" cy="157" rx="12" ry="5" fill={DARK}/><ellipse cx="115" cy="157" rx="12" ry="5" fill={DARK}/>
      <line x1="85" y1="152" x2="90" y2="118" stroke={SKIN} strokeWidth="9" strokeLinecap="round"/>
      <line x1="115" y1="152" x2="110" y2="118" stroke={SKIN} strokeWidth="9" strokeLinecap="round"/>
      <rect x="83" y="62" width="34" height="58" rx="10" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
      <circle cx="100" cy="49" r="13" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
      <line x1="83" y1="78" x2="56" y2="72" stroke={SKIN} strokeWidth="7" strokeLinecap="round"/>
      <line x1="117" y1="78" x2="144" y2="72" stroke={SKIN} strokeWidth="7" strokeLinecap="round"/>
      <rect x="28" y="66" width="144" height="7" rx="3" fill={BAR}/>
      <rect x="28" y="58" width="13" height="22" rx="3" fill={PLATE}/><rect x="159" y="58" width="13" height="22" rx="3" fill={PLATE}/>
      <text x="100" y="172" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="600">Start — bar at shoulders</text>
    </svg>,
    <svg viewBox="0 0 200 170" width="100%" height="100%">
      <rect x="25" y="155" width="150" height="6" rx="3" fill={FLOOR}/>
      <ellipse cx="85" cy="157" rx="12" ry="5" fill={DARK}/><ellipse cx="115" cy="157" rx="12" ry="5" fill={DARK}/>
      <line x1="85" y1="152" x2="90" y2="118" stroke={SKIN} strokeWidth="9" strokeLinecap="round"/>
      <line x1="115" y1="152" x2="110" y2="118" stroke={SKIN} strokeWidth="9" strokeLinecap="round"/>
      <rect x="83" y="62" width="34" height="58" rx="10" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
      <circle cx="100" cy="49" r="13" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
      <line x1="83" y1="78" x2="62" y2="55" stroke={SKIN} strokeWidth="7" strokeLinecap="round"/>
      <line x1="117" y1="78" x2="138" y2="55" stroke={SKIN} strokeWidth="7" strokeLinecap="round"/>
      <rect x="28" y="48" width="144" height="7" rx="3" fill={BAR}/>
      <rect x="28" y="40" width="13" height="22" rx="3" fill={PLATE}/><rect x="159" y="40" width="13" height="22" rx="3" fill={PLATE}/>
      <text x="100" y="172" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="600">Mid — pressing</text>
    </svg>,
    <svg viewBox="0 0 200 170" width="100%" height="100%">
      <rect x="25" y="155" width="150" height="6" rx="3" fill={FLOOR}/>
      <ellipse cx="85" cy="157" rx="12" ry="5" fill={DARK}/><ellipse cx="115" cy="157" rx="12" ry="5" fill={DARK}/>
      <line x1="85" y1="152" x2="90" y2="118" stroke={SKIN} strokeWidth="9" strokeLinecap="round"/>
      <line x1="115" y1="152" x2="110" y2="118" stroke={SKIN} strokeWidth="9" strokeLinecap="round"/>
      <rect x="83" y="62" width="34" height="58" rx="10" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
      <circle cx="100" cy="49" r="13" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
      <line x1="83" y1="72" x2="75" y2="40" stroke={SKIN} strokeWidth="7" strokeLinecap="round"/>
      <line x1="117" y1="72" x2="125" y2="40" stroke={SKIN} strokeWidth="7" strokeLinecap="round"/>
      <rect x="32" y="28" width="136" height="7" rx="3" fill={BAR}/>
      <rect x="32" y="20" width="13" height="22" rx="3" fill={PLATE}/><rect x="155" y="20" width="13" height="22" rx="3" fill={PLATE}/>
      <text x="100" y="172" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="600">End — arms overhead</text>
    </svg>,
  ],

  'Plank': [
    <svg viewBox="0 0 200 120" width="100%" height="100%">
      <rect x="0" y="100" width="200" height="6" rx="3" fill={FLOOR}/>
      <rect x="30" y="72" width="140" height="18" rx="7" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
      <circle cx="173" cy="79" r="12" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
      <line x1="45" y1="87" x2="33" y2="100" stroke={SKIN} strokeWidth="8" strokeLinecap="round"/>
      <line x1="125" y1="87" x2="137" y2="100" stroke={SKIN} strokeWidth="8" strokeLinecap="round"/>
      <line x1="32" y1="83" x2="18" y2="100" stroke={SKIN} strokeWidth="9" strokeLinecap="round"/>
      <line x1="138" y1="83" x2="152" y2="100" stroke={SKIN} strokeWidth="9" strokeLinecap="round"/>
      <circle cx="100" cy="79" r="4" fill="#10b981"/>
      <text x="100" y="116" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="600">Brace core — neutral spine</text>
    </svg>,
    <svg viewBox="0 0 200 120" width="100%" height="100%">
      <rect x="0" y="100" width="200" height="6" rx="3" fill={FLOOR}/>
      <rect x="30" y="72" width="140" height="18" rx="7" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
      <circle cx="173" cy="79" r="12" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
      <line x1="45" y1="87" x2="33" y2="100" stroke={SKIN} strokeWidth="8" strokeLinecap="round"/>
      <line x1="125" y1="87" x2="137" y2="100" stroke={SKIN} strokeWidth="8" strokeLinecap="round"/>
      <line x1="32" y1="83" x2="18" y2="100" stroke={SKIN} strokeWidth="9" strokeLinecap="round"/>
      <line x1="138" y1="83" x2="152" y2="100" stroke={SKIN} strokeWidth="9" strokeLinecap="round"/>
      <line x1="80" y1="75" x2="80" y2="85" stroke="#10b981" strokeWidth="2"/>
      <line x1="100" y1="75" x2="100" y2="85" stroke="#10b981" strokeWidth="2"/>
      <line x1="120" y1="75" x2="120" y2="85" stroke="#10b981" strokeWidth="2"/>
      <text x="100" y="116" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="600">Hold — squeeze glutes</text>
    </svg>,
    <svg viewBox="0 0 200 120" width="100%" height="100%">
      <rect x="0" y="100" width="200" height="6" rx="3" fill={FLOOR}/>
      <rect x="30" y="72" width="140" height="18" rx="7" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
      <circle cx="173" cy="79" r="12" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
      <line x1="45" y1="87" x2="33" y2="100" stroke={SKIN} strokeWidth="8" strokeLinecap="round"/>
      <line x1="125" y1="87" x2="137" y2="100" stroke={SKIN} strokeWidth="8" strokeLinecap="round"/>
      <line x1="32" y1="83" x2="18" y2="100" stroke={SKIN} strokeWidth="9" strokeLinecap="round"/>
      <line x1="138" y1="83" x2="152" y2="100" stroke={SKIN} strokeWidth="9" strokeLinecap="round"/>
      <text x="100" y="116" textAnchor="middle" fill="#10b981" fontSize="11" fontWeight="600">Breathe — maintain form</text>
    </svg>,
  ],

  'Hip Thrusts': [
    <svg viewBox="0 0 200 160" width="100%" height="100%">
      <rect x="0" y="145" width="200" height="6" rx="3" fill={FLOOR}/>
      <rect x="130" y="88" width="55" height="40" rx="7" fill={BENCH}/>
      <rect x="125" y="106" width="65" height="18" rx="7" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
      <circle cx="192" cy="112" r="11" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
      <rect x="60" y="118" width="72" height="18" rx="8" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
      <line x1="68" y1="136" x2="55" y2="143" stroke={SKIN} strokeWidth="9" strokeLinecap="round"/>
      <line x1="122" y1="136" x2="135" y2="143" stroke={SKIN} strokeWidth="9" strokeLinecap="round"/>
      <ellipse cx="52" cy="145" rx="11" ry="5" fill={DARK}/><ellipse cx="138" cy="145" rx="11" ry="5" fill={DARK}/>
      <text x="100" y="158" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="600">Start — hips low</text>
    </svg>,
    <svg viewBox="0 0 200 160" width="100%" height="100%">
      <rect x="0" y="145" width="200" height="6" rx="3" fill={FLOOR}/>
      <rect x="130" y="88" width="55" height="40" rx="7" fill={BENCH}/>
      <rect x="125" y="102" width="65" height="18" rx="7" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
      <circle cx="192" cy="108" r="11" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
      <rect x="55" y="100" width="80" height="18" rx="8" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
      <rect x="30" y="96" width="125" height="7" rx="3" fill={BAR}/>
      <rect x="22" y="88" width="14" height="22" rx="3" fill={PLATE}/><rect x="157" y="88" width="14" height="22" rx="3" fill={PLATE}/>
      <line x1="65" y1="118" x2="55" y2="143" stroke={SKIN} strokeWidth="9" strokeLinecap="round"/>
      <line x1="120" y1="118" x2="132" y2="143" stroke={SKIN} strokeWidth="9" strokeLinecap="round"/>
      <ellipse cx="52" cy="145" rx="11" ry="5" fill={DARK}/><ellipse cx="135" cy="145" rx="11" ry="5" fill={DARK}/>
      <text x="100" y="158" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="600">Mid — driving up</text>
    </svg>,
    <svg viewBox="0 0 200 160" width="100%" height="100%">
      <rect x="0" y="145" width="200" height="6" rx="3" fill={FLOOR}/>
      <rect x="130" y="88" width="55" height="40" rx="7" fill={BENCH}/>
      <rect x="125" y="96" width="65" height="18" rx="7" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
      <circle cx="192" cy="102" r="11" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
      <rect x="48" y="83" width="88" height="18" rx="8" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
      <rect x="25" y="79" width="125" height="7" rx="3" fill={BAR}/>
      <rect x="17" y="71" width="14" height="22" rx="3" fill={PLATE}/><rect x="153" y="71" width="14" height="22" rx="3" fill={PLATE}/>
      <line x1="62" y1="101" x2="50" y2="143" stroke={SKIN} strokeWidth="9" strokeLinecap="round"/>
      <line x1="120" y1="101" x2="134" y2="143" stroke={SKIN} strokeWidth="9" strokeLinecap="round"/>
      <ellipse cx="47" cy="145" rx="11" ry="5" fill={DARK}/><ellipse cx="137" cy="145" rx="11" ry="5" fill={DARK}/>
      <text x="100" y="158" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="600">Top — hips fully extended</text>
    </svg>,
  ],
};

// Generic 3-frame illustration for exercises without a custom one
function GenericFrames({ name, muscleGroup }) {
  const color = {
    chest: '#ef4444', back: '#3b82f6', legs: '#06b6d4',
    shoulders: '#f97316', biceps: '#eab308', triceps: '#8b5cf6',
    core: '#10b981', glutes: '#ec4899',
  }[muscleGroup] || '#6366f1';

  const labels = ['Start position', 'Mid movement', 'End / squeeze'];
  return labels.map((label, i) => (
    <svg key={i} viewBox="0 0 200 160" width="100%" height="100%">
      <rect x="25" y="148" width="150" height="6" rx="3" fill={FLOOR}/>
      <ellipse cx="88" cy="150" rx="12" ry="5" fill={DARK}/><ellipse cx="112" cy="150" rx="12" ry="5" fill={DARK}/>
      <line x1="88" y1="145" x2="92" y2="115" stroke={SKIN} strokeWidth="9" strokeLinecap="round"/>
      <line x1="112" y1="145" x2="108" y2="115" stroke={SKIN} strokeWidth="9" strokeLinecap="round"/>
      <rect x="82" y="60" width="36" height="57" rx="11" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
      <circle cx="100" cy="47" r="14" fill={SKIN} stroke={DARK} strokeWidth="1.5"/>
      <line x1="82" y1="80" x2={i === 1 ? 52 : 60} y2={i === 1 ? 100 : 95} stroke={SKIN} strokeWidth="8" strokeLinecap="round"/>
      <line x1="118" y1="80" x2={i === 1 ? 148 : 140} y2={i === 1 ? 100 : 95} stroke={SKIN} strokeWidth="8" strokeLinecap="round"/>
      <circle cx={i === 1 ? 48 : 56} cy={i === 1 ? 104 : 98} r="9" fill={color} opacity="0.9"/>
      <circle cx={i === 1 ? 152 : 144} cy={i === 1 ? 104 : 98} r="9" fill={color} opacity="0.9"/>
      <text x="100" y="162" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="600">{label}</text>
    </svg>
  ));
}

const STEP_LABELS = ['① Start', '② Mid', '③ End'];

export default function ExerciseIllustration({ exerciseName, muscleGroup }) {
  const [frame, setFrame] = useState(0);
  const frameSet = frames[exerciseName] || null;
  const frameList = frameSet || GenericFrames({ name: exerciseName, muscleGroup });

  // Auto-advance frames
  useEffect(() => {
    const t = setInterval(() => setFrame(f => (f + 1) % 3), 1800);
    return () => clearInterval(t);
  }, [exerciseName]);

  return (
    <div className="bg-muted rounded-2xl overflow-hidden">
      {/* Frame display */}
      <div className="px-6 pt-5 pb-2" style={{ minHeight: 180 }}>
        {frameList[frame]}
      </div>
      {/* Step indicators */}
      <div className="flex border-t border-border">
        {STEP_LABELS.map((label, i) => (
          <button
            key={i}
            onClick={() => setFrame(i)}
            className={`flex-1 py-2.5 text-xs font-semibold transition-colors ${
              frame === i
                ? 'bg-foreground text-background'
                : 'text-muted-foreground hover:bg-muted'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}