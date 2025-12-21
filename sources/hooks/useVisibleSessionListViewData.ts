import * as React from 'react';
import { SessionListViewItem, useSessionListViewData, useSetting } from '@/sync/storage';

export function useVisibleSessionListViewData(): SessionListViewItem[] | null {
    const data = useSessionListViewData();
    const hideInactiveSessions = useSetting('hideInactiveSessions');

    return React.useMemo(() => {
        if (!data) {
            return data;
        }
        if (!hideInactiveSessions) {
            return data;
        }

        const filtered: SessionListViewItem[] = [];
        let pendingProjectGroup: SessionListViewItem | null = null;
        let pendingHeader: SessionListViewItem | null = null;

        for (const item of data) {
            if (item.type === 'header') {
                pendingHeader = item;
                continue;
            }

            if (item.type === 'project-group') {
                pendingProjectGroup = item;
                continue;
            }

            if (item.type === 'project-card') {
                // Filter to only show project cards with active sessions
                const activeSessions = item.sessions.filter(s => s.active);
                if (activeSessions.length > 0) {
                    if (pendingHeader) {
                        filtered.push(pendingHeader);
                        pendingHeader = null;
                    }
                    filtered.push({
                        ...item,
                        sessions: activeSessions
                    });
                }
                continue;
            }

            if (item.type === 'session') {
                if (item.session.active) {
                    if (pendingHeader) {
                        filtered.push(pendingHeader);
                        pendingHeader = null;
                    }
                    if (pendingProjectGroup) {
                        filtered.push(pendingProjectGroup);
                        pendingProjectGroup = null;
                    }
                    filtered.push(item);
                }
                continue;
            }

            pendingProjectGroup = null;
            pendingHeader = null;

            if (item.type === 'active-sessions') {
                filtered.push(item);
            }
        }

        return filtered;
    }, [data, hideInactiveSessions]);
}
