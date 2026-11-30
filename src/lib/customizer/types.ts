export type OptionGroup =
  | "Global"
  | "Boys panel"
  | "Girls panel"
  | "Baby + Toddler panel"
  | "Copy"
  | "Tile 1 (Girls)"
  | "Tile 2 (Boys)"
  | "Tile 1"
  | "Tile 2"
  | "Tile 3"
  | "Tile 4"
  | "Item 1"
  | "Item 2"
  | "Item 3"
  | "Item 4"
  | "Photo & layout"
  | "Typography & layout"
  | "Fabric & watermark"
  | "Animation"
  | "Bottom mascot";

export type Option =
  | {
      kind: "choice";
      key: string;
      label: string;
      group: OptionGroup;
      choices: { value: string; label: string }[];
    }
  | {
      kind: "multi";
      key: string;
      label: string;
      group: OptionGroup;
      choices: { value: string; label: string }[];
    }
  | {
      kind: "range";
      key: string;
      label: string;
      group: OptionGroup;
      min: number;
      max: number;
      step: number;
      unit?: string;
    }
  | {
      kind: "toggle";
      key: string;
      label: string;
      group: OptionGroup;
    }
  | {
      kind: "text";
      key: string;
      label: string;
      group: OptionGroup;
      placeholder?: string;
      maxLength: number;
    };

export interface Section<T = unknown> {
  id: string;
  title: string;
  routePrefix?: string;
  options: Option[];
  defaults: T;
  validate: (cfg: unknown) => T;
}
