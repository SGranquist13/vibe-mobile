/**
 * Supported models configuration for each agent type
 * This file contains the known supported models for Claude Code, Codex, Gemini, and Cursor
 * Updated based on official documentation and CLI capabilities
 */

import { ModelMode } from '@/components/PermissionModeSelector';

export interface ModelInfo {
    id: ModelMode;
    label: string;
    description?: string;
}

export const CLAUDE_MODELS: ModelInfo[] = [
    { id: 'default', label: 'Claude (Default)', description: 'Default Claude model' },
    { id: 'adaptiveUsage', label: 'Claude Adaptive', description: 'Adaptive usage model' },
    { id: 'sonnet', label: 'Claude Sonnet', description: 'Claude Sonnet 4.5' },
    { id: 'opus', label: 'Claude Opus', description: 'Claude Opus 4' },
];

export const CODEX_MODELS: ModelInfo[] = [
    { id: 'default', label: 'GPT 4.x (Default)', description: 'Default GPT-4 model' },
    { id: 'gpt-5-codex-high', label: 'GPT 4.x High (Codex)', description: 'High capability GPT-4 Codex model' },
    { id: 'gpt-5-codex-medium', label: 'GPT 4.x Medium (Codex)', description: 'Medium capability GPT-4 Codex model' },
    { id: 'gpt-5-codex-low', label: 'GPT 4.x Low (Codex)', description: 'Low capability GPT-4 Codex model' },
    { id: 'gpt-5-minimal', label: 'GPT 4.x Minimal', description: 'Minimal GPT-4 model' },
    { id: 'gpt-5-low', label: 'GPT 4.x Low (Standard)', description: 'Low capability GPT-4 standard model' },
    { id: 'gpt-5-medium', label: 'GPT 4.x Medium (Standard)', description: 'Medium capability GPT-4 standard model' },
    { id: 'gpt-5-high', label: 'GPT 4.x High (Standard)', description: 'High capability GPT-4 standard model' },
];

export const GEMINI_MODELS: ModelInfo[] = [
    { id: 'default', label: 'Gemini (Default)', description: 'Default Gemini model' },
    { id: 'gemini-2.0-flash-exp', label: 'Gemini 2.0 Flash', description: 'Gemini 2.0 Flash experimental' },
    { id: 'gemini-2.0-flash-thinking-exp', label: 'Gemini 2.0 Thinking', description: 'Gemini 2.0 Flash Thinking experimental' },
    { id: 'gemini-1.5-pro', label: 'Gemini 1.5 Pro', description: 'Gemini 1.5 Pro' },
    { id: 'gemini-1.5-flash', label: 'Gemini 1.5 Flash', description: 'Gemini 1.5 Flash' },
];

export const CURSOR_MODELS: ModelInfo[] = [
    { id: 'default', label: 'Cursor (Default)', description: 'Default Cursor model' },
    { id: 'cursor-default', label: 'Cursor', description: 'Cursor model' },
];

/**
 * Get available models for a given agent type
 */
export function getAvailableModels(agentType: 'claude' | 'codex' | 'gemini' | 'cursor'): ModelInfo[] {
    switch (agentType) {
        case 'claude':
            return CLAUDE_MODELS;
        case 'codex':
            return CODEX_MODELS;
        case 'gemini':
            return GEMINI_MODELS;
        case 'cursor':
            return CURSOR_MODELS;
        default:
            return CLAUDE_MODELS;
    }
}

/**
 * Get model IDs for a given agent type
 */
export function getAvailableModelIds(agentType: 'claude' | 'codex' | 'gemini' | 'cursor'): ModelMode[] {
    return getAvailableModels(agentType).map(m => m.id);
}

/**
 * Get model label by ID and agent type
 */
export function getModelLabel(modelId: ModelMode | undefined, agentType: 'claude' | 'codex' | 'gemini' | 'cursor'): string {
    if (!modelId || modelId === 'default') {
        const defaultModel = getAvailableModels(agentType).find(m => m.id === 'default');
        return defaultModel?.label || 'Default';
    }
    
    const allModels = [
        ...CLAUDE_MODELS,
        ...CODEX_MODELS,
        ...GEMINI_MODELS,
        ...CURSOR_MODELS,
    ];
    
    const model = allModels.find(m => m.id === modelId);
    return model?.label || modelId;
}



