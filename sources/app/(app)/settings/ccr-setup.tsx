import * as React from 'react';
import { Platform, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Item } from '@/components/Item';
import { ItemGroup } from '@/components/ItemGroup';
import { ItemList } from '@/components/ItemList';
import { Ionicons } from '@expo/vector-icons';
import { useUnistyles } from 'react-native-unistyles';
import { t } from '@/text';

export default function CcrSetupScreen() {
    const { theme } = useUnistyles();
    const router = useRouter();

    return (
        <ScrollView style={{ flex: 1, backgroundColor: theme.colors.groupped.background }}>
            <ItemList>
                <ItemGroup title="Claude Code Router Setup" elevated={false} headerStyle={{ paddingTop: Platform.select({ ios: 12, default: 8 }) }} containerStyle={{ borderRadius: Platform.select({ ios: 8, default: 10 }) }}>
                    <View style={{ paddingHorizontal: 16, paddingVertical: 12 }}>
                        <Text style={{
                            fontSize: 16,
                            fontWeight: '600',
                            color: theme.colors.text,
                            marginBottom: 8
                        }}>
                            What is Claude Code Router?
                        </Text>
                        <Text style={{
                            fontSize: 14,
                            color: theme.colors.textSecondary,
                            lineHeight: 20,
                            marginBottom: 16
                        }}>
                            Claude Code Router (CCR) allows you to route Claude Code requests to different AI providers like OpenRouter, DeepSeek, Gemini, and more. You can switch between models dynamically using /model commands.
                        </Text>

                        <Text style={{
                            fontSize: 16,
                            fontWeight: '600',
                            color: theme.colors.text,
                            marginBottom: 8,
                            marginTop: 16
                        }}>
                            Installation Steps
                        </Text>
                    </View>

                    <Item
                        title="1. Install Claude Code Router"
                        subtitle="Install the CCR package globally"
                        icon={<Ionicons name="download-outline" size={24} color={theme.colors.text} />}
                        onPress={() => {
                            // Could open terminal or show command
                        }}
                    />

                    <Item
                        title="2. Configure Providers"
                        subtitle="Set up API keys for your preferred providers"
                        icon={<Ionicons name="key-outline" size={24} color={theme.colors.text} />}
                        onPress={() => {
                            // Could show configuration steps
                        }}
                    />

                    <Item
                        title="3. Enable in Vibe"
                        subtitle="Use 'vibe router enable' to activate CCR"
                        icon={<Ionicons name="checkmark-circle-outline" size={24} color={theme.colors.text} />}
                        onPress={() => {
                            // Could run the enable command
                        }}
                    />

                    <View style={{ paddingHorizontal: 16, paddingVertical: 12 }}>
                        <Text style={{
                            fontSize: 14,
                            fontWeight: '600',
                            color: theme.colors.text,
                            marginBottom: 8
                        }}>
                            Terminal Commands:
                        </Text>
                        <Text style={{
                            fontSize: 13,
                            color: theme.colors.textSecondary,
                            fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
                            backgroundColor: theme.colors.input.background,
                            padding: 12,
                            borderRadius: 8,
                            marginBottom: 16
                        }}>
{`# Install Claude Code Router
npm install -g @musistudio/claude-code-router

# Configure your providers and API keys
ccr model

# Enable CCR in Vibe
vibe router enable

# Check status
vibe router status`}
                        </Text>

                        <Text style={{
                            fontSize: 16,
                            fontWeight: '600',
                            color: theme.colors.text,
                            marginBottom: 8,
                            marginTop: 16
                        }}>
                            Supported Providers
                        </Text>
                        <Text style={{
                            fontSize: 14,
                            color: theme.colors.textSecondary,
                            lineHeight: 20,
                            marginBottom: 16
                        }}>
                            • OpenRouter (access to 100+ models)
                            • DeepSeek
                            • Gemini
                            • Anthropic (direct)
                            • And many more...
                        </Text>

                        <Text style={{
                            fontSize: 16,
                            fontWeight: '600',
                            color: theme.colors.text,
                            marginBottom: 8,
                            marginTop: 16
                        }}>
                            Model Switching
                        </Text>
                        <Text style={{
                            fontSize: 14,
                            color: theme.colors.textSecondary,
                            lineHeight: 20,
                            marginBottom: 16
                        }}>
                            Once CCR is enabled, you can switch models in any Claude session using commands like:
                        </Text>
                        <Text style={{
                            fontSize: 13,
                            color: theme.colors.textSecondary,
                            fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
                            backgroundColor: theme.colors.input.background,
                            padding: 12,
                            borderRadius: 8,
                            marginBottom: 16
                        }}>
{`/model openrouter,x-ai/grok-4.1-fast
/model openrouter,anthropic/claude-3.5-sonnet
/model gemini,gpt-4`}
                        </Text>

                        <Text style={{
                            fontSize: 16,
                            fontWeight: '600',
                            color: theme.colors.text,
                            marginBottom: 8,
                            marginTop: 16
                        }}>
                            In-App Control
                        </Text>
                        <Text style={{
                            fontSize: 14,
                            color: theme.colors.textSecondary,
                            lineHeight: 20,
                            marginBottom: 16
                        }}>
                            Use the CCR toggle button in the chat input area to control router behavior:
                        </Text>

                        <View style={{ marginBottom: 16 }}>
                            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                                <Ionicons name="help-circle-outline" size={16} color="#FF9500" style={{ marginRight: 8 }} />
                                <Text style={{ fontSize: 14, fontWeight: '600', color: theme.colors.text, marginRight: 8 }}>Auto</Text>
                                <Text style={{ fontSize: 14, color: theme.colors.textSecondary }}>System default routing</Text>
                            </View>
                            <Text style={{ fontSize: 12, color: theme.colors.textSecondary, marginLeft: 24, marginBottom: 12 }}>
                                Uses router if enabled, falls back to direct Claude API. Respects router configuration for different task types.
                            </Text>

                            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                                <Ionicons name="radio-button-on" size={16} color={theme.colors.brand.primary} style={{ marginRight: 8 }} />
                                <Text style={{ fontSize: 14, fontWeight: '600', color: theme.colors.text, marginRight: 8 }}>CCR</Text>
                                <Text style={{ fontSize: 14, color: theme.colors.textSecondary }}>Force router usage</Text>
                            </View>
                            <Text style={{ fontSize: 12, color: theme.colors.textSecondary, marginLeft: 24, marginBottom: 12 }}>
                                Always routes through CCR, even if router service is unavailable. Ignores direct API fallbacks.
                            </Text>

                            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                                <Ionicons name="radio-button-off" size={16} color={theme.colors.textSecondary} style={{ marginRight: 8 }} />
                                <Text style={{ fontSize: 14, fontWeight: '600', color: theme.colors.text, marginRight: 8 }}>Direct</Text>
                                <Text style={{ fontSize: 14, color: theme.colors.textSecondary }}>Direct Claude API</Text>
                            </View>
                            <Text style={{ fontSize: 12, color: theme.colors.textSecondary, marginLeft: 24, marginBottom: 16 }}>
                                Bypasses router completely, uses direct Anthropic Claude API. Fastest but limited to Claude models.
                            </Text>
                        </View>

                        <Text style={{
                            fontSize: 16,
                            fontWeight: '600',
                            color: theme.colors.text,
                            marginBottom: 8,
                            marginTop: 16
                        }}>
                            Router Model Modes
                        </Text>
                        <Text style={{
                            fontSize: 14,
                            color: theme.colors.textSecondary,
                            lineHeight: 20,
                            marginBottom: 12
                        }}>
                            When using CCR, different models are automatically selected based on task type:
                        </Text>

                        <View style={{ marginBottom: 16 }}>
                            <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8 }}>
                                <Text style={{ fontSize: 13, fontWeight: '600', color: theme.colors.brand.primary, minWidth: 80 }}>Default</Text>
                                <Text style={{ fontSize: 13, color: theme.colors.textSecondary, flex: 1 }}>
                                    General coding tasks, file editing, basic questions
                                </Text>
                            </View>

                            <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8 }}>
                                <Text style={{ fontSize: 13, fontWeight: '600', color: theme.colors.success, minWidth: 80 }}>Background</Text>
                                <Text style={{ fontSize: 13, color: theme.colors.textSecondary, flex: 1 }}>
                                    Background processing, cost optimization, simpler tasks
                                </Text>
                            </View>

                            <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8 }}>
                                <Text style={{ fontSize: 13, fontWeight: '600', color: '#8B5CF6', minWidth: 80 }}>Think</Text>
                                <Text style={{ fontSize: 13, color: theme.colors.textSecondary, flex: 1 }}>
                                    Reasoning-heavy tasks, Plan Mode, complex analysis
                                </Text>
                            </View>

                            <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8 }}>
                                <Text style={{ fontSize: 13, fontWeight: '600', color: '#F59E0B', minWidth: 80 }}>Long Context</Text>
                                <Text style={{ fontSize: 13, color: theme.colors.textSecondary, flex: 1 }}>
                                    Tasks with &gt;60K tokens, large files, extensive context
                                </Text>
                            </View>

                            <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8 }}>
                                <Text style={{ fontSize: 13, fontWeight: '600', color: '#06B6D4', minWidth: 80 }}>Web Search</Text>
                                <Text style={{ fontSize: 13, color: theme.colors.textSecondary, flex: 1 }}>
                                    Tasks requiring web access, current information, search
                                </Text>
                            </View>

                            <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8 }}>
                                <Text style={{ fontSize: 13, fontWeight: '600', color: '#EC4899', minWidth: 80 }}>Image</Text>
                                <Text style={{ fontSize: 13, color: theme.colors.textSecondary, flex: 1 }}>
                                    Tasks involving images, vision capabilities, visual analysis
                                </Text>
                            </View>
                        </View>
                    </View>
                </ItemGroup>
            </ItemList>
        </ScrollView>
    );
}
