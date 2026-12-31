// Minimal typings for the tubes cursor build of `threejs-components`,
// which ships without type declarations.
interface TubesApp {
  three: {
    minPixelRatio: number;
    maxPixelRatio: number;
    resize: () => void;
  };
  tubes: {
    setColors: (colors: string[]) => void;
    setLightsColors: (colors: string[]) => void;
  };
}

declare module "threejs-components/build/cursors/tubes1.min.js" {
  const TubesCursor: (
    canvas: HTMLCanvasElement,
    options?: {
      tubes?: {
        count?: number;
        minTubularSegments?: number;
        maxTubularSegments?: number;
        colors?: string[];
        lights?: { intensity?: number; colors?: string[] };
      };
    },
  ) => TubesApp;
  export default TubesCursor;
}
