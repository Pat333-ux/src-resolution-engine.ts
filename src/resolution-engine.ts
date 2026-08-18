// Beast-System-3-Resolution/src/resolution-engine.ts

export interface Stakeholder {
  id: string;
  name: string;
  lucrWeight: number;      // 0–1 wellbeing alignment
  traumaWeight: number;    // 0–1 trauma‑risk sensitivity
  influence: number;       // 0–1 authority signal
}

export interface Dispute {
  id: string;
  title: string;
  description: string;
  createdAt: string;
  stakeholders: Stakeholder[];
  payload: Record<string, unknown>;
}

export interface ResolutionOutcome {
  id: string;
  disputeId: string;
  finalScore: number;
  traumaScore: number;
  lucrScore: number;
  bindingDecision: string;
  createdAt: string;
  details: Record<string, unknown>;
}

export class ResolutionEngine {
  public resolve(dispute: Dispute): ResolutionOutcome {
    let totalInfluence = 0;
    let totalTrauma = 0;
    let totalLucr = 0;

    for (const s of dispute.stakeholders) {
      totalInfluence += s.influence;
      totalTrauma += s.traumaWeight * s.influence;
      totalLucr += s.lucrWeight * s.influence;
    }

    const finalScore = (totalInfluence + totalTrauma + totalLucr) / 3;

    const bindingDecision =
      finalScore >= 0.66
        ? "APPROVED — High consensus"
        : finalScore >= 0.33
        ? "MODIFY — Medium consensus"
        : "REJECTED — Low consensus";

    return {
      id: `resolution_${dispute.id}`,
      disputeId: dispute.id,
      finalScore,
      traumaScore: totalTrauma,
      lucrScore: totalLucr,
      bindingDecision,
      createdAt: new Date().toISOString(),
      details: {
        stakeholderCount: dispute.stakeholders.length,
        finalScore,
        traumaScore: totalTrauma,
        lucrScore: totalLucr,
      },
    };
  }
}

// Bootstrap factory
export function createDefaultResolutionEngine(): ResolutionEngine {
  return new ResolutionEngine();
}
