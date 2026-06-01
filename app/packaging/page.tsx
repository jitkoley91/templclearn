'use client'
import { SectionHero, ContentWrap, Callout, StepCard, CodeBlock } from '@/components/ui'
export default function PackagingPage() {
  return (
    <div>
      <SectionHero badge="PACKAGING MACHINERY" sector="MECHANICAL GALAXY · SECTOR 4"
        title="Industrial Factory<br/>Planet"
        subtitle="Stretch wrappers, conveyors, 6-axis cobot pick-and-place with inverse kinematics and state machine design"
        color="#8899bb"
        stats={[{ val: '6DOF', label: 'COBOT' }, { val: 'IK', label: 'KINEMATICS' }, { val: 'HMI', label: 'SCADA' }, { val: 'OEE', label: 'KPI' }]}
      />
      <ContentWrap>
        <div className="space-y-6">
          <Callout type="info">Modern packaging lines integrate PLCs for sequencing, VFDs for speed control, vision systems for inspection, and collaborative robots for flexible pick-and-place — all networked over EtherNet/IP or PROFINET.</Callout>
          <div className="grid md:grid-cols-2 gap-4">
            {[
              { title: 'Pallet Stretch Wrapper', desc: 'State machine: HOME → CLAMP_FILM → ROTATE_TABLE → WRAP_CYCLE → CUT_FILM → RELEASE → HOME. Table rotation (0.1–12 RPM via VFD), film tension control via dancer-arm dancer potentiometer feedback to PID loop, wrap count counter for overlap calculation.' },
              { title: '6-Axis Cobot Pick & Place', desc: 'Analytical 2-link planar IK: J1 = atan2(-tx, -tz), cosine rule for elbow angle J2, J3 = -(J2+J3)-π/2 for gripper orientation. 12-phase state machine: Idle → MoveToPickPre → Pick → Grasp → MoveToPlace → Release → ReturnHome.' },
              { title: 'Conveyor Control', desc: 'Zone-based accumulation conveyor with photoeye sensors. Each zone: speed setpoint to VFD, jam detection (item present > 5s with downstream zone full), gap control for uniform product spacing. Energy saving: zero-speed when empty.' },
              { title: 'Vision Integration', desc: 'Cognex In-Sight 9000 communicates via Ethernet/IP or discrete I/O. Trigger from PLC on product-present sensor. Read: Pass/Fail, barcode string, position offset (X/Y/θ) for robot correction. Reject: divert gate or pusher cylinder.' },
            ].map((c, i) => (
              <div key={c.title} className="glass-card p-5" style={{ borderColor: '#8899bb25' }}>
                <div className="font-orbitron font-bold text-sm mb-2" style={{ color: '#8899bb' }}>{c.title}</div>
                <div className="text-sm text-white/60 leading-relaxed">{c.desc}</div>
              </div>
            ))}
          </div>
          <CodeBlock title="Cobot IK — 2-Link Planar Inverse Kinematics" language="ST" color="#8899bb"
            code={`(* Analytical 2-link planar IK — real implementation *)
FUNCTION_BLOCK CoBot_IK
VAR_INPUT
  Target_X : REAL;  (* mm in robot base frame *)
  Target_Z : REAL;  (* vertical *)
  L1       : REAL := 350.0;  (* upper arm length mm *)
  L2       : REAL := 300.0;  (* forearm length mm *)
  ElbowUp  : BOOL := TRUE;   (* elbow configuration *)
END_VAR
VAR_OUTPUT
  J1       : REAL;   (* base rotation, rad *)
  J2       : REAL;   (* shoulder angle, rad *)
  J3       : REAL;   (* elbow angle, rad *)
  J4       : REAL;   (* wrist for horizontal tool *)
  Reachable: BOOL;
END_VAR
VAR
  r, cosJ3, sinJ3 : REAL;
END_VAR

(* Distance from shoulder to target *)
r := SQRT(Target_X * Target_X + Target_Z * Target_Z);

(* Check reachability *)
Reachable := (r <= L1 + L2) AND (r >= ABS(L1 - L2));

IF Reachable THEN
  (* Base rotation: point toward target *)
  J1 := ATAN2(-Target_X, -Target_Z);
  
  (* Elbow angle via cosine rule *)
  cosJ3 := (r * r - L1 * L1 - L2 * L2) / (2.0 * L1 * L2);
  cosJ3 := LIMIT(-1.0, cosJ3, 1.0);
  sinJ3 := SQRT(1.0 - cosJ3 * cosJ3);
  IF NOT ElbowUp THEN sinJ3 := -sinJ3; END_IF;
  J3 := ATAN2(sinJ3, cosJ3);
  
  (* Shoulder angle *)
  J2 := ATAN2(Target_Z, Target_X)
      - ATAN2(L2 * sinJ3, L1 + L2 * cosJ3);
  
  (* Wrist: keep tool horizontal *)
  J4 := -(J2 + J3) - PI / 2.0;
END_IF;`}
          />
        </div>
      </ContentWrap>
    </div>
  )
}
