// Beast-System-3-Resolution/src/resolution-router.ts

import {
  Dispute,
  ResolutionOutcome,
  ResolutionEngine,
} from "./resolution-engine";

export type ResolutionRoute =
  | "CONSTITUTIONAL_REVIEW"
  | "MUNICIPAL_ESCALATION"
  | "LUCR_IMPACT_CHECK"
  | "GLOBAL_GOVERNANCE"
  | "NO_ACTION";

export interface RoutePacket {
  disputeId: string;
  route: ResolutionRoute;
  rationale: string[];
  outcome?: ResolutionOutcome;
  createdAt: string;
}

export class ResolutionRouter {
  constructor(private engine: ResolutionEngine) {}

  public route(dispute: Dispute): RoutePacket {
    const rationale: string[] = [];

    // Compute outcome using ResolutionEngine
    const outcome = this.engine.resolve(dispute);

    // Trauma score routing
    if (outcome.traumaScore >= 0.5) {
      rationale.push(
        "High trauma-risk detected — requires Constitutional Review."
      );
      return this.packet(dispute.id, "CONSTITUTIONAL_REVIEW", rationale, outcome);
    }

    // LUCR score routing
    if (outcome.lucrScore >= 0.5) {
      rationale.push(
        "Strong wellbeing alignment — LUCR Impact Check required."
      );
      return this.packet(dispute.id, "LUCR_IMPACT_CHECK", rationale, outcome);
    }

    // Influence routing
    if (outcome.finalScore >= 0.66) {
      rationale.push(
        "High influence consensus — escalate to Global Governance."
      );
      return this.packet(dispute.id, "GLOBAL_GOVERNANCE", rationale, outcome);
    }

    // Municipal routing
    if (outcome.finalScore >= 0.33) {
      rationale.push(
        "Moderate consensus — Municipal Escalation appropriate."
      );
      return this.packet(dispute.id, "MUNICIPAL_ESCALATION", rationale, outcome);
    }

    // No action
    rationale.push("Low consensus — no governance action required.");
    return this.packet(dispute.id, "NO_ACTION", rationale, outcome);
  }

  private packet(
    disputeId: string,
    route: ResolutionRoute,
    rationale: string[],
    outcome: ResolutionOutcome
  ): RoutePacket {
    return {
      disputeId,
      route,
      rationale,
      outcome,
      createdAt: new Date().toISOString(),
    };
  }
}

// Factory
export function createResolutionRouter(): ResolutionRouter {
  return new ResolutionRouter(new ResolutionEngine());
}
