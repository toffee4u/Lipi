import React from 'react';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react';
import {
  AccessibilityIcon,
  AddSquareIcon,
  Alert02Icon,
  ArrowDown01Icon,
  ArrowDown02Icon,
  ArrowExpand02Icon,
  ArrowLeft01Icon,
  ArrowLeftDoubleIcon,
  ArrowRight01Icon,
  ArrowRightDoubleIcon,
  ArrowShrink02Icon,
  ArrowUp02Icon,
  ArrowUpRight01Icon,
  ArtboardIcon,
  Cancel01Icon,
  ChartIncreaseIcon,
  CircleIcon,
  CodeIcon,
  ComputerIcon,
  Copy01Icon,
  Cursor02Icon,
  DashboardSpeed01Icon,
  DashboardSquare02Icon,
  Delete02Icon,
  Download04Icon,
  Eraser01Icon,
  EyeIcon,
  File02Icon,
  FileScriptIcon,
  FileUploadIcon,
  FilterHorizontalIcon,
  FloppyDiskIcon,
  Folder02Icon,
  FolderArchiveIcon,
  FullScreenIcon,
  GridViewIcon,
  GroupItemsIcon,
  Heading01Icon,
  HighlighterIcon,
  Image02Icon,
  KeyboardIcon,
  Layers01Icon,
  LayoutTemplateIcon,
  LayoutTwoColumnIcon,
  LinkSquare02Icon,
  MagicWand01Icon,
  MinusSignIcon,
  Moon02Icon,
  Package01Icon,
  PaintBoardIcon,
  PenTool03Icon,
  PencilEdit01Icon,
  PencilEdit02Icon,
  PlusSignIcon,
  QuillWrite02Icon,
  Redo02Icon,
  RefreshIcon,
  RotateLeft01Icon,
  RotateRight01Icon,
  ScanIcon,
  Search01Icon,
  Settings02Icon,
  Shapes01Icon,
  ShieldEnergyIcon,
  ShuffleIcon,
  SidebarLeftIcon,
  SigmaIcon,
  SparklesIcon,
  SquareIcon,
  SquareLock02Icon,
  SquareUnlock02Icon,
  StarIcon,
  Sun03Icon,
  TextIcon,
  TextStrikethroughIcon,
  Tick02Icon,
  Undo02Icon,
  UngroupItemsIcon,
  Upload04Icon,
  ViewOffSlashIcon,
  ZoomInAreaIcon,
  ZoomOutAreaIcon,
} from '@hugeicons/core-free-icons';

export interface LipiIconProps {
  size?: number | string;
  strokeWidth?: number;
  color?: string;
  className?: string;
  style?: React.CSSProperties;
  'aria-hidden'?: boolean | 'true' | 'false';
  fill?: string;
}

function makeIcon(icon: IconSvgElement, defaultStroke = 1.75) {
  const IconComp: React.FC<LipiIconProps> = ({
    size = 18,
    strokeWidth = defaultStroke,
    color = 'currentColor',
    className,
    style,
    'aria-hidden': ariaHidden,
  }) => (
    <HugeiconsIcon
      icon={icon}
      size={size}
      strokeWidth={strokeWidth}
      color={color}
      className={className}
      style={style}
      aria-hidden={ariaHidden}
    />
  );
  return IconComp;
}

export const Accessibility = makeIcon(AccessibilityIcon);
export const AlertTriangle = makeIcon(Alert02Icon);
export const ArrowDown = makeIcon(ArrowDown02Icon);
export const ArrowUp = makeIcon(ArrowUp02Icon);
export const ArrowUpRight = makeIcon(ArrowUpRight01Icon);
export const BookTemplate = makeIcon(LayoutTemplateIcon);
export const Check = makeIcon(Tick02Icon);
export const ChevronDown = makeIcon(ArrowDown01Icon);
export const ChevronLeft = makeIcon(ArrowLeft01Icon);
export const ChevronRight = makeIcon(ArrowRight01Icon);
export const ChevronsLeft = makeIcon(ArrowLeftDoubleIcon);
export const ChevronsRight = makeIcon(ArrowRightDoubleIcon);
export const Circle = makeIcon(CircleIcon);
export const Code2 = makeIcon(CodeIcon);
export const Columns2 = makeIcon(LayoutTwoColumnIcon);
export const Copy = makeIcon(Copy01Icon);
export const Download = makeIcon(Download04Icon);
export const Edit3 = makeIcon(PencilEdit02Icon);
export const Eraser = makeIcon(Eraser01Icon);
export const ExternalLink = makeIcon(LinkSquare02Icon);
export const Eye = makeIcon(EyeIcon);
export const EyeOff = makeIcon(ViewOffSlashIcon);
export const FileJson = makeIcon(FileScriptIcon);
export const FileText = makeIcon(File02Icon);
export const FileUp = makeIcon(FileUploadIcon);
export const FolderArchive = makeIcon(FolderArchiveIcon);
export const FolderOpen = makeIcon(Folder02Icon);
export const Frame = makeIcon(ArtboardIcon);
export const Gauge = makeIcon(DashboardSpeed01Icon);
export const Grid = makeIcon(GridViewIcon);
export const Group = makeIcon(GroupItemsIcon);
export const Heading = makeIcon(Heading01Icon);
export const Highlighter = makeIcon(HighlighterIcon);
export const Image = makeIcon(Image02Icon);
export const Keyboard = makeIcon(KeyboardIcon);
export const Layers = makeIcon(Layers01Icon);
export const LayoutDashboard = makeIcon(DashboardSquare02Icon);
export const ListFilter = makeIcon(FilterHorizontalIcon);
export const Lock = makeIcon(SquareLock02Icon);
export const Maximize = makeIcon(FullScreenIcon);
export const Maximize2 = makeIcon(ArrowExpand02Icon);
export const Minimize2 = makeIcon(ArrowShrink02Icon);
export const Minus = makeIcon(MinusSignIcon);
export const Monitor = makeIcon(ComputerIcon);
export const Moon = makeIcon(Moon02Icon);
export const MousePointer2 = makeIcon(Cursor02Icon);
export const Package = makeIcon(Package01Icon);
export const Palette = makeIcon(PaintBoardIcon);
export const PanelLeft = makeIcon(SidebarLeftIcon);
export const Pencil = makeIcon(PencilEdit01Icon);
export const PenLine = makeIcon(QuillWrite02Icon);
export const PenTool = makeIcon(PenTool03Icon);
export const Plus = makeIcon(PlusSignIcon);
export const PlusSquare = makeIcon(AddSquareIcon);
export const Redo2 = makeIcon(Redo02Icon);
export const RefreshCw = makeIcon(RefreshIcon);
export const RotateCcw = makeIcon(RotateLeft01Icon);
export const RotateCw = makeIcon(RotateRight01Icon);
export const Save = makeIcon(FloppyDiskIcon);
export const ScanEye = makeIcon(ScanIcon);
export const Search = makeIcon(Search01Icon);
export const Settings = makeIcon(Settings02Icon);
export const Shapes = makeIcon(Shapes01Icon);
export const ShieldCheck = makeIcon(ShieldEnergyIcon);
export const Shuffle = makeIcon(ShuffleIcon);
export const Sigma = makeIcon(SigmaIcon);
export const Sparkles = makeIcon(SparklesIcon);
export const SplitSquareHorizontal = makeIcon(LayoutTwoColumnIcon);
export const Square = makeIcon(SquareIcon);
export const Star = makeIcon(StarIcon);
export const Strikethrough = makeIcon(TextStrikethroughIcon);
export const Sun = makeIcon(Sun03Icon);
export const Trash2 = makeIcon(Delete02Icon);
export const TrendingUp = makeIcon(ChartIncreaseIcon);
export const Type = makeIcon(TextIcon);
export const Undo2 = makeIcon(Undo02Icon);
export const Ungroup = makeIcon(UngroupItemsIcon);
export const Unlock = makeIcon(SquareUnlock02Icon);
export const Upload = makeIcon(Upload04Icon);
export const Wand2 = makeIcon(MagicWand01Icon);
export const X = makeIcon(Cancel01Icon);
export const ZoomIn = makeIcon(ZoomInAreaIcon);
export const ZoomOut = makeIcon(ZoomOutAreaIcon);
