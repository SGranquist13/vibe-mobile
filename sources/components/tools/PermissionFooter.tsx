import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet, Platform, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { sessionAllow, sessionDeny } from '@/sync/ops';
import { useUnistyles } from 'react-native-unistyles';
import { storage } from '@/sync/storage';
import { t } from '@/text';
import { formatPermissionParams } from '@/utils/formatPermissionParams';
import { knownTools } from '@/components/tools/knownTools';

interface PermissionFooterProps {
    permission: {
        id: string;
        status: "pending" | "approved" | "denied" | "canceled";
        reason?: string;
        mode?: string;
        allowedTools?: string[];
        decision?: 'approved' | 'approved_for_session' | 'denied' | 'abort';
    };
    sessionId: string;
    toolName: string;
    toolInput?: any;
    metadata?: any;
}

export const PermissionFooter: React.FC<PermissionFooterProps> = ({ permission, sessionId, toolName, toolInput, metadata }) => {
    const { theme } = useUnistyles();
    const [loadingButton, setLoadingButton] = useState<'allow' | 'deny' | 'abort' | null>(null);
    const [loadingAllEdits, setLoadingAllEdits] = useState(false);
    const [loadingForSession, setLoadingForSession] = useState(false);
    const [isExpanded, setIsExpanded] = useState(false);
    
    // Check if this is a Codex session - check both metadata.flavor and tool name prefix
    const isCodex = metadata?.flavor === 'codex' || toolName.startsWith('Codex');
    
    // Get tool information
    const knownTool = knownTools[toolName as keyof typeof knownTools] as any;
    const toolIcon = knownTool?.icon ? knownTool.icon(20, theme.colors.text) : <Ionicons name="construct-outline" size={20} color={theme.colors.text} />;
    
    // Format tool parameters for display
    const formattedParams = toolInput ? formatPermissionParams(toolInput, 5, 40) : null;
    
    // Get tool description/reason
    const toolDescription = permission.reason || (toolInput?.description ? String(toolInput.description) : null);

    const handleApprove = async () => {
        if (permission.status !== 'pending' || loadingButton !== null || loadingAllEdits || loadingForSession) return;

        setLoadingButton('allow');
        try {
            await sessionAllow(sessionId, permission.id);
        } catch (error) {
            console.error('Failed to approve permission:', error);
        } finally {
            setLoadingButton(null);
        }
    };

    const handleApproveAllEdits = async () => {
        if (permission.status !== 'pending' || loadingButton !== null || loadingAllEdits || loadingForSession) return;

        setLoadingAllEdits(true);
        try {
            await sessionAllow(sessionId, permission.id, 'acceptEdits');
            // Update the session permission mode to 'acceptEdits' for future permissions
            storage.getState().updateSessionPermissionMode(sessionId, 'acceptEdits');
        } catch (error) {
            console.error('Failed to approve all edits:', error);
        } finally {
            setLoadingAllEdits(false);
        }
    };

    const handleApproveForSession = async () => {
        if (permission.status !== 'pending' || loadingButton !== null || loadingAllEdits || loadingForSession || !toolName) return;

        setLoadingForSession(true);
        try {
            // Special handling for Bash tool - include exact command
            let toolIdentifier = toolName;
            if (toolName === 'Bash' && toolInput?.command) {
                const command = toolInput.command;
                toolIdentifier = `Bash(${command})`;
            }
            
            await sessionAllow(sessionId, permission.id, undefined, [toolIdentifier]);
        } catch (error) {
            console.error('Failed to approve for session:', error);
        } finally {
            setLoadingForSession(false);
        }
    };

    const handleDeny = async () => {
        if (permission.status !== 'pending' || loadingButton !== null || loadingAllEdits || loadingForSession) return;

        setLoadingButton('deny');
        try {
            await sessionDeny(sessionId, permission.id);
        } catch (error) {
            console.error('Failed to deny permission:', error);
        } finally {
            setLoadingButton(null);
        }
    };
    
    // Codex-specific handlers
    const handleCodexApprove = async () => {
        if (permission.status !== 'pending' || loadingButton !== null || loadingForSession) return;
        
        setLoadingButton('allow');
        try {
            await sessionAllow(sessionId, permission.id, undefined, undefined, 'approved');
        } catch (error) {
            console.error('Failed to approve permission:', error);
        } finally {
            setLoadingButton(null);
        }
    };
    
    const handleCodexApproveForSession = async () => {
        if (permission.status !== 'pending' || loadingButton !== null || loadingForSession) return;
        
        setLoadingForSession(true);
        try {
            await sessionAllow(sessionId, permission.id, undefined, undefined, 'approved_for_session');
        } catch (error) {
            console.error('Failed to approve for session:', error);
        } finally {
            setLoadingForSession(false);
        }
    };
    
    const handleCodexAbort = async () => {
        if (permission.status !== 'pending' || loadingButton !== null || loadingForSession) return;
        
        setLoadingButton('abort');
        try {
            await sessionDeny(sessionId, permission.id, undefined, undefined, 'abort');
        } catch (error) {
            console.error('Failed to abort permission:', error);
        } finally {
            setLoadingButton(null);
        }
    };

    const isApproved = permission.status === 'approved';
    const isDenied = permission.status === 'denied';
    const isPending = permission.status === 'pending';

    // Helper function to check if tool matches allowed pattern
    const isToolAllowed = (toolName: string, toolInput: any, allowedTools: string[] | undefined): boolean => {
        if (!allowedTools) return false;
        
        // Direct match for non-Bash tools
        if (allowedTools.includes(toolName)) return true;
        
        // For Bash, check exact command match
        if (toolName === 'Bash' && toolInput?.command) {
            const command = toolInput.command;
            return allowedTools.includes(`Bash(${command})`);
        }
        
        return false;
    };

    // Detect which button was used based on mode (for Claude) or decision (for Codex)
    const isApprovedViaAllow = isApproved && permission.mode !== 'acceptEdits' && !isToolAllowed(toolName, toolInput, permission.allowedTools);
    const isApprovedViaAllEdits = isApproved && permission.mode === 'acceptEdits';
    const isApprovedForSession = isApproved && isToolAllowed(toolName, toolInput, permission.allowedTools);
    
    // Codex-specific status detection with fallback
    const isCodexApproved = isCodex && isApproved && (permission.decision === 'approved' || !permission.decision);
    const isCodexApprovedForSession = isCodex && isApproved && permission.decision === 'approved_for_session';
    const isCodexAborted = isCodex && isDenied && permission.decision === 'abort';

    const styles = StyleSheet.create({
        container: {
            marginHorizontal: 20,
            marginVertical: 8,
            borderRadius: 12,
            backgroundColor: theme.colors.surface,
            borderWidth: 1,
            borderColor: theme.colors.divider,
            overflow: 'hidden',
            ...Platform.select({
                ios: {
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.08,
                    shadowRadius: 8,
                },
                android: {
                    elevation: 2,
                },
                default: {
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.08,
                    shadowRadius: 8,
                },
            }),
        },
        infoSection: {
            paddingHorizontal: 16,
            paddingVertical: 12,
            borderBottomWidth: 1,
            borderBottomColor: theme.colors.divider,
        },
        infoHeader: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
        },
        infoHeaderLeft: {
            flexDirection: 'row',
            alignItems: 'center',
            flex: 1,
        },
        toolNameRow: {
            flexDirection: 'row',
            alignItems: 'center',
            flex: 1,
            marginRight: 10,
        },
        toolName: {
            fontSize: 15,
            fontWeight: '600',
            color: theme.colors.text,
            flex: 1,
        },
        toolDescription: {
            fontSize: 13,
            color: theme.colors.textSecondary,
            marginTop: 6,
            lineHeight: 18,
        },
        expandButton: {
            padding: 4,
        },
        expandedContent: {
            paddingTop: 12,
        },
        paramRow: {
            flexDirection: 'row',
            marginBottom: 6,
        },
        paramLabel: {
            fontSize: 12,
            fontWeight: '500',
            color: theme.colors.textSecondary,
            minWidth: 80,
        },
        paramValue: {
            fontSize: 12,
            color: theme.colors.text,
            flex: 1,
            fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' }),
        },
        buttonContainer: {
            paddingHorizontal: 12,
            paddingVertical: 8,
            paddingBottom: 12,
        },
        button: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: 16,
            paddingVertical: 12,
            borderRadius: 8,
            minHeight: 44,
            gap: 8,
            borderWidth: 1.5,
        },
        buttonAllow: {
            backgroundColor: theme.colors.permissionButton.allow.background + '15',
            borderColor: theme.colors.permissionButton.allow.background,
        },
        buttonDeny: {
            backgroundColor: theme.colors.permissionButton.deny.background + '15',
            borderColor: theme.colors.permissionButton.deny.background,
        },
        buttonAllowAll: {
            backgroundColor: theme.colors.permissionButton.allowAll.background + '15',
            borderColor: theme.colors.permissionButton.allowAll.background,
        },
        buttonForSession: {
            backgroundColor: theme.colors.permissionButton.allowAll.background + '15',
            borderColor: theme.colors.permissionButton.allowAll.background,
        },
        buttonSelected: {
            backgroundColor: theme.colors.permissionButton.allow.background + '25',
            borderWidth: 2,
        },
        buttonInactive: {
            opacity: 0.4,
        },
        buttonContent: {
            flexDirection: 'row',
            alignItems: 'center',
        },
        buttonText: {
            fontSize: 15,
            fontWeight: '500',
            color: theme.colors.textSecondary,
        },
        buttonTextAllow: {
            color: theme.colors.permissionButton.allow.background,
        },
        buttonTextDeny: {
            color: theme.colors.permissionButton.deny.background,
        },
        buttonTextAllowAll: {
            color: theme.colors.permissionButton.allowAll.background,
        },
        buttonTextSelected: {
            color: theme.colors.text,
            fontWeight: '600',
        },
        buttonTextForSession: {
            color: theme.colors.permissionButton.allowAll.background,
        },
        loadingIndicatorAllow: {
            color: theme.colors.permissionButton.allow.background,
        },
        loadingIndicatorDeny: {
            color: theme.colors.permissionButton.deny.background,
        },
        loadingIndicatorAllowAll: {
            color: theme.colors.permissionButton.allowAll.background,
        },
        loadingIndicatorForSession: {
            color: theme.colors.permissionButton.allowAll.background,
        },
        statusBadge: {
            paddingHorizontal: 8,
            paddingVertical: 4,
            borderRadius: 6,
            backgroundColor: theme.colors.surfaceHigh,
        },
        statusBadgeText: {
            fontSize: 11,
            fontWeight: '600',
            color: theme.colors.textSecondary,
            textTransform: 'uppercase',
            letterSpacing: 0.5,
        },
    });

    // Helper component for info section
    const InfoSection = () => (
        <View style={styles.infoSection}>
            <TouchableOpacity 
                style={styles.infoHeader}
                onPress={() => setIsExpanded(!isExpanded)}
                activeOpacity={0.7}
            >
                <View style={styles.infoHeaderLeft}>
                            <View style={styles.toolNameRow}>
                        <View style={{ marginRight: 8 }}>
                            {toolIcon}
                        </View>
                        <Text style={styles.toolName} numberOfLines={1}>
                            {toolName}
                        </Text>
                    </View>
                    {isPending && (
                        <View style={styles.statusBadge}>
                            <Text style={styles.statusBadgeText}>Pending</Text>
                        </View>
                    )}
                    {isApproved && !isPending && (
                        <View style={[styles.statusBadge, { backgroundColor: theme.colors.permissionButton.allow.background + '20' }]}>
                            <Text style={[styles.statusBadgeText, { color: theme.colors.permissionButton.allow.background }]}>Approved</Text>
                        </View>
                    )}
                    {isDenied && !isPending && (
                        <View style={[styles.statusBadge, { backgroundColor: theme.colors.permissionButton.deny.background + '20' }]}>
                            <Text style={[styles.statusBadgeText, { color: theme.colors.permissionButton.deny.background }]}>Denied</Text>
                        </View>
                    )}
                </View>
                <TouchableOpacity style={styles.expandButton}>
                    <Ionicons 
                        name={isExpanded ? "chevron-up" : "chevron-down"} 
                        size={20} 
                        color={theme.colors.textSecondary} 
                    />
                </TouchableOpacity>
            </TouchableOpacity>
            
            {toolDescription && (
                <Text style={styles.toolDescription} numberOfLines={isExpanded ? undefined : 2}>
                    {toolDescription}
                </Text>
            )}
            
            {isExpanded && formattedParams && (
                <View style={styles.expandedContent}>
                    <Text style={[styles.paramLabel, { marginBottom: 8 }]}>Parameters:</Text>
                    {formattedParams.split('\n').map((line, idx) => {
                        if (!line.trim()) return null;
                        const colonIndex = line.indexOf(':');
                        if (colonIndex === -1) {
                            return (
                                <View key={idx} style={styles.paramRow}>
                                    <Text style={styles.paramValue}>{line}</Text>
                                </View>
                            );
                        }
                        const key = line.substring(0, colonIndex).trim();
                        const value = line.substring(colonIndex + 1).trim();
                        return (
                            <View key={idx} style={styles.paramRow}>
                                <Text style={styles.paramLabel}>{key}:</Text>
                                <Text style={styles.paramValue}>{value}</Text>
                            </View>
                        );
                    })}
                </View>
            )}
        </View>
    );

    // Render Codex buttons if this is a Codex session
    if (isCodex) {
        return (
            <View style={styles.container}>
                <InfoSection />
                <View style={styles.buttonContainer}>
                    {/* Codex: Yes button */}
                    <TouchableOpacity
                        style={[
                            styles.button,
                            isPending && styles.buttonAllow,
                            isCodexApproved && styles.buttonSelected,
                            (isCodexAborted || isCodexApprovedForSession) && styles.buttonInactive
                        ]}
                        onPress={handleCodexApprove}
                        disabled={!isPending || loadingButton !== null || loadingForSession}
                        activeOpacity={isPending ? 0.7 : 1}
                    >
                        {loadingButton === 'allow' && isPending ? (
                            <ActivityIndicator size="small" color={styles.loadingIndicatorAllow.color} />
                        ) : (
                            <View style={styles.buttonContent}>
                                {isCodexApproved && (
                                    <Ionicons name="checkmark-circle" size={20} color={theme.colors.permissionButton.allow.background} style={{ marginRight: 6 }} />
                                )}
                                <Text style={[
                                    styles.buttonText,
                                    isPending && styles.buttonTextAllow,
                                    isCodexApproved && styles.buttonTextSelected
                                ]}>
                                    {t('common.yes')}
                                </Text>
                            </View>
                        )}
                    </TouchableOpacity>

                    {/* Codex: Yes, and don't ask for a session button */}
                    <TouchableOpacity
                        style={[
                            styles.button,
                            isPending && styles.buttonForSession,
                            isCodexApprovedForSession && styles.buttonSelected,
                            (isCodexAborted || isCodexApproved) && styles.buttonInactive
                        ]}
                        onPress={handleCodexApproveForSession}
                        disabled={!isPending || loadingButton !== null || loadingForSession}
                        activeOpacity={isPending ? 0.7 : 1}
                    >
                        {loadingForSession && isPending ? (
                            <ActivityIndicator size="small" color={styles.loadingIndicatorForSession.color} />
                        ) : (
                            <View style={styles.buttonContent}>
                                {isCodexApprovedForSession && (
                                    <Ionicons name="checkmark-circle" size={20} color={theme.colors.permissionButton.allowAll.background} style={{ marginRight: 6 }} />
                                )}
                                <Text style={[
                                    styles.buttonText,
                                    isPending && styles.buttonTextForSession,
                                    isCodexApprovedForSession && styles.buttonTextSelected
                                ]}>
                                    {t('codex.permissions.yesForSession')}
                                </Text>
                            </View>
                        )}
                    </TouchableOpacity>

                    {/* Codex: Stop, and explain what to do button */}
                    <TouchableOpacity
                        style={[
                            styles.button,
                            isPending && styles.buttonDeny,
                            isCodexAborted && styles.buttonSelected,
                            (isCodexApproved || isCodexApprovedForSession) && styles.buttonInactive
                        ]}
                        onPress={handleCodexAbort}
                        disabled={!isPending || loadingButton !== null || loadingForSession}
                        activeOpacity={isPending ? 0.7 : 1}
                    >
                        {loadingButton === 'abort' && isPending ? (
                            <ActivityIndicator size="small" color={styles.loadingIndicatorDeny.color} />
                        ) : (
                            <View style={styles.buttonContent}>
                                {isCodexAborted && (
                                    <Ionicons name="close-circle" size={20} color={theme.colors.permissionButton.deny.background} style={{ marginRight: 6 }} />
                                )}
                                <Text style={[
                                    styles.buttonText,
                                    isPending && styles.buttonTextDeny,
                                    isCodexAborted && styles.buttonTextSelected
                                ]}>
                                    {t('codex.permissions.stopAndExplain')}
                                </Text>
                            </View>
                        )}
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    // Render Claude buttons (existing behavior)
    return (
        <View style={styles.container}>
            <InfoSection />
            <View style={styles.buttonContainer}>
                <TouchableOpacity
                    style={[
                        styles.button,
                        isPending && styles.buttonAllow,
                        isApprovedViaAllow && styles.buttonSelected,
                        (isDenied || isApprovedViaAllEdits || isApprovedForSession) && styles.buttonInactive
                    ]}
                    onPress={handleApprove}
                    disabled={!isPending || loadingButton !== null || loadingAllEdits || loadingForSession}
                    activeOpacity={isPending ? 0.7 : 1}
                >
                    {loadingButton === 'allow' && isPending ? (
                        <ActivityIndicator size="small" color={styles.loadingIndicatorAllow.color} />
                    ) : (
                            <View style={styles.buttonContent}>
                                {isApprovedViaAllow && (
                                    <Ionicons name="checkmark-circle" size={20} color={theme.colors.permissionButton.allow.background} style={{ marginRight: 6 }} />
                                )}
                                <Text style={[
                                    styles.buttonText,
                                    isPending && styles.buttonTextAllow,
                                    isApprovedViaAllow && styles.buttonTextSelected
                                ]}>
                                    {t('common.yes')}
                                </Text>
                            </View>
                    )}
                </TouchableOpacity>

                {/* Allow All Edits button - only show for Edit and MultiEdit tools */}
                {(toolName === 'Edit' || toolName === 'MultiEdit' || toolName === 'Write' || toolName === 'NotebookEdit' || toolName === 'exit_plan_mode' || toolName === 'ExitPlanMode') && (
                    <TouchableOpacity
                        style={[
                            styles.button,
                            isPending && styles.buttonAllowAll,
                            isApprovedViaAllEdits && styles.buttonSelected,
                            (isDenied || isApprovedViaAllow || isApprovedForSession) && styles.buttonInactive
                        ]}
                        onPress={handleApproveAllEdits}
                        disabled={!isPending || loadingButton !== null || loadingAllEdits || loadingForSession}
                        activeOpacity={isPending ? 0.7 : 1}
                    >
                        {loadingAllEdits && isPending ? (
                            <ActivityIndicator size="small" color={styles.loadingIndicatorAllowAll.color} />
                        ) : (
                            <View style={styles.buttonContent}>
                                {isApprovedViaAllEdits && (
                                    <Ionicons name="checkmark-circle" size={20} color={theme.colors.permissionButton.allowAll.background} style={{ marginRight: 6 }} />
                                )}
                                <Ionicons name="flash" size={18} color={isPending ? theme.colors.permissionButton.allowAll.background : theme.colors.textSecondary} style={{ marginRight: 6 }} />
                                <Text style={[
                                    styles.buttonText,
                                    isPending && styles.buttonTextAllowAll,
                                    isApprovedViaAllEdits && styles.buttonTextSelected
                                ]}>
                                    {t('claude.permissions.yesAllowAllEdits')}
                                </Text>
                            </View>
                        )}
                    </TouchableOpacity>
                )}

                {/* Allow for session button - only show for non-edit, non-exit-plan tools */}
                {toolName && toolName !== 'Edit' && toolName !== 'MultiEdit' && toolName !== 'Write' && toolName !== 'NotebookEdit' && toolName !== 'exit_plan_mode' && toolName !== 'ExitPlanMode' && (
                    <TouchableOpacity
                        style={[
                            styles.button,
                            isPending && styles.buttonForSession,
                            isApprovedForSession && styles.buttonSelected,
                            (isDenied || isApprovedViaAllow || isApprovedViaAllEdits) && styles.buttonInactive
                        ]}
                        onPress={handleApproveForSession}
                        disabled={!isPending || loadingButton !== null || loadingAllEdits || loadingForSession}
                        activeOpacity={isPending ? 0.7 : 1}
                    >
                        {loadingForSession && isPending ? (
                            <ActivityIndicator size="small" color={styles.loadingIndicatorForSession.color} />
                        ) : (
                            <View style={styles.buttonContent}>
                                {isApprovedForSession && (
                                    <Ionicons name="checkmark-circle" size={20} color={theme.colors.permissionButton.allowAll.background} style={{ marginRight: 6 }} />
                                )}
                                <Ionicons name="time-outline" size={18} color={isPending ? theme.colors.permissionButton.allowAll.background : theme.colors.textSecondary} style={{ marginRight: 6 }} />
                                <Text style={[
                                    styles.buttonText,
                                    isPending && styles.buttonTextForSession,
                                    isApprovedForSession && styles.buttonTextSelected
                                ]}>
                                    {t('claude.permissions.yesForTool')}
                                </Text>
                            </View>
                        )}
                    </TouchableOpacity>
                )}

                <TouchableOpacity
                    style={[
                        styles.button,
                        isPending && styles.buttonDeny,
                        isDenied && styles.buttonSelected,
                        (isApproved) && styles.buttonInactive
                    ]}
                    onPress={handleDeny}
                    disabled={!isPending || loadingButton !== null || loadingAllEdits || loadingForSession}
                    activeOpacity={isPending ? 0.7 : 1}
                >
                    {loadingButton === 'deny' && isPending ? (
                        <ActivityIndicator size="small" color={styles.loadingIndicatorDeny.color} />
                    ) : (
                            <View style={styles.buttonContent}>
                                {isDenied && (
                                    <Ionicons name="close-circle" size={20} color={theme.colors.permissionButton.deny.background} style={{ marginRight: 6 }} />
                                )}
                                <Ionicons name="close-outline" size={18} color={isPending ? theme.colors.permissionButton.deny.background : theme.colors.textSecondary} style={{ marginRight: 6 }} />
                                <Text style={[
                                    styles.buttonText,
                                    isPending && styles.buttonTextDeny,
                                    isDenied && styles.buttonTextSelected
                                ]}>
                                    {t('claude.permissions.noTellClaude')}
                                </Text>
                            </View>
                    )}
                </TouchableOpacity>
            </View>
        </View>
    );
};