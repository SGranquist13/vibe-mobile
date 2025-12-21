import React from 'react';
import { View, Pressable, Platform, LayoutAnimation, UIManager } from 'react-native';
import { Text } from '@/components/StyledText';
import { Session, Machine, GitStatus } from '@/sync/storageTypes';
import { Ionicons, Octicons } from '@expo/vector-icons';
import { 
    getSessionName, 
    useSessionStatus, 
    getSessionAvatarId, 
    formatPathRelativeToHome,
    formatLastSeen,
    getSessionSubtitle
} from '@/utils/sessionUtils';
import { Avatar } from './Avatar';
import { Typography } from '@/constants/Typography';
import { StatusDot } from './StatusDot';
import { useAllMachines, useSessionProjectGitStatus } from '@/sync/storage';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { isMachineOnline } from '@/utils/machineUtils';
import { machineSpawnNewSession } from '@/sync/ops';
import { storage } from '@/sync/storage';
import { Modal } from '@/modal';
import { t } from '@/text';
import { useNavigateToSession } from '@/hooks/useNavigateToSession';
import { useIsTablet } from '@/utils/responsive';

// Enable LayoutAnimation on Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

const stylesheet = StyleSheet.create((theme) => ({
    container: {
        backgroundColor: theme.colors.surface,
        marginBottom: 12,
        marginHorizontal: 16,
        borderRadius: 16,
        overflow: 'hidden',
        shadowColor: theme.colors.shadow.color,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: theme.colors.shadow.opacity,
        shadowRadius: 8,
        elevation: 3,
    },
    // Header section
    header: {
        padding: 16,
        paddingBottom: 12,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: theme.colors.divider,
    },
    headerPressable: {
        flexDirection: 'column',
    },
    headerTopRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    folderIcon: {
        marginRight: 10,
        color: theme.colors.brand.primary,
    },
    pathText: {
        flex: 1,
        fontSize: 16,
        fontWeight: '600',
        color: theme.colors.text,
        ...Typography.default('semiBold'),
        letterSpacing: -0.3,
    },
    expandIcon: {
        color: theme.colors.textSecondary,
        marginLeft: 8,
    },
    // Machine info row
    machineRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 6,
    },
    machineIcon: {
        marginRight: 6,
        color: theme.colors.textSecondary,
    },
    machineText: {
        fontSize: 13,
        color: theme.colors.textSecondary,
        ...Typography.default(),
        flex: 1,
    },
    osText: {
        fontSize: 13,
        color: theme.colors.textTertiary,
        ...Typography.default(),
    },
    // Git status row
    gitRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    gitBranchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: 12,
    },
    gitBranchIcon: {
        marginRight: 4,
        color: theme.colors.textSecondary,
    },
    gitBranchText: {
        fontSize: 13,
        fontWeight: '500',
        color: theme.colors.textSecondary,
        ...Typography.default('semiBold'),
    },
    gitChangesContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    gitAddedText: {
        fontSize: 12,
        fontWeight: '600',
        color: theme.colors.gitAddedText,
        ...Typography.default('semiBold'),
    },
    gitRemovedText: {
        fontSize: 12,
        fontWeight: '600',
        color: theme.colors.gitRemovedText,
        ...Typography.default('semiBold'),
    },
    gitFilesText: {
        fontSize: 12,
        color: theme.colors.textTertiary,
        ...Typography.default(),
    },
    // Expanded details section
    expandedDetails: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: theme.colors.surfaceHigh,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: theme.colors.divider,
    },
    expandedRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 6,
    },
    expandedRowLast: {
        marginBottom: 0,
    },
    expandedLabel: {
        fontSize: 12,
        color: theme.colors.textSecondary,
        ...Typography.default(),
        width: 80,
    },
    expandedValue: {
        fontSize: 12,
        color: theme.colors.text,
        ...Typography.default('semiBold'),
        flex: 1,
    },
    // Sessions section
    sessionsContainer: {
        // No padding, sessions fill edge to edge
    },
    sessionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        minHeight: 80,
    },
    sessionRowWithBorder: {
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: theme.colors.divider,
    },
    sessionRowSelected: {
        backgroundColor: theme.colors.surfaceSelected,
    },
    sessionAvatar: {
        marginRight: 12,
    },
    sessionContent: {
        flex: 1,
        justifyContent: 'center',
    },
    sessionNameRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
    },
    sessionName: {
        fontSize: 15,
        fontWeight: '600',
        flex: 1,
        ...Typography.default('semiBold'),
        letterSpacing: -0.2,
    },
    sessionNameConnected: {
        color: theme.colors.text,
    },
    sessionNameDisconnected: {
        color: theme.colors.textSecondary,
    },
    sessionSummary: {
        fontSize: 13,
        color: theme.colors.textSecondary,
        ...Typography.default(),
        marginBottom: 6,
        lineHeight: 18,
    },
    sessionMetaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 8,
    },
    statusContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    statusDotContainer: {
        marginRight: 4,
    },
    statusText: {
        fontSize: 12,
        fontWeight: '500',
        ...Typography.default(),
    },
    metaSeparator: {
        width: 3,
        height: 3,
        borderRadius: 1.5,
        backgroundColor: theme.colors.textTertiary,
    },
    metaItem: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    metaIcon: {
        marginRight: 4,
        color: theme.colors.textTertiary,
    },
    metaText: {
        fontSize: 12,
        color: theme.colors.textTertiary,
        ...Typography.default(),
    },
    todoProgress: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.colors.surfaceHighest,
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
    },
    todoIcon: {
        marginRight: 4,
        color: theme.colors.textSecondary,
    },
    todoText: {
        fontSize: 11,
        fontWeight: '500',
        color: theme.colors.textSecondary,
        ...Typography.default('semiBold'),
    },
    draftBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.colors.brand.primaryAlpha10,
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
    },
    draftIcon: {
        marginRight: 3,
        color: theme.colors.brand.primary,
    },
    draftText: {
        fontSize: 11,
        fontWeight: '500',
        color: theme.colors.brand.primary,
        ...Typography.default('semiBold'),
    },
    // New session button
    newSessionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 14,
        backgroundColor: theme.colors.surfaceHigh,
    },
    newSessionIcon: {
        marginRight: 6,
        color: theme.colors.brand.primary,
    },
    newSessionText: {
        fontSize: 14,
        fontWeight: '600',
        color: theme.colors.brand.primary,
        ...Typography.default('semiBold'),
    },
    newSessionButtonDisabled: {
        opacity: 0.5,
    },
    // Empty state
    emptyState: {
        paddingVertical: 24,
        paddingHorizontal: 16,
        alignItems: 'center',
    },
    emptyText: {
        fontSize: 14,
        color: theme.colors.textSecondary,
        ...Typography.default(),
        textAlign: 'center',
    },
}));

// OS icon mapping
function getOSIcon(platform?: string): string {
    if (!platform) return 'desktop-outline';
    const p = platform.toLowerCase();
    if (p === 'darwin' || p === 'macos') return 'logo-apple';
    if (p === 'win32' || p === 'windows') return 'logo-windows';
    if (p === 'linux') return 'logo-tux';
    return 'desktop-outline';
}

function getOSName(platform?: string): string {
    if (!platform) return '';
    const p = platform.toLowerCase();
    if (p === 'darwin') return 'macOS';
    if (p === 'win32') return 'Windows';
    if (p === 'linux') return 'Linux';
    return platform;
}

interface ProjectCardProps {
    projectPath: string;
    displayPath: string;
    sessions: Session[];
    machine: Machine | null;
    selectedSessionId?: string;
    showNewSessionButton?: boolean;
}

export function ProjectCard({
    projectPath,
    displayPath,
    sessions,
    machine,
    selectedSessionId,
    showNewSessionButton = true,
}: ProjectCardProps) {
    const styles = stylesheet;
    const { theme } = useUnistyles();
    const [isExpanded, setIsExpanded] = React.useState(false);
    const [isCreatingSession, setIsCreatingSession] = React.useState(false);
    const navigateToSession = useNavigateToSession();
    const isTablet = useIsTablet();
    
    // Get git status from first session
    const firstSession = sessions[0];
    const gitStatus = useSessionProjectGitStatus(firstSession?.id ?? null);
    
    // Machine info
    const machineName = machine?.metadata?.displayName || 
        machine?.metadata?.host || 
        (machine?.id ? machine.id.slice(0, 8) : 'Unknown');
    const machineOnline = machine ? isMachineOnline(machine) : false;
    const osPlatform = machine?.metadata?.platform || firstSession?.metadata?.os;
    const osName = getOSName(osPlatform);
    const osIcon = getOSIcon(osPlatform);

    // Git info
    const hasGitStatus = gitStatus && gitStatus.lastUpdatedAt > 0;
    const totalFiles = hasGitStatus 
        ? gitStatus.modifiedCount + gitStatus.untrackedCount + gitStatus.stagedCount 
        : 0;
    const hasChanges = hasGitStatus && (
        totalFiles > 0 || 
        gitStatus.linesAdded > 0 || 
        gitStatus.linesRemoved > 0
    );

    const handleToggleExpand = React.useCallback(() => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setIsExpanded(!isExpanded);
    }, [isExpanded]);

    const handleNewSession = React.useCallback(async () => {
        if (!machine || !machineOnline || isCreatingSession) return;
        
        setIsCreatingSession(true);
        try {
            const result = await machineSpawnNewSession({
                machineId: machine.id,
                directory: projectPath
            });
            if (result.type === 'success') {
                navigateToSession(result.sessionId);
            } else if (result.type === 'error') {
                Modal.alert(
                    t('common.error'),
                    result.errorMessage
                );
            }
        } catch (error) {
            Modal.alert(
                t('common.error'),
                t('common.error')
            );
        } finally {
            setIsCreatingSession(false);
        }
    }, [machine, machineOnline, isCreatingSession, projectPath, navigateToSession]);

    // Sort sessions by activity (active first, then by updatedAt)
    const sortedSessions = React.useMemo(() => {
        return [...sessions].sort((a, b) => {
            // Active sessions first
            if (a.active !== b.active) return a.active ? -1 : 1;
            // Then by updated time
            return b.updatedAt - a.updatedAt;
        });
    }, [sessions]);

    return (
        <View style={styles.container}>
            {/* Header */}
            <Pressable onPress={handleToggleExpand}>
                <View style={styles.header}>
                    <View style={styles.headerPressable}>
                        {/* Path row */}
                        <View style={styles.headerTopRow}>
                            <Ionicons 
                                name="folder-open" 
                                size={20} 
                                style={styles.folderIcon}
                            />
                            <Text style={styles.pathText} numberOfLines={1}>
                                {displayPath}
                            </Text>
                            <Ionicons 
                                name={isExpanded ? 'chevron-up' : 'chevron-down'} 
                                size={18} 
                                style={styles.expandIcon}
                            />
                        </View>
                        
                        {/* Machine row */}
                        <View style={styles.machineRow}>
                            <Ionicons 
                                name={osIcon as any} 
                                size={14} 
                                style={styles.machineIcon}
                            />
                            <Text style={styles.machineText} numberOfLines={1}>
                                {machineName}
                            </Text>
                            {osName && (
                                <Text style={styles.osText}>
                                    {' • '}{osName}
                                </Text>
                            )}
                        </View>
                        
                        {/* Git status row */}
                        {hasGitStatus && (
                            <View style={styles.gitRow}>
                                <View style={styles.gitBranchContainer}>
                                    <Octicons 
                                        name="git-branch" 
                                        size={14} 
                                        style={styles.gitBranchIcon}
                                    />
                                    <Text style={styles.gitBranchText} numberOfLines={1}>
                                        {gitStatus.branch || 'main'}
                                    </Text>
                                </View>
                                
                                {hasChanges && (
                                    <View style={styles.gitChangesContainer}>
                                        {gitStatus.linesAdded > 0 && (
                                            <Text style={styles.gitAddedText}>
                                                +{gitStatus.linesAdded}
                                            </Text>
                                        )}
                                        {gitStatus.linesRemoved > 0 && (
                                            <Text style={styles.gitRemovedText}>
                                                -{gitStatus.linesRemoved}
                                            </Text>
                                        )}
                                        {totalFiles > 0 && (
                                            <Text style={styles.gitFilesText}>
                                                • {totalFiles} file{totalFiles !== 1 ? 's' : ''}
                                            </Text>
                                        )}
                                    </View>
                                )}
                            </View>
                        )}
                    </View>
                </View>
            </Pressable>
            
            {/* Expanded details */}
            {isExpanded && hasGitStatus && (
                <View style={styles.expandedDetails}>
                    {gitStatus.stagedCount > 0 && (
                        <View style={styles.expandedRow}>
                            <Text style={styles.expandedLabel}>Staged</Text>
                            <Text style={styles.expandedValue}>
                                {gitStatus.stagedCount} file{gitStatus.stagedCount !== 1 ? 's' : ''}
                                {gitStatus.stagedLinesAdded > 0 && ` (+${gitStatus.stagedLinesAdded})`}
                                {gitStatus.stagedLinesRemoved > 0 && ` (-${gitStatus.stagedLinesRemoved})`}
                            </Text>
                        </View>
                    )}
                    {gitStatus.modifiedCount > 0 && (
                        <View style={styles.expandedRow}>
                            <Text style={styles.expandedLabel}>Modified</Text>
                            <Text style={styles.expandedValue}>
                                {gitStatus.modifiedCount} file{gitStatus.modifiedCount !== 1 ? 's' : ''}
                            </Text>
                        </View>
                    )}
                    {gitStatus.untrackedCount > 0 && (
                        <View style={styles.expandedRow}>
                            <Text style={styles.expandedLabel}>Untracked</Text>
                            <Text style={styles.expandedValue}>
                                {gitStatus.untrackedCount} file{gitStatus.untrackedCount !== 1 ? 's' : ''}
                            </Text>
                        </View>
                    )}
                    <View style={[styles.expandedRow, styles.expandedRowLast]}>
                        <Text style={styles.expandedLabel}>Sessions</Text>
                        <Text style={styles.expandedValue}>
                            {sessions.length} session{sessions.length !== 1 ? 's' : ''} in this project
                        </Text>
                    </View>
                </View>
            )}
            
            {/* Sessions list */}
            <View style={styles.sessionsContainer}>
                {sortedSessions.length === 0 ? (
                    <View style={styles.emptyState}>
                        <Text style={styles.emptyText}>
                            No sessions in this project
                        </Text>
                    </View>
                ) : (
                    sortedSessions.map((session, index) => (
                        <SessionRow
                            key={session.id}
                            session={session}
                            selected={selectedSessionId === session.id}
                            showBorder={index < sortedSessions.length - 1 || showNewSessionButton}
                        />
                    ))
                )}
            </View>
            
            {/* New session button */}
            {showNewSessionButton && machine && (
                <Pressable
                    style={[
                        styles.newSessionButton,
                        (!machineOnline || isCreatingSession) && styles.newSessionButtonDisabled
                    ]}
                    onPress={handleNewSession}
                    disabled={!machineOnline || isCreatingSession}
                >
                    <Ionicons 
                        name="add-circle-outline" 
                        size={18} 
                        style={styles.newSessionIcon}
                    />
                    <Text style={styles.newSessionText}>
                        {isCreatingSession ? 'Creating...' : 'New Session'}
                    </Text>
                </Pressable>
            )}
        </View>
    );
}

// Session row component
const SessionRow = React.memo(({ 
    session, 
    selected, 
    showBorder 
}: { 
    session: Session; 
    selected?: boolean; 
    showBorder?: boolean;
}) => {
    const styles = stylesheet;
    const sessionStatus = useSessionStatus(session);
    const sessionName = getSessionName(session);
    const sessionSubtitle = getSessionSubtitle(session);
    const navigateToSession = useNavigateToSession();
    const isTablet = useIsTablet();

    const avatarId = React.useMemo(() => {
        return getSessionAvatarId(session);
    }, [session]);

    const handlePress = React.useCallback(() => {
        if (!isTablet) {
            navigateToSession(session.id);
        }
    }, [isTablet, session.id, navigateToSession]);

    const handlePressIn = React.useCallback(() => {
        if (isTablet) {
            navigateToSession(session.id);
        }
    }, [isTablet, session.id, navigateToSession]);

    // Todo progress
    const todoInfo = React.useMemo(() => {
        if (!session.todos || session.todos.length === 0) return null;
        const total = session.todos.length;
        const completed = session.todos.filter(t => t.status === 'completed').length;
        if (completed === total) return null; // Don't show if all completed
        return { completed, total };
    }, [session.todos]);

    // Last active time
    const lastActiveText = React.useMemo(() => {
        if (session.active) return null;
        return formatLastSeen(session.activeAt, false);
    }, [session.active, session.activeAt]);

    return (
        <Pressable
            style={[
                styles.sessionRow,
                showBorder && styles.sessionRowWithBorder,
                selected && styles.sessionRowSelected
            ]}
            onPress={handlePress}
            onPressIn={handlePressIn}
        >
            <View style={styles.sessionAvatar}>
                <Avatar 
                    id={avatarId} 
                    size={44} 
                    monochrome={!sessionStatus.isConnected} 
                    flavor={session.metadata?.flavor}
                />
            </View>
            
            <View style={styles.sessionContent}>
                {/* Name row */}
                <View style={styles.sessionNameRow}>
                    <Text 
                        style={[
                            styles.sessionName,
                            sessionStatus.isConnected 
                                ? styles.sessionNameConnected 
                                : styles.sessionNameDisconnected
                        ]} 
                        numberOfLines={1}
                    >
                        {sessionName}
                    </Text>
                </View>
                
                {/* Summary */}
                {session.metadata?.summary?.text && (
                    <Text style={styles.sessionSummary} numberOfLines={1}>
                        {session.metadata.summary.text}
                    </Text>
                )}
                
                {/* Meta row */}
                <View style={styles.sessionMetaRow}>
                    {/* Status */}
                    <View style={styles.statusContainer}>
                        <View style={styles.statusDotContainer}>
                            <StatusDot 
                                color={sessionStatus.statusDotColor} 
                                isPulsing={sessionStatus.isPulsing}
                            />
                        </View>
                        <Text style={[styles.statusText, { color: sessionStatus.statusColor }]}>
                            {sessionStatus.statusText}
                        </Text>
                    </View>
                    
                    {/* Todo progress */}
                    {todoInfo && (
                        <>
                            <View style={styles.metaSeparator} />
                            <View style={styles.todoProgress}>
                                <Ionicons 
                                    name="checkbox-outline" 
                                    size={10} 
                                    style={styles.todoIcon}
                                />
                                <Text style={styles.todoText}>
                                    {todoInfo.completed}/{todoInfo.total}
                                </Text>
                            </View>
                        </>
                    )}
                    
                    {/* Draft indicator */}
                    {session.draft && (
                        <>
                            <View style={styles.metaSeparator} />
                            <View style={styles.draftBadge}>
                                <Ionicons 
                                    name="create-outline" 
                                    size={10} 
                                    style={styles.draftIcon}
                                />
                                <Text style={styles.draftText}>Draft</Text>
                            </View>
                        </>
                    )}
                    
                    {/* Last active (for offline sessions) */}
                    {lastActiveText && !session.active && (
                        <>
                            <View style={styles.metaSeparator} />
                            <View style={styles.metaItem}>
                                <Ionicons 
                                    name="time-outline" 
                                    size={11} 
                                    style={styles.metaIcon}
                                />
                                <Text style={styles.metaText}>
                                    {lastActiveText}
                                </Text>
                            </View>
                        </>
                    )}
                </View>
            </View>
        </Pressable>
    );
});

export default ProjectCard;

