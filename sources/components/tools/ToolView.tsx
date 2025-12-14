import * as React from 'react';
import { Text, View, TouchableOpacity, ActivityIndicator, Platform } from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { Ionicons, Octicons } from '@expo/vector-icons';
import { getToolViewComponent } from './views/_all';
import { Message, ToolCall } from '@/sync/typesMessage';
import { CodeView } from '../CodeView';
import { ToolSectionView } from './ToolSectionView';
import { useElapsedTime } from '@/hooks/useElapsedTime';
import { ToolError } from './ToolError';
import { knownTools } from '@/components/tools/knownTools';
import { Metadata } from '@/sync/storageTypes';
import { useRouter } from 'expo-router';
import { PermissionFooter } from './PermissionFooter';
import { parseToolUseError } from '@/utils/toolErrorParser';
import { formatMCPTitle } from './views/MCPToolView';
import { formatPermissionParams } from '@/utils/formatPermissionParams';
import { t } from '@/text';
import { layout } from '../layout';

interface ToolViewProps {
    metadata: Metadata | null;
    tool: ToolCall;
    messages?: Message[];
    onPress?: () => void;
    sessionId?: string;
    messageId?: string;
}

export const ToolView = React.memo<ToolViewProps>((props) => {
    const { tool, onPress, sessionId, messageId } = props;
    const router = useRouter();
    const { theme } = useUnistyles();
    const [isExpanded, setIsExpanded] = React.useState(false);

    // Create default onPress handler for navigation
    const handlePress = React.useCallback(() => {
        if (onPress) {
            onPress();
        } else if (sessionId && messageId) {
            router.push(`/session/${sessionId}/message/${messageId}`);
        }
    }, [onPress, sessionId, messageId, router]);

    // Enable pressable if either onPress is provided or we have navigation params
    const isPressable = !!(onPress || (sessionId && messageId));

    let knownTool = knownTools[tool.name as keyof typeof knownTools] as any;

    let description: string | null = null;
    let status: string | null = null;
    let minimal = false;
    let icon = <Ionicons name="construct-outline" size={18} color={theme.colors.textSecondary} />;
    let noStatus = false;
    let hideDefaultError = false;

    // Extract status first to potentially use as title
    if (knownTool && typeof knownTool.extractStatus === 'function') {
        const state = knownTool.extractStatus({ tool, metadata: props.metadata });
        if (typeof state === 'string' && state) {
            status = state;
        }
    }

    // Handle optional title and function type
    let toolTitle = tool.name;
    
    // Special handling for MCP tools
    if (tool.name.startsWith('mcp__')) {
        toolTitle = formatMCPTitle(tool.name);
        icon = <Ionicons name="extension-puzzle-outline" size={18} color={theme.colors.textSecondary} />;
        minimal = true;
    } else if (knownTool?.title) {
        if (typeof knownTool.title === 'function') {
            toolTitle = knownTool.title({ tool, metadata: props.metadata });
        } else {
            toolTitle = knownTool.title;
        }
    }

    if (knownTool && typeof knownTool.extractSubtitle === 'function') {
        const subtitle = knownTool.extractSubtitle({ tool, metadata: props.metadata });
        if (typeof subtitle === 'string' && subtitle) {
            description = subtitle;
        }
    }
    if (knownTool && knownTool.minimal !== undefined) {
        if (typeof knownTool.minimal === 'function') {
            minimal = knownTool.minimal({ tool, metadata: props.metadata, messages: props.messages });
        } else {
            minimal = knownTool.minimal;
        }
    }
    
    // Special handling for CodexBash to determine icon based on parsed_cmd
    if (tool.name === 'CodexBash' && tool.input?.parsed_cmd && Array.isArray(tool.input.parsed_cmd) && tool.input.parsed_cmd.length > 0) {
        const parsedCmd = tool.input.parsed_cmd[0];
        if (parsedCmd.type === 'read') {
            icon = <Octicons name="eye" size={18} color={theme.colors.text} />;
        } else if (parsedCmd.type === 'write') {
            icon = <Octicons name="file-diff" size={18} color={theme.colors.text} />;
        } else {
            icon = <Octicons name="terminal" size={18} color={theme.colors.text} />;
        }
    } else if (knownTool && typeof knownTool.icon === 'function') {
        icon = knownTool.icon(18, theme.colors.text);
    }
    
    if (knownTool && typeof knownTool.noStatus === 'boolean') {
        noStatus = knownTool.noStatus;
    }
    if (knownTool && typeof knownTool.hideDefaultError === 'boolean') {
        hideDefaultError = knownTool.hideDefaultError;
    }

    let statusIcon = null;

    let isToolUseError = false;
    if (tool.state === 'error' && tool.result && parseToolUseError(tool.result).isToolUseError) {
        isToolUseError = true;
        console.log('isToolUseError', tool.result);
    }

    // Check permission status first for denied/canceled states
    if (tool.permission && (tool.permission.status === 'denied' || tool.permission.status === 'canceled')) {
        statusIcon = <Ionicons name="remove-circle-outline" size={20} color={theme.colors.textSecondary} />;
    } else if (isToolUseError) {
        statusIcon = <Ionicons name="remove-circle-outline" size={20} color={theme.colors.textSecondary} />;
        hideDefaultError = true;
        minimal = true;
    } else {
        switch (tool.state) {
            case 'running':
                if (!noStatus) {
                    statusIcon = <ActivityIndicator size="small" color={theme.colors.text} style={{ transform: [{ scaleX: 0.8 }, { scaleY: 0.8 }] }} />;
                }
                break;
            case 'completed':
                // if (!noStatus) {
                //     statusIcon = <Ionicons name="checkmark-circle" size={20} color="#34C759" />;
                // }
                break;
            case 'error':
                statusIcon = <Ionicons name="alert-circle-outline" size={20} color={theme.colors.warning} />;
                break;
        }
    }

    // Get display text - prefer description, then status, then tool title
    const displayText = description || status || toolTitle;
    
    // Format tool parameters for display
    const formattedParams = tool.input ? formatPermissionParams(tool.input, 3, 30) : null;
    
    // Get action summary
    const getActionSummary = () => {
        if (tool.input?.command) {
            const cmd = String(tool.input.command);
            if (cmd.length > 40) return cmd.substring(0, 40) + '...';
            return cmd;
        }
        if (tool.input?.path) {
            return String(tool.input.path);
        }
        if (tool.input?.pattern) {
            return `Search: ${String(tool.input.pattern)}`;
        }
        if (formattedParams) {
            const firstLine = formattedParams.split('\n')[0];
            if (firstLine) {
                const colonIndex = firstLine.indexOf(':');
                if (colonIndex > 0) {
                    return firstLine.substring(colonIndex + 1).trim();
                }
            }
        }
        return null;
    };
    
    const actionSummary = getActionSummary();
    
    // Get status badge info
    const getStatusInfo = () => {
        if (tool.permission?.status === 'denied' || tool.permission?.status === 'canceled') {
            return { text: 'Denied', color: theme.colors.permissionButton?.deny?.background || '#FF3B30' };
        }
        if (isToolUseError) {
            return { text: 'Error', color: theme.colors.warning || '#FF9500' };
        }
        switch (tool.state) {
            case 'running':
                return { text: 'Running', color: theme.colors.textSecondary };
            case 'completed':
                return { text: 'Completed', color: theme.colors.success };
            case 'error':
                return { text: 'Error', color: theme.colors.warning || '#FF9500' };
            default:
                return null;
        }
    };
    
    const statusInfo = getStatusInfo();
    
    return (
        <View style={styles.container}>
            {/* Timeline line */}
            <View style={styles.timelineLine} />
            {/* Icon */}
            <View style={styles.iconWrapper}>
                {icon}
            </View>
            {/* Enhanced content card */}
            <TouchableOpacity 
                onPress={() => {
                    if (isPressable && !isExpanded) {
                        handlePress();
                    } else {
                        setIsExpanded(!isExpanded);
                    }
                }}
                activeOpacity={0.7}
                style={styles.cardContainer}
            >
                <View style={styles.cardContent}>
                    {/* Header row */}
                    <View style={styles.headerRow}>
                        <View style={styles.headerLeft}>
                            <Text style={styles.toolName} numberOfLines={1}>
                                {toolTitle}
                            </Text>
                            {statusInfo && (
                                <View style={[styles.statusBadge, { backgroundColor: statusInfo.color + '20' }]}>
                                    <Text style={[styles.statusBadgeText, { color: statusInfo.color }]}>
                                        {statusInfo.text}
                                    </Text>
                                </View>
                            )}
                        </View>
                        <View style={styles.headerRight}>
                            {tool.state === 'running' && (
                                <View style={styles.elapsedContainer}>
                                    <ElapsedView from={tool.createdAt} />
                                </View>
                            )}
                            {statusIcon && (
                                <View style={styles.statusIconWrapper}>
                                    {statusIcon}
                                </View>
                            )}
                            {formattedParams && (
                                <TouchableOpacity 
                                    onPress={(e) => {
                                        e.stopPropagation();
                                        setIsExpanded(!isExpanded);
                                    }}
                                    style={styles.expandButton}
                                >
                                    <Ionicons 
                                        name={isExpanded ? "chevron-up" : "chevron-down"} 
                                        size={16} 
                                        color={theme.colors.textSecondary} 
                                    />
                                </TouchableOpacity>
                            )}
                        </View>
                    </View>
                    
                    {/* Action summary */}
                    {actionSummary && (
                        <Text style={styles.actionText} numberOfLines={isExpanded ? undefined : 1}>
                            {actionSummary}
                        </Text>
                    )}
                    
                    {/* Expanded parameters */}
                    {isExpanded && formattedParams && (
                        <View style={styles.expandedParams}>
                            {formattedParams.split('\n').map((line, idx) => {
                                if (!line.trim()) return null;
                                const colonIndex = line.indexOf(':');
                                if (colonIndex === -1) {
                                    return (
                                        <Text key={idx} style={styles.paramText}>{line}</Text>
                                    );
                                }
                                const key = line.substring(0, colonIndex).trim();
                                const value = line.substring(colonIndex + 1).trim();
                                return (
                                    <View key={idx} style={styles.paramRow}>
                                        <Text style={styles.paramKey}>{key}:</Text>
                                        <Text style={styles.paramValue} numberOfLines={2}>{value}</Text>
                                    </View>
                                );
                            })}
                        </View>
                    )}
                </View>
            </TouchableOpacity>

            {/* Expanded content - only show when clicked/pressed */}
            {/* Content is hidden by default in timeline view, accessible via full view */}

            {/* Permission footer - always renders when permission exists to maintain consistent height */}
            {tool.permission && sessionId && (
                <PermissionFooter permission={tool.permission} sessionId={sessionId} toolName={tool.name} toolInput={tool.input} metadata={props.metadata} />
            )}
        </View>
    );
});

function ElapsedView(props: { from: number }) {
    const { theme } = useUnistyles();
    const { from } = props;
    const elapsed = useElapsedTime(from);
    return <Text style={styles.elapsedInline}>{elapsed.toFixed(1)}s</Text>;
}

const styles = StyleSheet.create((theme) => ({
    container: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        paddingVertical: 8,
        paddingLeft: 20,
        paddingRight: 20,
        position: 'relative',
        minHeight: 48,
    },
    timelineLine: {
        position: 'absolute',
        left: 27, // Center of icon (20px padding + 14px icon center)
        top: 0,
        bottom: 0,
        width: 1,
        backgroundColor: theme.colors.divider,
    },
    iconWrapper: {
        width: 32,
        height: 32,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
        marginTop: 2,
        zIndex: 1,
        backgroundColor: theme.colors.surface,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: theme.colors.divider,
    },
    cardContainer: {
        flex: 1,
        backgroundColor: theme.colors.surface,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: theme.colors.divider,
        overflow: 'hidden',
        maxWidth: layout.maxWidth,
        ...Platform.select({
            ios: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.05,
                shadowRadius: 3,
            },
            android: {
                elevation: 1,
            },
            default: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.05,
                shadowRadius: 3,
            },
        }),
    },
    cardContent: {
        padding: 12,
        maxWidth: '100%',
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 4,
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        marginRight: 8,
    },
    headerRight: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    toolName: {
        fontSize: 15,
        fontWeight: '600',
        color: theme.colors.text,
        marginRight: 8,
        flexShrink: 1,
    },
    statusBadge: {
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
    },
    statusBadgeText: {
        fontSize: 10,
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    actionText: {
        fontSize: 13,
        color: theme.colors.textSecondary,
        marginTop: 2,
        fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' }),
        flexShrink: 1,
    },
    elapsedContainer: {
        marginRight: 6,
    },
    elapsedInline: {
        fontSize: 11,
        color: theme.colors.textSecondary,
        fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' }),
    },
    statusIconWrapper: {
        marginLeft: 4,
        width: 18,
        height: 18,
        alignItems: 'center',
        justifyContent: 'center',
    },
    expandButton: {
        padding: 4,
        marginLeft: 4,
    },
    expandedParams: {
        marginTop: 8,
        paddingTop: 8,
        borderTopWidth: 1,
        borderTopColor: theme.colors.divider,
    },
    paramRow: {
        flexDirection: 'row',
        marginBottom: 4,
    },
    paramKey: {
        fontSize: 11,
        fontWeight: '500',
        color: theme.colors.textSecondary,
        minWidth: 60,
        marginRight: 8,
    },
    paramValue: {
        fontSize: 11,
        color: theme.colors.text,
        flex: 1,
        fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' }),
    },
    paramText: {
        fontSize: 11,
        color: theme.colors.textSecondary,
        fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' }),
    },
}));
