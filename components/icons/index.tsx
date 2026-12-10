"use client";

import { forwardRef, useId } from "react";
import {
  ArrowDown as ArrowDownOutline,
  ArrowDownIcon as ArrowDownIconOutline,
  ArrowLeft as ArrowLeftOutline,
  ArrowRight as ArrowRightOutline,
  ArrowUp as ArrowUpOutline,
  ArrowUpRight as ArrowUpRightOutline,
  BarChart3 as BarChart3Outline,
  Bell as BellOutline,
  BookOpen as BookOpenOutline,
  Building2 as Building2Outline,
  CalendarDays as CalendarDaysOutline,
  ChartNoAxesColumnIncreasing as ChartNoAxesColumnIncreasingOutline,
  Check as CheckOutline,
  CheckCircle2 as CheckCircle2Outline,
  CheckIcon as CheckIconOutline,
  ChevronDown as ChevronDownOutline,
  ChevronDownIcon as ChevronDownIconOutline,
  ChevronLeft as ChevronLeftOutline,
  ChevronLeftIcon as ChevronLeftIconOutline,
  ChevronRight as ChevronRightOutline,
  ChevronRightIcon as ChevronRightIconOutline,
  ChevronUpIcon as ChevronUpIconOutline,
  CircleCheckIcon as CircleCheckIconOutline,
  CircleIcon as CircleIconOutline,
  ClipboardList as ClipboardListOutline,
  Clock as ClockOutline,
  Clock3 as Clock3Outline,
  Coins as CoinsOutline,
  Compass as CompassOutline,
  Cookie as CookieOutline,
  Copy as CopyOutline,
  CreditCard as CreditCardOutline,
  Download as DownloadOutline,
  Ellipsis as EllipsisOutline,
  ExternalLink as ExternalLinkOutline,
  Eye as EyeOutline,
  EyeOff as EyeOffOutline,
  FileText as FileTextOutline,
  Flower2 as Flower2Outline,
  FolderOpen as FolderOpenOutline,
  Gem as GemOutline,
  Globe as GlobeOutline,
  Globe2 as Globe2Outline,
  GraduationCap as GraduationCapOutline,
  Grid2X2 as Grid2X2Outline,
  GripVerticalIcon as GripVerticalIconOutline,
  HandHeart as HandHeartOutline,
  Handshake as HandshakeOutline,
  Heart as HeartOutline,
  HeartHandshake as HeartHandshakeOutline,
  HeartPulse as HeartPulseOutline,
  HelpCircle as HelpCircleOutline,
  History as HistoryOutline,
  Home as HomeOutline,
  House as HouseOutline,
  Image as ImageOutline,
  ImagePlus as ImagePlusOutline,
  Inbox as InboxOutline,
  InfoIcon as InfoIconOutline,
  Landmark as LandmarkOutline,
  Laptop as LaptopOutline,
  LayoutDashboard as LayoutDashboardOutline,
  Leaf as LeafOutline,
  Lightbulb as LightbulbOutline,
  Loader2Icon as Loader2IconOutline,
  LockKeyhole as LockKeyholeOutline,
  LogOut as LogOutOutline,
  Mail as MailOutline,
  MapPin as MapPinOutline,
  Menu as MenuOutline,
  MessageCircle as MessageCircleOutline,
  Minus as MinusOutline,
  MinusIcon as MinusIconOutline,
  MoreHorizontal as MoreHorizontalOutline,
  MoreHorizontalIcon as MoreHorizontalIconOutline,
  MoveHorizontal as MoveHorizontalOutline,
  OctagonXIcon as OctagonXIconOutline,
  Package as PackageOutline,
  Palette as PaletteOutline,
  PanelLeftIcon as PanelLeftIconOutline,
  Pause as PauseOutline,
  Pencil as PencilOutline,
  Phone as PhoneOutline,
  Play as PlayOutline,
  Plus as PlusOutline,
  RefreshCw as RefreshCwOutline,
  RotateCcw as RotateCcwOutline,
  Save as SaveOutline,
  Scale as ScaleOutline,
  Search as SearchOutline,
  SearchIcon as SearchIconOutline,
  Send as SendOutline,
  Settings as SettingsOutline,
  ShieldCheck as ShieldCheckOutline,
  Shirt as ShirtOutline,
  ShoppingBag as ShoppingBagOutline,
  Smartphone as SmartphoneOutline,
  Sprout as SproutOutline,
  Target as TargetOutline,
  Trash2 as Trash2Outline,
  TrendingUp as TrendingUpOutline,
  TriangleAlertIcon as TriangleAlertIconOutline,
  Trophy as TrophyOutline,
  Truck as TruckOutline,
  Upload as UploadOutline,
  UploadCloud as UploadCloudOutline,
  User as UserOutline,
  UserRound as UserRoundOutline,
  UserRoundCog as UserRoundCogOutline,
  UserRoundPlus as UserRoundPlusOutline,
  Users as UsersOutline,
  UsersRound as UsersRoundOutline,
  Video as VideoOutline,
  Wallet as WalletOutline,
  X as XOutline,
  XIcon as XIconOutline,
  Zap as ZapOutline,
  type LucideIcon,
} from "lucide-react";
import { RealisticIcon, type RealisticIconName } from "../site/realistic-icons";

export type { LucideIcon, LucideProps } from "lucide-react";

// Keep Lucide's props and refs so buttons, menus, and form controls retain their behavior.
function dimensionalIcon(
  name: string,
  Outline: LucideIcon,
  object?: RealisticIconName,
): LucideIcon {
  const Icon = forwardRef<SVGSVGElement, React.ComponentProps<LucideIcon>>(
    function DimensionalIcon(
      {
        size = 24,
        className,
        absoluteStrokeWidth,
        strokeWidth = 2,
        children,
        ...props
      },
      ref,
    ) {
      const uid = `detail-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
      if (object) {
        return (
          <RealisticIcon
            ref={ref}
            size={size}
            className={className}
            {...props}
            name={object}
          >
            {children}
          </RealisticIcon>
        );
      }
      return (
        <Outline
          ref={ref}
          size={size}
          absoluteStrokeWidth={absoluteStrokeWidth}
          strokeWidth={strokeWidth}
          aria-hidden={
            props["aria-label"] || props["aria-labelledby"] || props.role
              ? undefined
              : true
          }
          {...props}
          stroke={`url(#${uid})`}
          className={["dimensional-icon", className].filter(Boolean).join(" ")}
        >
          <defs>
            <linearGradient
              id={uid}
              x1="0"
              y1="0"
              x2="24"
              y2="28"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="currentColor" />
              <stop offset=".32" stopColor="currentColor" stopOpacity=".72" />
              <stop offset=".55" stopColor="currentColor" />
              <stop offset="1" stopColor="currentColor" stopOpacity=".9" />
            </linearGradient>
          </defs>
          {children}
        </Outline>
      );
    },
  );
  Icon.displayName = name;
  return Icon;
}

export const ArrowDown = dimensionalIcon("ArrowDown", ArrowDownOutline);
export const ArrowDownIcon = dimensionalIcon(
  "ArrowDownIcon",
  ArrowDownIconOutline,
);
export const ArrowLeft = dimensionalIcon("ArrowLeft", ArrowLeftOutline);
export const ArrowRight = dimensionalIcon("ArrowRight", ArrowRightOutline);
export const ArrowUp = dimensionalIcon("ArrowUp", ArrowUpOutline);
export const ArrowUpRight = dimensionalIcon(
  "ArrowUpRight",
  ArrowUpRightOutline,
);
export const BarChart3 = dimensionalIcon(
  "BarChart3",
  BarChart3Outline,
  "chart",
);
export const Bell = dimensionalIcon("Bell", BellOutline, "bell");
export const BookOpen = dimensionalIcon(
  "BookOpen",
  BookOpenOutline,
  "book-open",
);
export const Building2 = dimensionalIcon(
  "Building2",
  Building2Outline,
  "building",
);
export const CalendarDays = dimensionalIcon(
  "CalendarDays",
  CalendarDaysOutline,
  "calendar",
);
export const ChartNoAxesColumnIncreasing = dimensionalIcon(
  "ChartNoAxesColumnIncreasing",
  ChartNoAxesColumnIncreasingOutline,
  "chart",
);
export const Check = dimensionalIcon("Check", CheckOutline);
export const CheckCircle2 = dimensionalIcon(
  "CheckCircle2",
  CheckCircle2Outline,
);
export const CheckIcon = dimensionalIcon("CheckIcon", CheckIconOutline);
export const ChevronDown = dimensionalIcon("ChevronDown", ChevronDownOutline);
export const ChevronDownIcon = dimensionalIcon(
  "ChevronDownIcon",
  ChevronDownIconOutline,
);
export const ChevronLeft = dimensionalIcon("ChevronLeft", ChevronLeftOutline);
export const ChevronLeftIcon = dimensionalIcon(
  "ChevronLeftIcon",
  ChevronLeftIconOutline,
);
export const ChevronRight = dimensionalIcon(
  "ChevronRight",
  ChevronRightOutline,
);
export const ChevronRightIcon = dimensionalIcon(
  "ChevronRightIcon",
  ChevronRightIconOutline,
);
export const ChevronUpIcon = dimensionalIcon(
  "ChevronUpIcon",
  ChevronUpIconOutline,
);
export const CircleCheckIcon = dimensionalIcon(
  "CircleCheckIcon",
  CircleCheckIconOutline,
);
export const CircleIcon = dimensionalIcon("CircleIcon", CircleIconOutline);
export const ClipboardList = dimensionalIcon(
  "ClipboardList",
  ClipboardListOutline,
  "clipboard",
);
export const Clock = dimensionalIcon("Clock", ClockOutline, "clock");
export const Clock3 = dimensionalIcon("Clock3", Clock3Outline, "clock");
export const Coins = dimensionalIcon("Coins", CoinsOutline, "coins");
export const Compass = dimensionalIcon("Compass", CompassOutline, "compass");
export const Cookie = dimensionalIcon("Cookie", CookieOutline, "cookie");
export const Copy = dimensionalIcon("Copy", CopyOutline);
export const CreditCard = dimensionalIcon(
  "CreditCard",
  CreditCardOutline,
  "credit-card",
);
export const Download = dimensionalIcon("Download", DownloadOutline);
export const Ellipsis = dimensionalIcon("Ellipsis", EllipsisOutline);
export const ExternalLink = dimensionalIcon(
  "ExternalLink",
  ExternalLinkOutline,
);
export const Eye = dimensionalIcon("Eye", EyeOutline, "eye");
export const EyeOff = dimensionalIcon("EyeOff", EyeOffOutline);
export const FileText = dimensionalIcon("FileText", FileTextOutline, "file");
export const Flower2 = dimensionalIcon("Flower2", Flower2Outline, "flower");
export const FolderOpen = dimensionalIcon(
  "FolderOpen",
  FolderOpenOutline,
  "folder",
);
export const Gem = dimensionalIcon("Gem", GemOutline, "gem");
export const Globe = dimensionalIcon("Globe", GlobeOutline, "globe");
export const Globe2 = dimensionalIcon("Globe2", Globe2Outline, "globe");
export const GraduationCap = dimensionalIcon(
  "GraduationCap",
  GraduationCapOutline,
  "graduation-cap",
);
export const Grid2X2 = dimensionalIcon("Grid2X2", Grid2X2Outline);
export const GripVerticalIcon = dimensionalIcon(
  "GripVerticalIcon",
  GripVerticalIconOutline,
);
export const HandHeart = dimensionalIcon(
  "HandHeart",
  HandHeartOutline,
  "hand-heart",
);
export const Handshake = dimensionalIcon(
  "Handshake",
  HandshakeOutline,
  "handshake",
);
export const Heart = dimensionalIcon("Heart", HeartOutline, "heart");
export const HeartHandshake = dimensionalIcon(
  "HeartHandshake",
  HeartHandshakeOutline,
  "handshake",
);
export const HeartPulse = dimensionalIcon(
  "HeartPulse",
  HeartPulseOutline,
  "heart-pulse",
);
export const HelpCircle = dimensionalIcon("HelpCircle", HelpCircleOutline);
export const History = dimensionalIcon("History", HistoryOutline);
export const Home = dimensionalIcon("Home", HomeOutline, "home");
export const House = dimensionalIcon("House", HouseOutline, "home");
export const Image = dimensionalIcon("Image", ImageOutline, "image");
export const ImagePlus = dimensionalIcon("ImagePlus", ImagePlusOutline);
export const Inbox = dimensionalIcon("Inbox", InboxOutline, "inbox");
export const InfoIcon = dimensionalIcon("InfoIcon", InfoIconOutline);
export const Landmark = dimensionalIcon(
  "Landmark",
  LandmarkOutline,
  "landmark",
);
export const Laptop = dimensionalIcon("Laptop", LaptopOutline, "laptop");
export const LayoutDashboard = dimensionalIcon(
  "LayoutDashboard",
  LayoutDashboardOutline,
);
export const Leaf = dimensionalIcon("Leaf", LeafOutline, "leaf");
export const Lightbulb = dimensionalIcon(
  "Lightbulb",
  LightbulbOutline,
  "lightbulb",
);
export const Loader2Icon = dimensionalIcon("Loader2Icon", Loader2IconOutline);
export const LockKeyhole = dimensionalIcon(
  "LockKeyhole",
  LockKeyholeOutline,
  "lock",
);
export const LogOut = dimensionalIcon("LogOut", LogOutOutline);
export const Mail = dimensionalIcon("Mail", MailOutline, "mail");
export const MapPin = dimensionalIcon("MapPin", MapPinOutline, "map-pin");
export const Menu = dimensionalIcon("Menu", MenuOutline);
export const MessageCircle = dimensionalIcon(
  "MessageCircle",
  MessageCircleOutline,
  "message",
);
export const Minus = dimensionalIcon("Minus", MinusOutline);
export const MinusIcon = dimensionalIcon("MinusIcon", MinusIconOutline);
export const MoreHorizontal = dimensionalIcon(
  "MoreHorizontal",
  MoreHorizontalOutline,
);
export const MoreHorizontalIcon = dimensionalIcon(
  "MoreHorizontalIcon",
  MoreHorizontalIconOutline,
);
export const MoveHorizontal = dimensionalIcon(
  "MoveHorizontal",
  MoveHorizontalOutline,
);
export const OctagonXIcon = dimensionalIcon(
  "OctagonXIcon",
  OctagonXIconOutline,
);
export const Package = dimensionalIcon("Package", PackageOutline, "package");
export const Palette = dimensionalIcon("Palette", PaletteOutline, "palette");
export const PanelLeftIcon = dimensionalIcon(
  "PanelLeftIcon",
  PanelLeftIconOutline,
);
export const Pause = dimensionalIcon("Pause", PauseOutline);
export const Pencil = dimensionalIcon("Pencil", PencilOutline, "pencil");
export const Phone = dimensionalIcon("Phone", PhoneOutline, "phone");
export const Play = dimensionalIcon("Play", PlayOutline);
export const Plus = dimensionalIcon("Plus", PlusOutline);
export const RefreshCw = dimensionalIcon("RefreshCw", RefreshCwOutline);
export const RotateCcw = dimensionalIcon("RotateCcw", RotateCcwOutline);
export const Save = dimensionalIcon("Save", SaveOutline, "save");
export const Scale = dimensionalIcon("Scale", ScaleOutline, "scale");
export const Search = dimensionalIcon("Search", SearchOutline, "search");
export const SearchIcon = dimensionalIcon(
  "SearchIcon",
  SearchIconOutline,
  "search",
);
export const Send = dimensionalIcon("Send", SendOutline, "send");
export const Settings = dimensionalIcon("Settings", SettingsOutline);
export const ShieldCheck = dimensionalIcon(
  "ShieldCheck",
  ShieldCheckOutline,
  "shield-check",
);
export const Shirt = dimensionalIcon("Shirt", ShirtOutline, "shirt");
export const ShoppingBag = dimensionalIcon(
  "ShoppingBag",
  ShoppingBagOutline,
  "shopping-bag",
);
export const Smartphone = dimensionalIcon(
  "Smartphone",
  SmartphoneOutline,
  "smartphone",
);
export const Sprout = dimensionalIcon("Sprout", SproutOutline, "sprout");
export const Target = dimensionalIcon("Target", TargetOutline, "target");
export const Trash2 = dimensionalIcon("Trash2", Trash2Outline, "trash");
export const TrendingUp = dimensionalIcon("TrendingUp", TrendingUpOutline);
export const TriangleAlertIcon = dimensionalIcon(
  "TriangleAlertIcon",
  TriangleAlertIconOutline,
);
export const Trophy = dimensionalIcon("Trophy", TrophyOutline, "trophy");
export const Truck = dimensionalIcon("Truck", TruckOutline, "truck");
export const Upload = dimensionalIcon("Upload", UploadOutline);
export const UploadCloud = dimensionalIcon("UploadCloud", UploadCloudOutline);
export const User = dimensionalIcon("User", UserOutline, "user");
export const UserRound = dimensionalIcon("UserRound", UserRoundOutline, "user");
export const UserRoundCog = dimensionalIcon(
  "UserRoundCog",
  UserRoundCogOutline,
);
export const UserRoundPlus = dimensionalIcon(
  "UserRoundPlus",
  UserRoundPlusOutline,
);
export const Users = dimensionalIcon("Users", UsersOutline, "users");
export const UsersRound = dimensionalIcon(
  "UsersRound",
  UsersRoundOutline,
  "users",
);
export const Video = dimensionalIcon("Video", VideoOutline, "video");
export const Wallet = dimensionalIcon("Wallet", WalletOutline, "wallet");
export const X = dimensionalIcon("X", XOutline);
export const XIcon = dimensionalIcon("XIcon", XIconOutline);
export const Zap = dimensionalIcon("Zap", ZapOutline);
