export function skillButtonStyle(energy: number): { alpha: number; textColor: string; glow: boolean } {
  const canRelease = energy >= 100;
  return {
    alpha: canRelease ? 1 : 0.48,
    textColor: canRelease ? '#fff4c7' : '#6f6458',
    glow: canRelease
  };
}
