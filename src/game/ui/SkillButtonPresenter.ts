export interface SkillButtonViewState {
  alpha: number;
  textColor: string;
  glow: boolean;
  assetEnergy: number;
}

export function skillButtonViewState(energy: number, alive = true): SkillButtonViewState {
  const normalizedEnergy = alive ? Math.max(0, Math.min(100, Math.floor(energy))) : 0;
  const canRelease = alive && normalizedEnergy >= 100;
  return {
    alpha: canRelease ? 1 : 0.36,
    textColor: canRelease ? '#fff4c7' : '#6f6458',
    glow: canRelease,
    assetEnergy: normalizedEnergy
  };
}
