import React from 'react';

// Stick-figure animated SVG demonstrations for each exercise
// Each animation shows the key movement pattern with CSS keyframe animations

const animations = `
@keyframes benchPress {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-28px); }
}
@keyframes squat {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(30px); }
}
@keyframes curl {
  0%, 100% { transform: rotate(0deg); }
  50% { transform: rotate(-70deg); }
}
@keyframes pullup {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-30px); }
}
@keyframes pushup {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(18px); }
}
@keyframes row {
  0%, 100% { transform: translateX(0px); }
  50% { transform: translateX(-22px); }
}
@keyframes press {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-30px); }
}
@keyframes deadlift {
  0%, 100% { transform: rotate(0deg); }
  50% { transform: rotate(30deg); }
}
@keyframes lunge {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(22px); }
}
@keyframes lateralRaise {
  0%, 100% { transform: rotate(0deg); }
  50% { transform: rotate(-70deg); }
}
@keyframes plank {
  0%, 100% { transform: scaleX(1); }
  50% { transform: scaleX(1.02); }
}
@keyframes crunch {
  0%, 100% { transform: rotate(0deg); }
  50% { transform: rotate(-25deg); }
}
@keyframes hipThrust {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-22px); }
}
@keyframes calfRaise {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-14px); }
}
@keyframes dip {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(24px); }
}
@keyframes mountainClimber {
  0%, 100% { transform: translateX(0px); }
  50% { transform: translateX(14px); }
}
@keyframes pulse {
  0%, 100% { opacity: 0.6; }
  50% { opacity: 1; }
}
`;

// Body color scheme
const SKIN = '#f5c5a3';
const DARK = '#1e293b';
const GREY = '#94a3b8';
const BENCH_COLOR = '#8b5cf6';
const BAR_COLOR = '#64748b';
const WEIGHT_COLOR = '#475569';

function AnimFrame({ children, width = 200, height = 220 }) {
  return (
    <div className="flex flex-col items-center">
      <style>{animations}</style>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        {children}
      </svg>
    </div>
  );
}

// Reusable stick body parts
function Head({ cx, cy, r = 14, fill = SKIN }) {
  return <circle cx={cx} cy={cy} r={r} fill={fill} stroke={DARK} strokeWidth="1.5" />;
}

function BenchPressAnim() {
  return (
    <AnimFrame width={220} height={200}>
      {/* Bench */}
      <rect x="20" y="130" width="180" height="18" rx="6" fill={BENCH_COLOR} />
      <rect x="30" y="148" width="12" height="30" rx="3" fill={BENCH_COLOR} />
      <rect x="178" y="148" width="12" height="30" rx="3" fill={BENCH_COLOR} />
      {/* Body lying on bench */}
      <rect x="50" y="110" width="120" height="22" rx="8" fill={SKIN} stroke={DARK} strokeWidth="1.5" />
      {/* Head */}
      <circle cx="175" cy="118" r="13" fill={SKIN} stroke={DARK} strokeWidth="1.5" />
      {/* Arms + bar animated */}
      <g style={{ transformOrigin: '110px 112px', animation: 'benchPress 2s ease-in-out infinite' }}>
        {/* Left arm */}
        <line x1="65" y1="112" x2="65" y2="82" stroke={SKIN} strokeWidth="9" strokeLinecap="round" />
        {/* Right arm */}
        <line x1="150" y1="112" x2="150" y2="82" stroke={SKIN} strokeWidth="9" strokeLinecap="round" />
        {/* Bar */}
        <rect x="30" y="76" width="160" height="8" rx="4" fill={BAR_COLOR} />
        {/* Weights */}
        <rect x="30" y="68" width="16" height="24" rx="3" fill={WEIGHT_COLOR} />
        <rect x="175" y="68" width="16" height="24" rx="3" fill={WEIGHT_COLOR} />
      </g>
    </AnimFrame>
  );
}

function SquatAnim() {
  return (
    <AnimFrame width={220} height={220}>
      {/* Bar on back */}
      <g style={{ transformOrigin: '110px 80px', animation: 'squat 2s ease-in-out infinite' }}>
        <rect x="30" y="54" width="160" height="8" rx="4" fill={BAR_COLOR} />
        <rect x="30" y="46" width="16" height="24" rx="3" fill={WEIGHT_COLOR} />
        <rect x="175" y="46" width="16" height="24" rx="3" fill={WEIGHT_COLOR} />
        {/* Torso */}
        <rect x="93" y="62" width="34" height="55" rx="10" fill={SKIN} stroke={DARK} strokeWidth="1.5" />
        {/* Head */}
        <circle cx="110" cy="48" r="14" fill={SKIN} stroke={DARK} strokeWidth="1.5" />
        {/* Arms */}
        <line x1="93" y1="75" x2="63" y2="65" stroke={SKIN} strokeWidth="9" strokeLinecap="round" />
        <line x1="127" y1="75" x2="157" y2="65" stroke={SKIN} strokeWidth="9" strokeLinecap="round" />
        {/* Legs */}
        <line x1="103" y1="117" x2="88" y2="165" stroke={SKIN} strokeWidth="10" strokeLinecap="round" />
        <line x1="117" y1="117" x2="132" y2="165" stroke={SKIN} strokeWidth="10" strokeLinecap="round" />
        <line x1="88" y1="165" x2="78" y2="195" stroke={SKIN} strokeWidth="10" strokeLinecap="round" />
        <line x1="132" y1="165" x2="142" y2="195" stroke={SKIN} strokeWidth="10" strokeLinecap="round" />
        {/* Feet */}
        <ellipse cx="75" cy="198" rx="14" ry="6" fill={DARK} />
        <ellipse cx="145" cy="198" rx="14" ry="6" fill={DARK} />
      </g>
    </AnimFrame>
  );
}

function CurlAnim() {
  return (
    <AnimFrame width={220} height={220}>
      {/* Static body */}
      <ellipse cx="110" cy="195" rx="14" ry="6" fill={DARK} />
      <ellipse cx="110" cy="195" rx="14" ry="6" fill={DARK} />
      <line x1="100" y1="190" x2="90" y2="165" stroke={SKIN} strokeWidth="10" strokeLinecap="round" />
      <line x1="120" y1="190" x2="130" y2="165" stroke={SKIN} strokeWidth="10" strokeLinecap="round" />
      <rect x="90" y="95" width="40" height="70" rx="12" fill={SKIN} stroke={DARK} strokeWidth="1.5" />
      <circle cx="110" cy="80" r="16" fill={SKIN} stroke={DARK} strokeWidth="1.5" />
      {/* Right arm static */}
      <line x1="130" y1="115" x2="155" y2="140" stroke={SKIN} strokeWidth="9" strokeLinecap="round" />
      <line x1="155" y1="140" x2="160" y2="168" stroke={SKIN} strokeWidth="9" strokeLinecap="round" />
      <rect x="152" y="166" width="20" height="8" rx="3" fill={WEIGHT_COLOR} />
      {/* Left arm animated curl */}
      <line x1="90" y1="115" x2="65" y2="140" stroke={SKIN} strokeWidth="9" strokeLinecap="round" />
      <g style={{ transformOrigin: '65px 140px', animation: 'curl 2s ease-in-out infinite' }}>
        <line x1="65" y1="140" x2="55" y2="168" stroke={SKIN} strokeWidth="9" strokeLinecap="round" />
        <rect x="40" y="164" width="28" height="10" rx="4" fill={WEIGHT_COLOR} />
      </g>
    </AnimFrame>
  );
}

function PullUpAnim() {
  return (
    <AnimFrame width={220} height={220}>
      {/* Bar */}
      <rect x="30" y="25" width="160" height="10" rx="5" fill={BAR_COLOR} />
      <rect x="30" y="10" width="8" height="20" rx="3" fill={GREY} />
      <rect x="182" y="10" width="8" height="20" rx="3" fill={GREY} />
      {/* Body animated up */}
      <g style={{ transformOrigin: '110px 35px', animation: 'pullup 2s ease-in-out infinite' }}>
        {/* Arms */}
        <line x1="85" y1="35" x2="75" y2="70" stroke={SKIN} strokeWidth="9" strokeLinecap="round" />
        <line x1="135" y1="35" x2="145" y2="70" stroke={SKIN} strokeWidth="9" strokeLinecap="round" />
        {/* Torso */}
        <rect x="88" y="70" width="44" height="65" rx="14" fill={SKIN} stroke={DARK} strokeWidth="1.5" />
        {/* Head */}
        <circle cx="110" cy="56" r="15" fill={SKIN} stroke={DARK} strokeWidth="1.5" />
        {/* Legs */}
        <line x1="102" y1="135" x2="92" y2="185" stroke={SKIN} strokeWidth="10" strokeLinecap="round" />
        <line x1="118" y1="135" x2="128" y2="185" stroke={SKIN} strokeWidth="10" strokeLinecap="round" />
      </g>
    </AnimFrame>
  );
}

function PushUpAnim() {
  return (
    <AnimFrame width={220} height={180}>
      {/* Floor */}
      <rect x="0" y="155" width="220" height="8" rx="3" fill={GREY} opacity="0.4" />
      {/* Body in plank */}
      <g style={{ transformOrigin: '110px 130px', animation: 'pushup 2s ease-in-out infinite' }}>
        {/* Body */}
        <rect x="55" y="115" width="110" height="22" rx="8" fill={SKIN} stroke={DARK} strokeWidth="1.5" />
        {/* Head */}
        <circle cx="168" cy="122" r="13" fill={SKIN} stroke={DARK} strokeWidth="1.5" />
        {/* Left arm */}
        <line x1="70" y1="126" x2="55" y2="148" stroke={SKIN} strokeWidth="9" strokeLinecap="round" />
        {/* Right arm */}
        <line x1="140" y1="126" x2="155" y2="148" stroke={SKIN} strokeWidth="9" strokeLinecap="round" />
        {/* Left leg */}
        <line x1="60" y1="130" x2="42" y2="153" stroke={SKIN} strokeWidth="10" strokeLinecap="round" />
        {/* Right leg */}
        <line x1="145" y1="130" x2="163" y2="153" stroke={SKIN} strokeWidth="10" strokeLinecap="round" />
      </g>
    </AnimFrame>
  );
}

function RowAnim() {
  return (
    <AnimFrame width={220} height={200}>
      {/* Floor */}
      <rect x="0" y="175" width="220" height="8" rx="3" fill={GREY} opacity="0.4" />
      {/* Static body hinging */}
      <line x1="50" y1="170" x2="65" y2="130" stroke={SKIN} strokeWidth="10" strokeLinecap="round" />
      <line x1="85" y1="170" x2="65" y2="130" stroke={SKIN} strokeWidth="10" strokeLinecap="round" />
      <ellipse cx="50" cy="173" rx="12" ry="5" fill={DARK} />
      <ellipse cx="85" cy="173" rx="12" ry="5" fill={DARK} />
      {/* Torso */}
      <rect x="65" y="108" width="70" height="26" rx="10" fill={SKIN} stroke={DARK} strokeWidth="1.5" />
      {/* Head */}
      <circle cx="142" cy="118" r="13" fill={SKIN} stroke={DARK} strokeWidth="1.5" />
      {/* Animated arm + bar */}
      <g style={{ transformOrigin: '80px 118px', animation: 'row 2s ease-in-out infinite' }}>
        <line x1="80" y1="118" x2="45" y2="135" stroke={SKIN} strokeWidth="9" strokeLinecap="round" />
        <rect x="15" y="128" width="34" height="8" rx="4" fill={BAR_COLOR} />
        <rect x="8" y="122" width="12" height="20" rx="3" fill={WEIGHT_COLOR} />
        <rect x="46" y="122" width="12" height="20" rx="3" fill={WEIGHT_COLOR} />
      </g>
      {/* Other arm */}
      <line x1="115" y1="118" x2="150" y2="132" stroke={SKIN} strokeWidth="9" strokeLinecap="round" />
    </AnimFrame>
  );
}

function OverheadPressAnim() {
  return (
    <AnimFrame width={220} height={220}>
      {/* Feet */}
      <ellipse cx="90" cy="210" rx="14" ry="6" fill={DARK} />
      <ellipse cx="130" cy="210" rx="14" ry="6" fill={DARK} />
      {/* Legs */}
      <line x1="90" y1="204" x2="95" y2="170" stroke={SKIN} strokeWidth="10" strokeLinecap="round" />
      <line x1="130" y1="204" x2="125" y2="170" stroke={SKIN} strokeWidth="10" strokeLinecap="round" />
      {/* Torso */}
      <rect x="88" y="105" width="44" height="68" rx="12" fill={SKIN} stroke={DARK} strokeWidth="1.5" />
      {/* Head */}
      <circle cx="110" cy="90" r="16" fill={SKIN} stroke={DARK} strokeWidth="1.5" />
      {/* Arms + bar animated */}
      <g style={{ transformOrigin: '110px 115px', animation: 'press 2s ease-in-out infinite' }}>
        <line x1="88" y1="120" x2="60" y2="105" stroke={SKIN} strokeWidth="9" strokeLinecap="round" />
        <line x1="132" y1="120" x2="160" y2="105" stroke={SKIN} strokeWidth="9" strokeLinecap="round" />
        <rect x="30" y="98" width="160" height="8" rx="4" fill={BAR_COLOR} />
        <rect x="30" y="90" width="14" height="24" rx="3" fill={WEIGHT_COLOR} />
        <rect x="175" y="90" width="14" height="24" rx="3" fill={WEIGHT_COLOR} />
      </g>
    </AnimFrame>
  );
}

function DeadliftAnim() {
  return (
    <AnimFrame width={220} height={220}>
      {/* Floor */}
      <rect x="0" y="195" width="220" height="8" rx="3" fill={GREY} opacity="0.4" />
      {/* Bar on floor */}
      <rect x="40" y="178" width="140" height="10" rx="5" fill={BAR_COLOR} />
      <rect x="35" y="163" width="18" height="30" rx="4" fill={WEIGHT_COLOR} />
      <rect x="167" y="163" width="18" height="30" rx="4" fill={WEIGHT_COLOR} />
      {/* Figure deadlifting */}
      <g style={{ transformOrigin: '110px 140px', animation: 'deadlift 2.2s ease-in-out infinite' }}>
        {/* Legs */}
        <line x1="100" y1="155" x2="95" y2="190" stroke={SKIN} strokeWidth="11" strokeLinecap="round" />
        <line x1="120" y1="155" x2="125" y2="190" stroke={SKIN} strokeWidth="11" strokeLinecap="round" />
        <ellipse cx="95" cy="192" rx="12" ry="5" fill={DARK} />
        <ellipse cx="125" cy="192" rx="12" ry="5" fill={DARK} />
        {/* Hinge torso */}
        <rect x="90" y="105" width="38" height="55" rx="10" fill={SKIN} stroke={DARK} strokeWidth="1.5" />
        <circle cx="109" cy="90" r="14" fill={SKIN} stroke={DARK} strokeWidth="1.5" />
        {/* Arms holding bar */}
        <line x1="93" y1="130" x2="72" y2="175" stroke={SKIN} strokeWidth="8" strokeLinecap="round" />
        <line x1="120" y1="130" x2="140" y2="175" stroke={SKIN} strokeWidth="8" strokeLinecap="round" />
      </g>
    </AnimFrame>
  );
}

function LateralRaiseAnim() {
  return (
    <AnimFrame width={220} height={220}>
      {/* Feet */}
      <ellipse cx="90" cy="210" rx="14" ry="6" fill={DARK} />
      <ellipse cx="130" cy="210" rx="14" ry="6" fill={DARK} />
      {/* Legs */}
      <line x1="90" y1="204" x2="95" y2="168" stroke={SKIN} strokeWidth="10" strokeLinecap="round" />
      <line x1="130" y1="204" x2="125" y2="168" stroke={SKIN} strokeWidth="10" strokeLinecap="round" />
      {/* Torso */}
      <rect x="88" y="100" width="44" height="72" rx="12" fill={SKIN} stroke={DARK} strokeWidth="1.5" />
      <circle cx="110" cy="85" r="16" fill={SKIN} stroke={DARK} strokeWidth="1.5" />
      {/* Arms animated outward */}
      <g style={{ transformOrigin: '88px 118px', animation: 'lateralRaise 2s ease-in-out infinite' }}>
        <line x1="88" y1="118" x2="52" y2="132" stroke={SKIN} strokeWidth="9" strokeLinecap="round" />
        <circle cx="44" cy="135" r="8" fill={WEIGHT_COLOR} />
      </g>
      <g style={{ transformOrigin: '132px 118px', animation: 'lateralRaise 2s ease-in-out infinite', transform: 'scaleX(-1)', transformBox: 'fill-box' }}>
        <line x1="88" y1="118" x2="52" y2="132" stroke={SKIN} strokeWidth="9" strokeLinecap="round" />
        <circle cx="44" cy="135" r="8" fill={WEIGHT_COLOR} />
      </g>
    </AnimFrame>
  );
}

function PlankAnim() {
  return (
    <AnimFrame width={220} height={150}>
      {/* Floor */}
      <rect x="0" y="130" width="220" height="8" rx="3" fill={GREY} opacity="0.4" />
      {/* Plank body */}
      <g style={{ animation: 'plank 3s ease-in-out infinite' }}>
        <rect x="40" y="100" width="140" height="22" rx="8" fill={SKIN} stroke={DARK} strokeWidth="1.5" />
        <circle cx="185" cy="108" r="13" fill={SKIN} stroke={DARK} strokeWidth="1.5" />
        {/* Forearms */}
        <line x1="55" y1="118" x2="42" y2="130" stroke={SKIN} strokeWidth="9" strokeLinecap="round" />
        <line x1="130" y1="118" x2="143" y2="130" stroke={SKIN} strokeWidth="9" strokeLinecap="round" />
        {/* Feet */}
        <ellipse cx="40" cy="130" rx="10" ry="5" fill={DARK} />
        <ellipse cx="143" cy="130" rx="10" ry="5" fill={DARK} />
      </g>
      {/* Breathing indicator */}
      <circle cx="110" cy="108" r="5" fill="#10b981" opacity="0.8" style={{ animation: 'pulse 2s ease-in-out infinite' }} />
    </AnimFrame>
  );
}

function CrunchAnim() {
  return (
    <AnimFrame width={220} height={180}>
      {/* Floor */}
      <rect x="0" y="160" width="220" height="8" rx="3" fill={GREY} opacity="0.4" />
      {/* Lower body flat */}
      <line x1="60" y1="150" x2="100" y2="140" stroke={SKIN} strokeWidth="10" strokeLinecap="round" />
      <line x1="110" y1="150" x2="150" y2="140" stroke={SKIN} strokeWidth="10" strokeLinecap="round" />
      <ellipse cx="57" cy="153" rx="12" ry="5" fill={DARK} />
      <ellipse cx="113" cy="153" rx="12" ry="5" fill={DARK} />
      {/* Upper body crunching */}
      <g style={{ transformOrigin: '110px 145px', animation: 'crunch 2s ease-in-out infinite' }}>
        <rect x="86" y="120" width="48" height="30" rx="10" fill={SKIN} stroke={DARK} strokeWidth="1.5" />
        <circle cx="110" cy="105" r="15" fill={SKIN} stroke={DARK} strokeWidth="1.5" />
        {/* Arms behind head */}
        <line x1="90" y1="125" x2="78" y2="112" stroke={SKIN} strokeWidth="8" strokeLinecap="round" />
        <line x1="130" y1="125" x2="142" y2="112" stroke={SKIN} strokeWidth="8" strokeLinecap="round" />
      </g>
    </AnimFrame>
  );
}

function HipThrustAnim() {
  return (
    <AnimFrame width={220} height={200}>
      {/* Bench back support */}
      <rect x="140" y="100" width="60" height="50" rx="8" fill={BENCH_COLOR} />
      {/* Floor */}
      <rect x="0" y="175" width="220" height="8" rx="3" fill={GREY} opacity="0.4" />
      {/* Animated hip thrust */}
      <g style={{ transformOrigin: '110px 140px', animation: 'hipThrust 2s ease-in-out infinite' }}>
        {/* Feet on floor */}
        <ellipse cx="55" cy="168" rx="14" ry="6" fill={DARK} />
        <ellipse cx="105" cy="168" rx="14" ry="6" fill={DARK} />
        {/* Legs */}
        <line x1="55" y1="163" x2="72" y2="135" stroke={SKIN} strokeWidth="11" strokeLinecap="round" />
        <line x1="105" y1="163" x2="88" y2="135" stroke={SKIN} strokeWidth="11" strokeLinecap="round" />
        {/* Hip / torso */}
        <rect x="62" y="118" width="90" height="24" rx="10" fill={SKIN} stroke={DARK} strokeWidth="1.5" />
        {/* Bar across hips */}
        <rect x="35" y="114" width="140" height="9" rx="4" fill={BAR_COLOR} />
        <rect x="28" y="106" width="14" height="24" rx="3" fill={WEIGHT_COLOR} />
        <rect x="175" y="106" width="14" height="24" rx="3" fill={WEIGHT_COLOR} />
        {/* Upper back on bench */}
        <rect x="130" y="108" width="55" height="22" rx="8" fill={SKIN} stroke={DARK} strokeWidth="1.5" />
        <circle cx="188" cy="108" r="12" fill={SKIN} stroke={DARK} strokeWidth="1.5" />
      </g>
    </AnimFrame>
  );
}

function CalfRaiseAnim() {
  return (
    <AnimFrame width={220} height={220}>
      <g style={{ transformOrigin: '110px 150px', animation: 'calfRaise 1.5s ease-in-out infinite' }}>
        {/* Calves rising */}
        <ellipse cx="88" cy="205" rx="14" ry="6" fill={DARK} />
        <ellipse cx="132" cy="205" rx="14" ry="6" fill={DARK} />
        <line x1="88" y1="200" x2="92" y2="168" stroke={SKIN} strokeWidth="12" strokeLinecap="round" />
        <line x1="132" y1="200" x2="128" y2="168" stroke={SKIN} strokeWidth="12" strokeLinecap="round" />
        {/* Thighs */}
        <line x1="92" y1="168" x2="97" y2="135" stroke={SKIN} strokeWidth="11" strokeLinecap="round" />
        <line x1="128" y1="168" x2="123" y2="135" stroke={SKIN} strokeWidth="11" strokeLinecap="round" />
        {/* Torso */}
        <rect x="90" y="80" width="40" height="58" rx="12" fill={SKIN} stroke={DARK} strokeWidth="1.5" />
        <circle cx="110" cy="65" r="16" fill={SKIN} stroke={DARK} strokeWidth="1.5" />
        {/* Arms */}
        <line x1="90" y1="100" x2="68" y2="118" stroke={SKIN} strokeWidth="8" strokeLinecap="round" />
        <line x1="130" y1="100" x2="152" y2="118" stroke={SKIN} strokeWidth="8" strokeLinecap="round" />
      </g>
    </AnimFrame>
  );
}

function DipAnim() {
  return (
    <AnimFrame width={220} height={220}>
      {/* Parallel bars */}
      <rect x="30" y="70" width="12" height="100" rx="4" fill={GREY} />
      <rect x="178" y="70" width="12" height="100" rx="4" fill={GREY} />
      <rect x="20" y="65" width="32" height="10" rx="5" fill={BAR_COLOR} />
      <rect x="168" y="65" width="32" height="10" rx="5" fill={BAR_COLOR} />
      {/* Body dipping */}
      <g style={{ transformOrigin: '110px 100px', animation: 'dip 2s ease-in-out infinite' }}>
        {/* Arms */}
        <line x1="36" y1="72" x2="85" y2="100" stroke={SKIN} strokeWidth="9" strokeLinecap="round" />
        <line x1="184" y1="72" x2="135" y2="100" stroke={SKIN} strokeWidth="9" strokeLinecap="round" />
        {/* Torso */}
        <rect x="88" y="100" width="44" height="65" rx="14" fill={SKIN} stroke={DARK} strokeWidth="1.5" />
        {/* Head */}
        <circle cx="110" cy="85" r="15" fill={SKIN} stroke={DARK} strokeWidth="1.5" />
        {/* Legs hanging */}
        <line x1="102" y1="165" x2="95" y2="205" stroke={SKIN} strokeWidth="10" strokeLinecap="round" />
        <line x1="118" y1="165" x2="125" y2="205" stroke={SKIN} strokeWidth="10" strokeLinecap="round" />
      </g>
    </AnimFrame>
  );
}

function MountainClimberAnim() {
  return (
    <AnimFrame width={220} height={160}>
      {/* Floor */}
      <rect x="0" y="145" width="220" height="8" rx="3" fill={GREY} opacity="0.4" />
      {/* Static plank body */}
      <rect x="45" y="95" width="125" height="22" rx="8" fill={SKIN} stroke={DARK} strokeWidth="1.5" />
      <circle cx="173" cy="103" r="13" fill={SKIN} stroke={DARK} strokeWidth="1.5" />
      {/* Arms */}
      <line x1="60" y1="112" x2="45" y2="138" stroke={SKIN} strokeWidth="9" strokeLinecap="round" />
      <line x1="135" y1="112" x2="150" y2="138" stroke={SKIN} strokeWidth="9" strokeLinecap="round" />
      {/* Animated knee drive */}
      <g style={{ transformOrigin: '55px 115px', animation: 'mountainClimber 0.7s ease-in-out infinite' }}>
        <line x1="55" y1="115" x2="72" y2="138" stroke={SKIN} strokeWidth="10" strokeLinecap="round" />
        <ellipse cx="72" cy="140" rx="10" ry="5" fill={DARK} />
      </g>
      {/* Static back leg */}
      <line x1="50" y1="115" x2="30" y2="140" stroke={SKIN} strokeWidth="10" strokeLinecap="round" />
      <ellipse cx="28" cy="142" rx="10" ry="5" fill={DARK} />
    </AnimFrame>
  );
}

function LungeAnim() {
  return (
    <AnimFrame width={220} height={220}>
      <g style={{ transformOrigin: '110px 120px', animation: 'lunge 2s ease-in-out infinite' }}>
        {/* Torso */}
        <rect x="90" y="75" width="40" height="60" rx="12" fill={SKIN} stroke={DARK} strokeWidth="1.5" />
        <circle cx="110" cy="60" r="16" fill={SKIN} stroke={DARK} strokeWidth="1.5" />
        {/* Arms */}
        <line x1="90" y1="95" x2="68" y2="115" stroke={SKIN} strokeWidth="8" strokeLinecap="round" />
        <line x1="130" y1="95" x2="152" y2="115" stroke={SKIN} strokeWidth="8" strokeLinecap="round" />
        {/* Front leg */}
        <line x1="100" y1="135" x2="80" y2="175" stroke={SKIN} strokeWidth="11" strokeLinecap="round" />
        <line x1="80" y1="175" x2="72" y2="210" stroke={SKIN} strokeWidth="10" strokeLinecap="round" />
        <ellipse cx="68" cy="213" rx="14" ry="6" fill={DARK} />
        {/* Back leg */}
        <line x1="118" y1="135" x2="145" y2="170" stroke={SKIN} strokeWidth="11" strokeLinecap="round" />
        <line x1="145" y1="170" x2="155" y2="210" stroke={SKIN} strokeWidth="10" strokeLinecap="round" />
        <ellipse cx="155" cy="213" rx="14" ry="6" fill={DARK} />
      </g>
    </AnimFrame>
  );
}

function GluteBridgeAnim() {
  return (
    <AnimFrame width={220} height={180}>
      {/* Floor */}
      <rect x="0" y="160" width="220" height="8" rx="3" fill={GREY} opacity="0.4" />
      <g style={{ transformOrigin: '110px 140px', animation: 'hipThrust 2s ease-in-out infinite' }}>
        {/* Head on floor */}
        <circle cx="175" cy="138" r="14" fill={SKIN} stroke={DARK} strokeWidth="1.5" />
        <rect x="125" y="126" width="55" height="20" rx="8" fill={SKIN} stroke={DARK} strokeWidth="1.5" />
        {/* Hip raised */}
        <rect x="72" y="110" width="60" height="22" rx="10" fill={SKIN} stroke={DARK} strokeWidth="1.5" />
        {/* Legs */}
        <line x1="80" y1="132" x2="65" y2="158" stroke={SKIN} strokeWidth="11" strokeLinecap="round" />
        <line x1="120" y1="132" x2="135" y2="158" stroke={SKIN} strokeWidth="11" strokeLinecap="round" />
        <ellipse cx="63" cy="161" rx="13" ry="5" fill={DARK} />
        <ellipse cx="137" cy="161" rx="13" ry="5" fill={DARK} />
      </g>
    </AnimFrame>
  );
}

function GenericAnim({ muscleName }) {
  // Generic pulsing dumbbell animation for exercises without a specific animation
  return (
    <AnimFrame width={220} height={200}>
      {/* Standing figure */}
      <ellipse cx="95" cy="195" rx="14" ry="6" fill={DARK} />
      <ellipse cx="125" cy="195" rx="14" ry="6" fill={DARK} />
      <line x1="95" y1="189" x2="100" y2="155" stroke={SKIN} strokeWidth="10" strokeLinecap="round" />
      <line x1="125" y1="189" x2="120" y2="155" stroke={SKIN} strokeWidth="10" strokeLinecap="round" />
      <rect x="90" y="95" width="40" height="63" rx="12" fill={SKIN} stroke={DARK} strokeWidth="1.5" />
      <circle cx="110" cy="80" r="16" fill={SKIN} stroke={DARK} strokeWidth="1.5" />
      {/* Animated arms with weights */}
      <g style={{ transformOrigin: '90px 115px', animation: 'curl 2.2s ease-in-out infinite' }}>
        <line x1="90" y1="115" x2="65" y2="140" stroke={SKIN} strokeWidth="9" strokeLinecap="round" />
        <rect x="48" y="136" width="28" height="10" rx="4" fill={WEIGHT_COLOR} />
      </g>
      <g style={{ transformOrigin: '130px 115px', animation: 'curl 2.2s ease-in-out infinite reverse' }}>
        <line x1="130" y1="115" x2="155" y2="140" stroke={SKIN} strokeWidth="9" strokeLinecap="round" />
        <rect x="145" y="136" width="28" height="10" rx="4" fill={WEIGHT_COLOR} />
      </g>
    </AnimFrame>
  );
}

const animationMap = {
  'Bench Press': BenchPressAnim,
  'Decline Bench Press': BenchPressAnim,
  'Barbell Squat': SquatAnim,
  'Barbell Curls': CurlAnim,
  'Dumbbell Curls': CurlAnim,
  'Hammer Curls': CurlAnim,
  'Preacher Curls': CurlAnim,
  'Pull-ups': PullUpAnim,
  'Lat Pulldown': PullUpAnim,
  'Push-ups': PushUpAnim,
  'Barbell Rows': RowAnim,
  'Seated Cable Row': RowAnim,
  'T-Bar Row': RowAnim,
  'Overhead Press': OverheadPressAnim,
  'Arnold Press': OverheadPressAnim,
  'Deadlift': DeadliftAnim,
  'Lateral Raises': LateralRaiseAnim,
  'Front Raises': LateralRaiseAnim,
  'Plank': PlankAnim,
  'Crunches': CrunchAnim,
  'Russian Twists': CrunchAnim,
  'Hip Thrusts': HipThrustAnim,
  'Calf Raises': CalfRaiseAnim,
  'Dips': DipAnim,
  'Mountain Climbers': MountainClimberAnim,
  'Lunges': LungeAnim,
  'Bulgarian Split Squats': LungeAnim,
  'Glute Bridges': GluteBridgeAnim,
  'Cable Kickbacks': GluteBridgeAnim,
};

export default function ExerciseAnimation({ exerciseName, muscleGroup }) {
  const Anim = animationMap[exerciseName] || GenericAnim;
  return (
    <div className="bg-muted rounded-2xl flex flex-col items-center justify-center py-6 px-4" style={{ minHeight: 180 }}>
      <Anim muscleName={muscleGroup} />
      <p className="text-[11px] text-muted-foreground mt-2 font-medium">{exerciseName}</p>
    </div>
  );
}