export function resultTitleText(title?: string): string {
  if (title === 'Defeat') return '惜败';
  return title ?? '结算';
}
