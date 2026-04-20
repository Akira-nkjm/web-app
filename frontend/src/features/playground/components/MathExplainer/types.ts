export type SelectedDetails =
  | { kind: "input"; label: string }
  | {
      kind: "hidden";
      wIn: number[];
      b: number;
      wOut: number[] | null;
      label: string;
    };
