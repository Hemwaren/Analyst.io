// Shared database row types for Analyst.io.

export interface Profile {
  id: string;
  full_name: string | null;
  role: string | null;
  company: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export type ProjectStatus = "active" | "on-hold" | "completed" | "archived";

export interface Project {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  status: ProjectStatus;
  created_at: string;
  updated_at: string;
  document_count?: number;
  folder_count?: number;
}

export interface Folder {
  id: string;
  user_id: string;
  project_id: string | null;
  name: string;
  created_at: string;
  updated_at: string;
  document_count?: number;
}

export type DocumentType =
  | "brd"
  | "user-story"
  | "gap-analysis"
  | "acceptance-criteria"
  | "rtm"
  | "use-case"
  | "slides"
  | "diagram"
  | "datalens"
  | "copilot"
  | "note";

export interface DocumentRow {
  id: string;
  user_id: string;
  project_id: string | null;
  folder_id: string | null;
  title: string;
  type: string;
  content: string;
  agent_type: string | null;
  version: number;
  created_at: string;
  updated_at: string;
}

export interface DocumentVersion {
  id: string;
  document_id: string;
  user_id: string;
  version: number;
  content: string;
  change_note: string | null;
  created_at: string;
}

export interface AgentRunRow {
  id: string;
  user_id: string;
  agent_type: string;
  input: Record<string, unknown>;
  output: string | null;
  status: "success" | "failed";
  token_input: number | null;
  token_output: number | null;
  model: string | null;
  created_at: string;
}

export interface ExportRow {
  id: string;
  user_id: string;
  document_id: string | null;
  export_type: string;
  file_url: string | null;
  created_at: string;
}

export interface NotificationRow {
  id: string;
  user_id: string;
  title: string;
  message: string;
  read: boolean;
  created_at: string;
}

export interface TemplateRow {
  id: string;
  user_id: string | null;
  name: string;
  description: string | null;
  category: string | null;
  agent_type: string | null;
  content: string;
  created_at: string;
  updated_at: string;
}

// Slide deck structure produced by the Slide Agent.
export interface SlideDeck {
  title: string;
  subtitle?: string;
  audience?: string;
  slides: Slide[];
}

export interface Slide {
  title: string;
  subtitle?: string;
  bullets: string[];
  speakerNotes?: string;
  suggestedVisual?: string;
}

// Chart specification produced by the DataLens Agent.
export type ChartType = "bar" | "line" | "area" | "pie";

export interface ChartSpec {
  type: ChartType;
  title?: string;
  xKey: string;
  yKey: string;
  aggregate: "sum" | "avg" | "count" | "min" | "max";
  topN?: number;
  sort?: "asc" | "desc" | "x";
}

export interface DataLensResult {
  insight: string;
  chart?: ChartSpec | null;
}

// ------------------------------------------------------------
// Diagram Builder (Excalidraw) scene persistence
// ------------------------------------------------------------
// Diagram documents store an Excalidraw scene so they reopen fully editable.
// Legacy diagram documents may instead hold raw Mermaid text.
export interface ExcalidrawScene {
  kind: "excalidraw-scene";
  version: 1;
  elements: unknown[];
  appState?: Record<string, unknown>;
  files?: Record<string, unknown>;
  // Original Mermaid source kept for reference and re-seeding.
  mermaid?: string;
}

// ------------------------------------------------------------
// Slide Editor (in-app PowerPoint-style) structures
// ------------------------------------------------------------
export interface SlideTheme {
  primary: string;
  accent: string;
  background: string;
  text: string;
  fontFamily: string;
  logo?: string;
}

export type SlideElementType = "heading" | "subheading" | "text" | "bullets" | "shape" | "image" | "image-placeholder";
export type SlideShape = "rect" | "ellipse" | "line" | "bar";

export interface SlideElement {
  id: string;
  type: SlideElementType;
  // Position and size as percentages of the slide (0-100) for resolution independence.
  x: number;
  y: number;
  w: number;
  h: number;
  text?: string;
  bullets?: string[];
  fontSize?: number;
  fontWeight?: number;
  color?: string;
  align?: "left" | "center" | "right";
  fill?: string;
  shape?: SlideShape;
  src?: string;
  rotation?: number;
}

export type SlideLayout =
  | "title"
  | "title-bullets"
  | "two-column"
  | "section"
  | "quote"
  | "stat"
  | "closing";

export interface EditableSlide {
  id: string;
  layout: SlideLayout;
  elements: SlideElement[];
  speakerNotes?: string;
  background?: string;
}

export interface EditableDeck {
  kind: "editable-deck";
  version: 1;
  title: string;
  subtitle?: string;
  audience?: string;
  theme: SlideTheme;
  slides: EditableSlide[];
}

// Semantic deck the Slide Agent returns before layout expansion.
export interface SemanticSlide {
  layout: SlideLayout;
  title: string;
  subtitle?: string;
  bullets?: string[];
  columnA?: string[];
  columnB?: string[];
  columnATitle?: string;
  columnBTitle?: string;
  stat?: string;
  statCaption?: string;
  quote?: string;
  attribution?: string;
  speakerNotes?: string;
  suggestedVisual?: string;
}

export interface SemanticDeck {
  title: string;
  subtitle?: string;
  audience?: string;
  palette?: { primary?: string; accent?: string; background?: string };
  slides: SemanticSlide[];
}

// ------------------------------------------------------------
// DataLens dashboard persistence
// ------------------------------------------------------------
export interface DashboardWidget {
  id: string;
  title: string;
  spec: ChartSpec;
  // Aggregated points stored so a saved dashboard renders without raw data.
  data: { name: string; value: number }[];
  layout: { x: number; y: number; w: number; h: number };
}

export interface DashboardDoc {
  kind: "datalens-dashboard";
  version: 1;
  title: string;
  datasetName: string;
  widgets: DashboardWidget[];
}

// Dataset profile computed client side from an uploaded file.
export type ColumnType = "number" | "text" | "date" | "boolean";

export interface ColumnProfile {
  name: string;
  type: ColumnType;
  missing: number;
  unique: number;
  sample: string[];
  min?: number;
  max?: number;
  mean?: number;
}

export interface DatasetProfile {
  fileName: string;
  rowCount: number;
  columnCount: number;
  missingCells: number;
  columns: ColumnProfile[];
}
