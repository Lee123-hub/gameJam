// Shared playable coast bounds: expanding the level never changes camera zoom.
const cols=10,rows=24,minRow=-9;
export const WORLD=Object.freeze({
  cols,rows,minRow,maxRow:minRow+rows-1,
  minX:-.2,maxX:cols-.8,minY:minRow-.2,maxY:minRow+rows-.8,
});
