const paths = {
  Home: ['M3 10.5 12 3l9 7.5', 'M5 9.5V21h5v-6h4v6h5V9.5'],
  Trophy: ['M8 21h8', 'M12 17v4', 'M7 4h10v5a5 5 0 0 1-10 0V4Z', 'M7 6H4v1a3 3 0 0 0 3 3', 'M17 6h3v1a3 3 0 0 1-3 3'],
  Baby: ['M9 12h.01', 'M15 12h.01', 'M10 16c.5.3 1.2.5 2 .5s1.5-.2 2-.5', 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', 'M12 3c-1.5 1-1.5 3 0 4'],
  BarChart3: ['M3 3v18h18', 'M8 17v-5', 'M13 17V7', 'M18 17v-8'],
  Bone: ['M17 10c.7.7 1.7.7 2.5 0a2.1 2.1 0 0 0-1-3.5A2.1 2.1 0 0 0 15 5.5c-.7.8-.7 1.8 0 2.5L8 15c-.7-.7-1.7-.7-2.5 0a2.1 2.1 0 0 0 1 3.5 2.1 2.1 0 0 0 3.5 1c.7-.8.7-1.8 0-2.5Z'],
  BookOpenCheck: ['M12 7v14', 'M3 5h6a3 3 0 0 1 3 3 3 3 0 0 1 3-3h6v12h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3H3z', 'm15 11 2 2 4-4'],
  Brain: ['M12 5a3 3 0 0 0-5.8 1A3 3 0 0 0 4 11a3 3 0 0 0 1 5 3 3 0 0 0 5 2.5V5', 'M12 5a3 3 0 0 1 5.8 1A3 3 0 0 1 20 11a3 3 0 0 1-1 5 3 3 0 0 1-5 2.5'],
  Ear: ['M6 8.5a6.5 6.5 0 1 1 13 0c0 6-6 6-6 10a3.5 3.5 0 0 1-7 0', 'M15 8.5a2.5 2.5 0 0 0-5 0v1a2 2 0 1 1 0 4'],
  Eye: ['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z', 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z'],
  FlaskConical: ['M10 2v7.5L4.5 19A2 2 0 0 0 6.3 22h11.4a2 2 0 0 0 1.8-3L14 9.5V2', 'M8.5 2h7', 'M7 16h10'],
  LayoutGrid: ['M3 3h7v7H3z', 'M14 3h7v7h-7z', 'M14 14h7v7h-7z', 'M3 14h7v7H3z'],
  Microscope: ['M6 18h8', 'M3 22h18', 'M14 22a7 7 0 1 0 0-14h-1', 'M9 14h2', 'M9 12a2 2 0 0 1-2-2V6h6v4a2 2 0 0 1-2 2Z', 'M12 6V3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3'],
  Pill: ['m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z', 'm8.5 8.5 7 7'],
  Play: ['M6 4l14 8-14 8z'],
  ScanLine: ['M3 7V5a2 2 0 0 1 2-2h2', 'M17 3h2a2 2 0 0 1 2 2v2', 'M21 17v2a2 2 0 0 1-2 2h-2', 'M7 21H5a2 2 0 0 1-2-2v-2', 'M7 12h10'],
  Stethoscope: ['M5 3v6a5 5 0 0 0 10 0V3', 'M10 14v2a5 5 0 0 0 10 0v-2', 'M20 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z'],
  AlertTriangle: ['M12 3 22 20H2L12 3Z', 'M12 9v5', 'M12 17h.01'],
  AlertCircle: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', 'M12 8v5', 'M12 16h.01'],
  Activity: ['M4 12h4l2-6 4 12 2-6h4'],
  ArrowLeft: ['M19 12H5', 'm12 19-7-7 7-7'],
  Award: ['M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12Z', 'm9 14-2 7 5-3 5 3-2-7'],
  BadgeCheck: ['M12 3 15 8l5 1-3.5 4 1 6-5.5-2.5L6.5 19l1-6L4 9l5-1 3-5Z', 'm9 12 2 2 4-5'],
  Ban: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', 'M5.6 5.6l12.8 12.8'],
  BatteryCharging: ['M3 7h14v10H3z', 'M21 11v2', 'm11 14 2-4h-3l2-4'],
  BellOff: ['M3 3l18 18', 'M6 8a6 6 0 0 1 12 0c0 7 3 7 3 9H9', 'M10 21h4'],
  CalendarClock: ['M4 5h16v15H4z', 'M8 3v4', 'M16 3v4', 'M4 10h16', 'M12 14v3l2 1'],
  CalendarDays: ['M4 5h16v15H4z', 'M8 3v4', 'M16 3v4', 'M4 10h16', 'M8 14h.01', 'M12 14h.01', 'M16 14h.01'],
  ChartColumnBig: ['M4 19V5', 'M4 19h16', 'M8 16v-5', 'M12 16V8', 'M16 16v-7'],
  Check: ['m5 12 4 4L19 6'],
  CheckCircle2: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', 'm8 12 2.5 2.5L16 9'],
  ChevronDown: ['m6 9 6 6 6-6'],
  ChevronLeft: ['m15 18-6-6 6-6'],
  ChevronRight: ['m9 18 6-6-6-6'],
  ChevronUp: ['m18 15-6-6-6 6'],
  Clock3: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', 'M12 7v5h4'],
  ClipboardList: ['M9 5a3 3 0 0 1 6 0', 'M6 5h12v16H6z', 'M9 12h6', 'M9 16h4'],
  Download: ['M12 3v12', 'm7 10 5 5 5-5', 'M5 21h14'],
  EyeOff: ['M3 3l18 18', 'M10.6 10.6a2 2 0 0 0 2.8 2.8', 'M9.9 4.2A9.8 9.8 0 0 1 12 4c5 0 8 4 9 8a12.4 12.4 0 0 1-2.1 3.6', 'M6.2 6.2A12.4 12.4 0 0 0 3 12c1 4 4 8 9 8 1.5 0 2.8-.3 4-.9'],
  FileText: ['M6 3h8l4 4v14H6z', 'M14 3v5h5', 'M9 13h6', 'M9 17h6'],
  Filter: ['M4 5h16l-6 7v5l-4 2v-7L4 5Z'],
  Hand: ['M8 13V5a2 2 0 0 1 4 0v6', 'M12 11V4a2 2 0 0 1 4 0v8', 'M16 12V7a2 2 0 0 1 4 0v7a7 7 0 0 1-14 0v-1'],
  Hash: ['M5 9h14', 'M5 15h14', 'M10 4 8 20', 'M16 4l-2 16'],
  Image: ['M5 5h14v14H5z', 'm5 14 4-4 2 2 3-3', 'M9 9h.01'],
  Info: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', 'M12 11v5', 'M12 8h.01'],
  ListChecks: ['m3 7 2 2 4-4', 'M11 7h10', 'm3 16 2 2 4-4', 'M11 16h10'],
  ListFilter: ['M4 6h16', 'M7 12h10', 'M10 18h4'],
  Lock: ['M7 11V8a5 5 0 0 1 10 0v3', 'M5 11h14v10H5z'],
  LogOut: ['M10 17l5-5-5-5', 'M15 12H3', 'M14 5h5v14h-5'],
  Monitor: ['M4 5h16v11H4z', 'M8 20h8', 'M12 16v4'],
  Moon: ['M21 13a8 8 0 1 1-10-10 7 7 0 0 0 10 10Z'],
  Pencil: ['M4 20h4L19 9l-4-4L4 16v4Z', 'm13-13 4 4'],
  Percent: ['M19 5 5 19', 'M7 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z', 'M17 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z'],
  Plus: ['M12 5v14', 'M5 12h14'],
  RotateCcw: ['M3 12a9 9 0 1 0 3-6.7', 'M3 4v6h6'],
  Settings: ['M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z', 'M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2 3.5-.2-.1a1.7 1.7 0 0 0-1.9.3 1.7 1.7 0 0 0-.5 1.8V23h-4v-.5a1.7 1.7 0 0 0-.5-1.8 1.7 1.7 0 0 0-1.9-.3l-.2.1-2-3.5.1-.1A1.7 1.7 0 0 0 4.6 15 1.7 1.7 0 0 0 3 14H2v-4h1a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1 2-3.5.2.1a1.7 1.7 0 0 0 1.9-.3A1.7 1.7 0 0 0 8.8 1.5V1h4v.5a1.7 1.7 0 0 0 .5 1.8 1.7 1.7 0 0 0 1.9.3l.2-.1 2 3.5-.1.1A1.7 1.7 0 0 0 19.4 9 1.7 1.7 0 0 0 21 10h1v4h-1a1.7 1.7 0 0 0-1.6 1Z'],
  ShieldCheck: ['M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6l-7-3Z', 'm9 12 2 2 4-5'],
  SlidersHorizontal: ['M4 7h5', 'M15 7h5', 'M11 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z', 'M4 17h9', 'M19 17h1', 'M15 17a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z'],
  Search: ['M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Z', 'm20 20-3.5-3.5'],
  Sun: ['M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z', 'M12 2v2', 'M12 20v2', 'M4.9 4.9l1.4 1.4', 'M17.7 17.7l1.4 1.4', 'M2 12h2', 'M20 12h2'],
  Timer: ['M10 2h4', 'M12 14l3-3', 'M12 22a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z'],
  Trash2: ['M3 6h18', 'M8 6V4h8v2', 'M6 6l1 15h10l1-15', 'M10 11v6', 'M14 11v6'],
  UserX: ['M15 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', 'M8.5 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z', 'm17 8 5 5', 'm22 8-5 5'],
  Users: ['M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z', 'M22 21v-2a4 4 0 0 0-3-3.9', 'M16 3.1a4 4 0 0 1 0 7.8'],
  Wifi: ['M5 13a10 10 0 0 1 14 0', 'M8.5 16.5a5 5 0 0 1 7 0', 'M12 20h.01'],
  X: ['M18 6 6 18', 'm6 6 12 12'],
};

function makeIcon(name) {
  return function Icon({ size = 16, strokeWidth = 2, ...props }) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        {...props}
      >
        {(paths[name] || paths.Info).map((path) => <path key={path} d={path} />)}
      </svg>
    );
  };
}

export const AlertTriangle = makeIcon('AlertTriangle');
export const AlertCircle = makeIcon('AlertCircle');
export const Activity = makeIcon('Activity');
export const ArrowLeft = makeIcon('ArrowLeft');
export const Award = makeIcon('Award');
export const BadgeCheck = makeIcon('BadgeCheck');
export const Ban = makeIcon('Ban');
export const BatteryCharging = makeIcon('BatteryCharging');
export const BellOff = makeIcon('BellOff');
export const CalendarClock = makeIcon('CalendarClock');
export const CalendarDays = makeIcon('CalendarDays');
export const ChartColumnBig = makeIcon('ChartColumnBig');
export const Check = makeIcon('Check');
export const CheckCircle2 = makeIcon('CheckCircle2');
export const ChevronDown = makeIcon('ChevronDown');
export const ChevronLeft = makeIcon('ChevronLeft');
export const ChevronRight = makeIcon('ChevronRight');
export const ChevronUp = makeIcon('ChevronUp');
export const Clock3 = makeIcon('Clock3');
export const ClipboardList = makeIcon('ClipboardList');
export const Download = makeIcon('Download');
export const EyeOff = makeIcon('EyeOff');
export const FileText = makeIcon('FileText');
export const Filter = makeIcon('Filter');
export const Hand = makeIcon('Hand');
export const Hash = makeIcon('Hash');
export const Image = makeIcon('Image');
export const Info = makeIcon('Info');
export const ListChecks = makeIcon('ListChecks');
export const ListFilter = makeIcon('ListFilter');
export const Lock = makeIcon('Lock');
export const LogOut = makeIcon('LogOut');
export const Monitor = makeIcon('Monitor');
export const Moon = makeIcon('Moon');
export const Pencil = makeIcon('Pencil');
export const Percent = makeIcon('Percent');
export const Plus = makeIcon('Plus');
export const RotateCcw = makeIcon('RotateCcw');
export const Settings = makeIcon('Settings');
export const ShieldCheck = makeIcon('ShieldCheck');
export const SlidersHorizontal = makeIcon('SlidersHorizontal');
export const Search = makeIcon('Search');
export const Sun = makeIcon('Sun');
export const Timer = makeIcon('Timer');
export const Trash2 = makeIcon('Trash2');
export const UserX = makeIcon('UserX');
export const Users = makeIcon('Users');
export const Wifi = makeIcon('Wifi');
export const X = makeIcon('X');
export const Baby = makeIcon('Baby');
export const BarChart3 = makeIcon('BarChart3');
export const Bone = makeIcon('Bone');
export const BookOpenCheck = makeIcon('BookOpenCheck');
export const Brain = makeIcon('Brain');
export const Ear = makeIcon('Ear');
export const Eye = makeIcon('Eye');
export const FlaskConical = makeIcon('FlaskConical');
export const LayoutGrid = makeIcon('LayoutGrid');
export const Microscope = makeIcon('Microscope');
export const Pill = makeIcon('Pill');
export const Play = makeIcon('Play');
export const ScanLine = makeIcon('ScanLine');
export const Stethoscope = makeIcon('Stethoscope');
export const Home = makeIcon('Home');
export const Trophy = makeIcon('Trophy');
