import * as React from 'react';
import { View, Text, Pressable, ActivityIndicator, StyleProp, ViewStyle, TextStyle, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Typography } from '@/constants/Typography';
import * as Clipboard from 'expo-clipboard';
import { Modal } from '@/modal';
import { t } from '@/text';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const listItemVariants = cva(
  "flex-row items-center px-4 min-h-[44px]",
  {
    variants: {
      variant: {
        default: "",
        selected: "bg-primary/10",
        destructive: "",
        highlighted: "bg-accent",
      },
      size: {
        default: "py-3",
        compact: "py-2 min-h-[40px]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

const titleVariants = cva(
  "text-base font-medium leading-tight",
  {
    variants: {
      variant: {
        default: "text-foreground",
        selected: "text-primary",
        destructive: "text-destructive",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

const subtitleVariants = cva(
  "text-sm text-muted-foreground leading-tight mt-1",
  {
    variants: {
      variant: {
        default: "",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface ListItemProps
  extends React.ComponentPropsWithoutRef<typeof Pressable>,
    VariantProps<typeof listItemVariants> {
  title: string;
  subtitle?: string;
  subtitleLines?: number;
  detail?: string;
  icon?: React.ReactNode;
  leftElement?: React.ReactNode;
  rightElement?: React.ReactNode;
  loading?: boolean;
  showChevron?: boolean;
  showDivider?: boolean;
  dividerInset?: number;
  copy?: boolean | string;
  highlighted?: boolean;
  accent?: boolean;
  titleStyle?: StyleProp<TextStyle>;
  subtitleStyle?: StyleProp<TextStyle>;
  detailStyle?: StyleProp<TextStyle>;
}

const stylesheet = StyleSheet.create((theme, runtime) => ({
  divider: {
    height: Platform.select({ ios: 0.33, default: 0 }),
    backgroundColor: theme.colors.border,
  },
  accentIndicator: {
    width: 3,
    height: 20,
    borderRadius: 2,
    backgroundColor: theme.colors.primary,
    marginLeft: 8,
  },
  iconContainer: {
    marginRight: 12,
    width: Platform.select({ ios: 29, default: 32 }),
    height: Platform.select({ ios: 29, default: 32 }),
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
  },
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 8,
  },
  detail: {
    ...Typography.default('regular'),
    color: theme.colors.muted?.foreground || theme.colors.textSecondary,
    fontSize: 17,
    letterSpacing: -0.41,
  },
}));

const ListItem = React.forwardRef<View, ListItemProps>(
  ({
    className,
    variant,
    size,
    title,
    subtitle,
    subtitleLines,
    detail,
    icon,
    leftElement,
    rightElement,
    loading,
    showChevron = true,
    showDivider = true,
    dividerInset,
    copy,
    highlighted,
    accent,
    titleStyle,
    subtitleStyle,
    detailStyle,
    onPress,
    onLongPress,
    disabled,
    ...props
  }, ref) => {
    const { theme } = useUnistyles();
    const styles = stylesheet;

    // Timer ref for long press copy functionality
    const longPressTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

    // Handle copy functionality
    const handleCopy = React.useCallback(async () => {
      if (!copy || Platform.OS === 'web') return;

      let textToCopy: string;

      if (typeof copy === 'string') {
        textToCopy = copy;
      } else {
        textToCopy = detail || subtitle || title;
      }

      try {
        await Clipboard.setStringAsync(textToCopy);
        Modal.alert(t('common.copied'), t('items.copiedToClipboard', { label: title }));
      } catch (error) {
        console.error('Failed to copy:', error);
      }
    }, [copy, title, subtitle, detail]);

    // Handle long press for copy functionality
    const handlePressIn = React.useCallback(() => {
      if (copy && Platform.OS !== 'web' && !onPress) {
        longPressTimer.current = setTimeout(() => {
          handleCopy();
        }, 500);
      }
    }, [copy, onPress, handleCopy]);

    const handlePressOut = React.useCallback(() => {
      if (longPressTimer.current) {
        clearTimeout(longPressTimer.current);
        longPressTimer.current = null;
      }
    }, []);

    // Clean up timer on unmount
    React.useEffect(() => {
      return () => {
        if (longPressTimer.current) {
          clearTimeout(longPressTimer.current);
        }
      };
    }, []);

    const isInteractive = onPress || onLongPress || (copy && Platform.OS !== 'web');
    const showAccessory = isInteractive && showChevron && !rightElement;
    const chevronSize = (Platform.OS === 'ios' && Platform.OS !== 'web') ? 17 : 24;

    const itemVariant = highlighted ? 'highlighted' : variant;
    const titleVariant = variant === 'destructive' ? 'destructive' : variant === 'selected' ? 'selected' : 'default';

    const content = (
      <>
        <View className={cn(listItemVariants({ variant: itemVariant, size }), className)}>
          {/* Left Section */}
          {(icon || leftElement) && (
            <View style={styles.iconContainer}>
              {leftElement || icon}
            </View>
          )}

          {/* Center Section */}
          <View style={styles.centerContent}>
            <Text
              className={cn(titleVariants({ variant: titleVariant }))}
              style={titleStyle}
              numberOfLines={subtitle ? 1 : 2}
            >
              {title}
            </Text>
            {subtitle && (
              <Text
                className={cn(subtitleVariants())}
                style={subtitleStyle}
                numberOfLines={subtitleLines !== undefined ? (subtitleLines <= 0 ? undefined : subtitleLines) : 1}
              >
                {subtitle}
              </Text>
            )}
          </View>

          {/* Right Section */}
          <View style={styles.rightSection}>
            {detail && !rightElement && (
              <Text
                style={[styles.detail, { marginRight: showAccessory ? 6 : 0 }, detailStyle]}
                numberOfLines={1}
              >
                {detail}
              </Text>
            )}
            {loading && (
              <ActivityIndicator
                size="small"
                color={theme.colors.muted?.foreground || theme.colors.textSecondary}
                style={{ marginRight: showAccessory ? 6 : 0 }}
              />
            )}
            {rightElement}
            {accent && <View style={styles.accentIndicator} />}
            {showAccessory && (
              <Ionicons
                name="chevron-forward"
                size={chevronSize}
                color={variant === 'selected' ? theme.colors.primary : theme.colors.muted?.foreground || theme.colors.border}
                style={{ marginLeft: 4 }}
              />
            )}
          </View>
        </View>

        {/* Divider */}
        {showDivider && (
          <View
            style={[
              styles.divider,
              {
                marginLeft: dividerInset !== undefined ? dividerInset : ((icon || leftElement ? 16 + 32 + 15 : 16))
              }
            ]}
          />
        )}
      </>
    );

    if (isInteractive) {
      return (
        <Pressable
          ref={ref}
          onPress={onPress}
          onLongPress={onLongPress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          disabled={disabled || loading}
          style={({ pressed }) => ({
            opacity: disabled ? 0.5 : pressed && Platform.OS === 'ios' ? 0.8 : 1,
          })}
          android_ripple={Platform.OS === 'android' ? {
            color: theme.colors.muted?.foreground || theme.colors.surfacePressedOverlay || 'rgba(0,0,0,0.1)',
            borderless: false,
            foreground: true
          } : undefined}
          {...props}
        >
          {content}
        </Pressable>
      );
    }

    return (
      <View ref={ref} style={{ opacity: disabled ? 0.5 : 1 }} {...props}>
        {content}
      </View>
    );
  }
);

ListItem.displayName = "ListItem";

export { ListItem, listItemVariants };








