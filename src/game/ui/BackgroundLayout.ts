export interface BackgroundLayout {
  width: number;
  height: number;
}

export interface BackgroundPlacement extends BackgroundLayout {
  x: number;
  y: number;
}

export function createCoverBackgroundLayout(sourceWidth: number, sourceHeight: number, targetWidth: number, targetHeight: number): BackgroundLayout {
  const scale = Math.max(targetWidth / sourceWidth, targetHeight / sourceHeight);
  return {
    width: Math.round(sourceWidth * scale),
    height: Math.round(sourceHeight * scale)
  };
}

export function createCoverBackgroundPlacement(sourceWidth: number, sourceHeight: number, targetWidth: number, targetHeight: number): BackgroundPlacement {
  return {
    x: Math.round(targetWidth / 2),
    y: Math.round(targetHeight / 2),
    ...createCoverBackgroundLayout(sourceWidth, sourceHeight, targetWidth, targetHeight)
  };
}
