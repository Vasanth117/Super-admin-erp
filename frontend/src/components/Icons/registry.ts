import type { ComponentType } from "react";
import type { LucideProps } from "lucide-react";

import type { SuperAdminIconName } from "./names";

import { LayoutDashboardIcon } from "./generated/layout-dashboard";
import { Building2Icon } from "./generated/building-2";
import { RocketIcon } from "./generated/rocket";
import { RefreshCwIcon } from "./generated/refresh-cw";
import { TargetIcon } from "./generated/target";
import { LayersIcon } from "./generated/layers";
import { PuzzleIcon } from "./generated/puzzle";
import { ReceiptIcon } from "./generated/receipt";
import { WalletIcon } from "./generated/wallet";
import { UsersIcon } from "./generated/users";
import { PaletteIcon } from "./generated/palette";
import { SettingsIcon } from "./generated/settings";
import { PlugIcon } from "./generated/plug";
import { CodeIcon } from "./generated/code";
import { ActivityIcon } from "./generated/activity";
import { TriangleAlertIcon } from "./generated/triangle-alert";
import { ShieldIcon } from "./generated/shield";
import { KeyRoundIcon } from "./generated/key-round";
import { ScrollTextIcon } from "./generated/scroll-text";
import { DatabaseBackupIcon } from "./generated/database-backup";
import { BellIcon } from "./generated/bell";
import { LifeBuoyIcon } from "./generated/life-buoy";
import { ChartLineIcon } from "./generated/chart-line";
import { ScaleIcon } from "./generated/scale";
import { PresentationIcon } from "./generated/presentation";
import { SlidersHorizontalIcon } from "./generated/sliders-horizontal";
import { SearchIcon } from "./generated/search";
import { PlusIcon } from "./generated/plus";
import { ChevronDownIcon } from "./generated/chevron-down";
import { ChevronRightIcon } from "./generated/chevron-right";
import { ChevronLeftIcon } from "./generated/chevron-left";
import { DownloadIcon } from "./generated/download";
import { UploadIcon } from "./generated/upload";
import { FilterIcon } from "./generated/filter";
import { EllipsisIcon } from "./generated/ellipsis";
import { CheckIcon } from "./generated/check";
import { XIcon } from "./generated/x";
import { CalendarIcon } from "./generated/calendar";
import { CircleHelpIcon } from "./generated/circle-help";
import { ArrowUpRightIcon } from "./generated/arrow-up-right";
import { TrendingUpIcon } from "./generated/trending-up";
import { TrendingDownIcon } from "./generated/trending-down";
import { GraduationCapIcon } from "./generated/graduation-cap";
import { UserIcon } from "./generated/user";
import { ServerIcon } from "./generated/server";
import { GlobeIcon } from "./generated/globe";
import { MailIcon } from "./generated/mail";
import { LockIcon } from "./generated/lock";
import { EyeIcon } from "./generated/eye";
import { ClockIcon } from "./generated/clock";
import { CircleCheckIcon } from "./generated/circle-check";
import { CircleXIcon } from "./generated/circle-x";
import { InfoIcon } from "./generated/info";
import { CreditCardIcon } from "./generated/credit-card";
import { FileTextIcon } from "./generated/file-text";
import { HistoryIcon } from "./generated/history";
import { ZapIcon } from "./generated/zap";
import { CpuIcon } from "./generated/cpu";
import { HardDriveIcon } from "./generated/hard-drive";
import { MailCheckIcon } from "./generated/mail-check";
import { PlayIcon } from "./generated/play";
import { PauseIcon } from "./generated/pause";
import { RotateCcwIcon } from "./generated/rotate-ccw";
import { Trash2Icon } from "./generated/trash-2";
import { PencilIcon } from "./generated/pencil";
import { CopyIcon } from "./generated/copy";
import { ExternalLinkIcon } from "./generated/external-link";
import { LogOutIcon } from "./generated/log-out";
import { MoonIcon } from "./generated/moon";
import { UserPlusIcon } from "./generated/user-plus";
import { ShieldCheckIcon } from "./generated/shield-check";
import { FingerprintIcon } from "./generated/fingerprint";
import { MonitorIcon } from "./generated/monitor";
import { SmartphoneIcon } from "./generated/smartphone";
import { CloudIcon } from "./generated/cloud";
import { MegaphoneIcon } from "./generated/megaphone";
import { MessageSquareIcon } from "./generated/message-square";
import { TicketIcon } from "./generated/ticket";
import { SendIcon } from "./generated/send";
import { GitBranchIcon } from "./generated/git-branch";
import { LinkIcon } from "./generated/link";
import { Columns3Icon } from "./generated/columns-3";
import { ListIcon } from "./generated/list";
import { KanbanIcon } from "./generated/kanban";
import { ArrowLeftIcon } from "./generated/arrow-left";
import { MapPinIcon } from "./generated/map-pin";
import { PhoneIcon } from "./generated/phone";
import { BuildingIcon } from "./generated/building";
import { CircleDotIcon } from "./generated/circle-dot";
import { CircleIcon } from "./generated/circle";
import { StarIcon } from "./generated/star";
import { SparklesIcon } from "./generated/sparkles";
import { BoxIcon } from "./generated/box";
import { PackageIcon } from "./generated/package";
import { BanknoteIcon } from "./generated/banknote";
import { PercentIcon } from "./generated/percent";
import { FileUpIcon } from "./generated/file-up";
import { GaugeIcon } from "./generated/gauge";
import { DatabaseIcon } from "./generated/database";
import { NetworkIcon } from "./generated/network";
import { WebhookIcon } from "./generated/webhook";
import { KeyIcon } from "./generated/key";
import { BotIcon } from "./generated/bot";
import { FlagIcon } from "./generated/flag";
import { FilePenIcon } from "./generated/file-pen";
import { BriefcaseIcon } from "./generated/briefcase";
import { HandCoinsIcon } from "./generated/hand-coins";
import { HandshakeIcon } from "./generated/handshake";

export const superAdminIconRegistry: Record<SuperAdminIconName, ComponentType<LucideProps>> = {
  "layout-dashboard": LayoutDashboardIcon,
  "building-2": Building2Icon,
  "rocket": RocketIcon,
  "refresh-cw": RefreshCwIcon,
  "target": TargetIcon,
  "layers": LayersIcon,
  "puzzle": PuzzleIcon,
  "receipt": ReceiptIcon,
  "wallet": WalletIcon,
  "users": UsersIcon,
  "palette": PaletteIcon,
  "settings": SettingsIcon,
  "plug": PlugIcon,
  "code": CodeIcon,
  "activity": ActivityIcon,
  "triangle-alert": TriangleAlertIcon,
  "shield": ShieldIcon,
  "key-round": KeyRoundIcon,
  "scroll-text": ScrollTextIcon,
  "database-backup": DatabaseBackupIcon,
  "bell": BellIcon,
  "life-buoy": LifeBuoyIcon,
  "chart-line": ChartLineIcon,
  "scale": ScaleIcon,
  "presentation": PresentationIcon,
  "sliders-horizontal": SlidersHorizontalIcon,
  "search": SearchIcon,
  "plus": PlusIcon,
  "chevron-down": ChevronDownIcon,
  "chevron-right": ChevronRightIcon,
  "chevron-left": ChevronLeftIcon,
  "download": DownloadIcon,
  "upload": UploadIcon,
  "filter": FilterIcon,
  "ellipsis": EllipsisIcon,
  "check": CheckIcon,
  "x": XIcon,
  "calendar": CalendarIcon,
  "circle-help": CircleHelpIcon,
  "arrow-up-right": ArrowUpRightIcon,
  "trending-up": TrendingUpIcon,
  "trending-down": TrendingDownIcon,
  "graduation-cap": GraduationCapIcon,
  "user": UserIcon,
  "server": ServerIcon,
  "globe": GlobeIcon,
  "mail": MailIcon,
  "lock": LockIcon,
  "eye": EyeIcon,
  "clock": ClockIcon,
  "circle-check": CircleCheckIcon,
  "circle-x": CircleXIcon,
  "info": InfoIcon,
  "credit-card": CreditCardIcon,
  "file-text": FileTextIcon,
  "history": HistoryIcon,
  "zap": ZapIcon,
  "cpu": CpuIcon,
  "hard-drive": HardDriveIcon,
  "mail-check": MailCheckIcon,
  "play": PlayIcon,
  "pause": PauseIcon,
  "rotate-ccw": RotateCcwIcon,
  "trash-2": Trash2Icon,
  "pencil": PencilIcon,
  "copy": CopyIcon,
  "external-link": ExternalLinkIcon,
  "log-out": LogOutIcon,
  "moon": MoonIcon,
  "user-plus": UserPlusIcon,
  "shield-check": ShieldCheckIcon,
  "fingerprint": FingerprintIcon,
  "monitor": MonitorIcon,
  "smartphone": SmartphoneIcon,
  "cloud": CloudIcon,
  "megaphone": MegaphoneIcon,
  "message-square": MessageSquareIcon,
  "ticket": TicketIcon,
  "send": SendIcon,
  "git-branch": GitBranchIcon,
  "link": LinkIcon,
  "columns-3": Columns3Icon,
  "list": ListIcon,
  "kanban": KanbanIcon,
  "arrow-left": ArrowLeftIcon,
  "map-pin": MapPinIcon,
  "phone": PhoneIcon,
  "building": BuildingIcon,
  "circle-dot": CircleDotIcon,
  "circle": CircleIcon,
  "star": StarIcon,
  "sparkles": SparklesIcon,
  "box": BoxIcon,
  "package": PackageIcon,
  "banknote": BanknoteIcon,
  "percent": PercentIcon,
  "file-up": FileUpIcon,
  "gauge": GaugeIcon,
  "database": DatabaseIcon,
  "network": NetworkIcon,
  "webhook": WebhookIcon,
  "key": KeyIcon,
  "bot": BotIcon,
  "flag": FlagIcon,
  "file-pen": FilePenIcon,
  "briefcase": BriefcaseIcon,
  "hand-coins": HandCoinsIcon,
  "handshake": HandshakeIcon,
};

