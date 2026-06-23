import type { ElementType } from '../types/GameTypes';

export type SpecialTileType = 'element_orb' | 'god_orb' | 'blast_orb';
export interface Tile { element: ElementType; row: number; col: number; specialType?: SpecialTileType; }
export interface Match { element: ElementType; tiles: Tile[]; }
export interface BoardPosition { row: number; col: number; }
export interface CreatedSpecialTile { type: SpecialTileType; element: ElementType; row: number; col: number; }
export interface ResolveStep { matches: Match[]; removed: number; }
export interface ResolveResult { steps: ResolveStep[]; totalRemoved: number; specialTilesCreated: CreatedSpecialTile[]; }
export interface SpecialActivateResult { removed: number; element: ElementType; type: SpecialTileType; }

function seeded(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

export class Match3System {
  private rand: () => number;

  constructor(private rows: number, private cols: number, private elements: ElementType[], seed = Date.now()) {
    this.rand = seeded(seed);
  }

  createBoard(): Tile[][] {
    const board: Tile[][] = [];
    for (let row = 0; row < this.rows; row++) {
      board[row] = [];
      for (let col = 0; col < this.cols; col++) {
        board[row][col] = { element: this.pickElementAvoidingMatch(board, row, col), row, col };
      }
    }
    return board;
  }

  private pickElementAvoidingMatch(board: Tile[][], row: number, col: number): ElementType {
    const candidates = [...this.elements].sort(() => this.rand() - 0.5);
    return candidates.find(element => {
      const horizontal = col >= 2 && board[row][col - 1]?.element === element && board[row][col - 2]?.element === element;
      const vertical = row >= 2 && board[row - 1]?.[col]?.element === element && board[row - 2]?.[col]?.element === element;
      return !horizontal && !vertical;
    }) ?? candidates[0];
  }

  static fromElements(elements: ElementType[][]): Tile[][] {
    return elements.map((row, rowIndex) => row.map((element, colIndex) => ({ element, row: rowIndex, col: colIndex })));
  }

  static swap(board: Tile[][], from: BoardPosition, to: BoardPosition): boolean {
    if (!this.isInside(board, from) || !this.isInside(board, to)) return false;
    const distance = Math.abs(from.row - to.row) + Math.abs(from.col - to.col);
    if (distance !== 1) return false;

    const first = board[from.row][from.col];
    const second = board[to.row][to.col];
    board[from.row][from.col] = { ...second, row: from.row, col: from.col };
    board[to.row][to.col] = { ...first, row: to.row, col: to.col };
    return true;
  }

  static resolve(board: Tile[][], elements: ElementType[], seed = Date.now()): ResolveResult {
    const rand = seeded(seed);
    const steps: ResolveStep[] = [];
    const specialTilesCreated: CreatedSpecialTile[] = [];

    while (true) {
      const matches = this.findMatches(board);
      if (matches.length === 0) break;

      const matchedKeys = new Set<string>();
      const specials = this.specialsFromMatches(matches);
      matches.forEach(match => match.tiles.forEach(tile => matchedKeys.add(`${tile.row}:${tile.col}`)));
      specials.forEach(special => matchedKeys.delete(`${special.row}:${special.col}`));
      steps.push({ matches, removed: matchedKeys.size });
      this.collapseAndFill(board, matchedKeys, elements, rand);
      specials.forEach(special => {
        board[special.row][special.col] = { element: special.element, row: special.row, col: special.col, specialType: special.type };
        specialTilesCreated.push(special);
      });
    }

    return { steps, totalRemoved: steps.reduce((sum, step) => sum + step.removed, 0), specialTilesCreated };
  }

  static findMatches(board: Tile[][]): Match[] {
    const matches: Match[] = [];
    const rows = board.length;
    const cols = board[0]?.length ?? 0;

    for (let row = 0; row < rows; row++) {
      let start = 0;
      for (let col = 1; col <= cols; col++) {
        if (col < cols && board[row][col].element === board[row][start].element) continue;
        if (col - start >= 3) matches.push({ element: board[row][start].element, tiles: board[row].slice(start, col) });
        start = col;
      }
    }

    for (let col = 0; col < cols; col++) {
      let start = 0;
      for (let row = 1; row <= rows; row++) {
        if (row < rows && board[row][col].element === board[start][col].element) continue;
        if (row - start >= 3) matches.push({ element: board[start][col].element, tiles: Array.from({ length: row - start }, (_, i) => board[start + i][col]) });
        start = row;
      }
    }
    return matches;
  }

  static activateSpecialTile(board: Tile[][], position: BoardPosition, elements: ElementType[], seed = Date.now()): SpecialActivateResult {
    if (!this.isInside(board, position)) return { removed: 0, element: elements[0], type: 'element_orb' };
    const tile = board[position.row][position.col];
    if (!tile.specialType) return { removed: 0, element: tile.element, type: 'element_orb' };

    const removed = new Set<string>();
    if (tile.specialType === 'element_orb') {
      board.flat().forEach(current => {
        if (current.element === tile.element) removed.add(`${current.row}:${current.col}`);
      });
    } else if (tile.specialType === 'blast_orb') {
      for (let row = position.row - 1; row <= position.row + 1; row++) {
        for (let col = position.col - 1; col <= position.col + 1; col++) {
          if (this.isInside(board, { row, col })) removed.add(`${row}:${col}`);
        }
      }
    } else {
      for (let row = 0; row < board.length; row++) {
        for (let col = 0; col < (board[0]?.length ?? 0); col++) {
          if (row === position.row || col === position.col) removed.add(`${row}:${col}`);
        }
      }
    }

    this.collapseAndFill(board, removed, elements, seeded(seed));
    return { removed: removed.size, element: tile.element, type: tile.specialType };
  }

  private static specialsFromMatches(matches: Match[]): CreatedSpecialTile[] {
    const byElement = new Map<ElementType, Tile[]>();
    matches.forEach(match => byElement.set(match.element, [...(byElement.get(match.element) ?? []), ...match.tiles]));
    const shapeSpecials = [...byElement.entries()].flatMap(([element, tiles]) => {
      const counts = new Map<string, number>();
      tiles.forEach(tile => counts.set(`${tile.row}:${tile.col}`, (counts.get(`${tile.row}:${tile.col}`) ?? 0) + 1));
      const pivot = tiles.find(tile => (counts.get(`${tile.row}:${tile.col}`) ?? 0) > 1);
      return pivot ? [{ type: 'blast_orb' as const, element, row: pivot.row, col: pivot.col }] : [];
    });
    if (shapeSpecials.length > 0) return shapeSpecials;

    return matches.flatMap(match => {
      if (match.tiles.length < 4) return [];
      const anchor = match.tiles[Math.floor(match.tiles.length / 2)];
      return [{
        type: match.tiles.length >= 5 ? 'god_orb' : 'element_orb',
        element: match.element,
        row: anchor.row,
        col: anchor.col
      }];
    });
  }

  private static isInside(board: Tile[][], position: BoardPosition): boolean {
    return position.row >= 0 && position.row < board.length && position.col >= 0 && position.col < (board[0]?.length ?? 0);
  }

  private static collapseAndFill(board: Tile[][], removed: Set<string>, elements: ElementType[], rand: () => number): void {
    const rows = board.length;
    const cols = board[0]?.length ?? 0;

    for (let col = 0; col < cols; col++) {
      const kept: ElementType[] = [];
      for (let row = rows - 1; row >= 0; row--) {
        if (!removed.has(`${row}:${col}`)) kept.push(board[row][col].element);
      }

      for (let row = rows - 1; row >= 0; row--) {
        const element = kept.shift() ?? elements[Math.floor(rand() * elements.length)];
        board[row][col] = { element, row, col };
      }
    }
  }
}
