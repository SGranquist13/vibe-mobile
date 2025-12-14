import React from 'react';
import { View } from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { Text } from 'react-native';
import { Typography } from "@/constants/Typography";

export function TerminalGraphic() {
    const { theme } = useUnistyles();

    return (
        <View style={styles.container}>
            <View style={styles.window}>
                <View style={styles.header}>
                    <View style={styles.dotRed} />
                    <View style={styles.dotYellow} />
                    <View style={styles.dotGreen} />
                </View>
                <View style={styles.content}>
                    <View style={styles.row}>
                        <Text style={styles.prompt}>➜</Text>
                        <Text style={styles.directory}>~</Text>
                        <Text style={styles.command}>vibe start</Text>
                    </View>
                    <View style={styles.row}>
                        <Text style={styles.output}>Starting Vibe Engine...</Text>
                    </View>
                    <View style={styles.row}>
                        <Text style={styles.success}>✓</Text>
                        <Text style={styles.output}> Ready to code.</Text>
                    </View>
                    <View style={styles.row}>
                         <Text style={styles.prompt}>➜</Text>
                         <View style={styles.cursor} />
                    </View>
                </View>
            </View>
            <View style={styles.glow} />
        </View>
    );
}

const styles = StyleSheet.create((theme) => ({
    container: {
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 24,
    },
    window: {
        width: 200,
        height: 140,
        backgroundColor: '#1e1e1e',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#333',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 10,
        zIndex: 2,
        overflow: 'hidden',
    },
    header: {
        height: 28,
        backgroundColor: '#252526',
        borderBottomWidth: 1,
        borderBottomColor: '#333',
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        gap: 6,
    },
    dotRed: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: '#ff5f56',
    },
    dotYellow: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: '#ffbd2e',
    },
    dotGreen: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: '#27c93f',
    },
    content: {
        padding: 12,
        gap: 4,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        flexWrap: 'wrap',
    },
    prompt: {
        color: '#27c93f',
        fontSize: 12,
        marginRight: 6,
        ...Typography.mono('semiBold'),
    },
    directory: {
        color: '#57a3e8',
        fontSize: 12,
        marginRight: 6,
        ...Typography.mono('semiBold'),
    },
    command: {
        color: '#e8e8e8',
        fontSize: 12,
        ...Typography.mono(),
    },
    output: {
        color: '#999',
        fontSize: 12,
        ...Typography.mono(),
    },
    success: {
        color: '#27c93f',
        fontSize: 12,
        marginRight: 6,
        fontWeight: 'bold',
    },
    cursor: {
        width: 8,
        height: 14,
        backgroundColor: '#e8e8e8',
        opacity: 0.8,
    },
    glow: {
        position: 'absolute',
        top: 20,
        left: 20,
        right: 20,
        bottom: 0,
        backgroundColor: theme.colors.primary,
        opacity: 0.15,
        borderRadius: 20,
        transform: [{ scale: 1.2 }],
        zIndex: 1,
        filter: 'blur(20px)', // Note: This might not work on native without Skia, but opacity helps.
    }
}));

