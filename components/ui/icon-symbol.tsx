import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { SymbolWeight, SymbolViewProps } from "expo-symbols";
import { ComponentProps } from "react";
import { OpaqueColorValue, type StyleProp, type TextStyle } from "react-native";

type IconMapping = Record<SymbolViewProps["name"], ComponentProps<typeof MaterialIcons>["name"]>;
type IconSymbolName = keyof typeof MAPPING;

const MAPPING = {
  // Navigation
  "house.fill": "home",
  "paperplane.fill": "send",
  "chevron.left.forwardslash.chevron.right": "code",
  "chevron.right": "chevron-right",
  // Tabs
  "map.fill": "account-tree",
  "person.2.fill": "people",
  "bolt.fill": "bolt",
  "gearshape.fill": "settings",
  // Actions
  "plus": "add",
  "plus.circle.fill": "add-circle",
  "pencil": "edit",
  "trash": "delete",
  "xmark": "close",
  "checkmark": "check",
  "arrow.clockwise": "refresh",
  "square.and.arrow.up": "share",
  "link": "link",
  // Apps
  "message.fill": "chat",
  "envelope.fill": "email",
  "cloud.fill": "cloud",
  "car.fill": "local-taxi",
  "photo.fill": "photo-camera",
  "play.fill": "play-circle-filled",
  "globe": "language",
  "magnifyingglass": "search",
  "app.fill": "apps",
  "star.fill": "star",
  "heart.fill": "favorite",
  "bookmark.fill": "bookmark",
  "bell.fill": "notifications",
  "info.circle": "info",
  "questionmark.circle": "help",
  "exclamationmark.triangle": "warning",
  "checkmark.circle.fill": "check-circle",
  "xmark.circle.fill": "cancel",
  "arrow.right": "arrow-forward",
  "arrow.left": "arrow-back",
  "arrow.up": "arrow-upward",
  "arrow.down": "arrow-downward",
  "ellipsis": "more-horiz",
  "ellipsis.circle": "more-vert",
  "slider.horizontal.3": "tune",
  "tag.fill": "label",
  "folder.fill": "folder",
  "doc.fill": "description",
  "photo.on.rectangle": "collections",
  "person.fill": "person",
  "person.crop.circle": "account-circle",
  "lock.fill": "lock",
  "wifi": "wifi",
  "battery.100": "battery-full",
} as IconMapping;

export function IconSymbol({
  name,
  size = 24,
  color,
  style,
}: {
  name: IconSymbolName;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight;
}) {
  return <MaterialIcons color={color} size={size} name={MAPPING[name]} style={style} />;
}
