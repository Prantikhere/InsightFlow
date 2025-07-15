
/**
 * @fileOverview Functions to manage user chat history using localStorage.
 */
import type React from 'react';

// For the AI context history
export interface HistoryMessage {
    role: 'user' | 'model';
    text: string;
}
  
// For rendering in the UI
export interface ChatMessage {
    id: string;
    sender: 'user' | 'ai' | 'system';
    content: React.ReactNode;
    textForHistory?: string;
    timestamp: Date;
}
  
// A version of ChatMessage that is safe to serialize to JSON
export interface StorableChatMessage {
    id: string;
    sender: 'user' | 'ai' | 'system';
    // We only store the text representation, not the ReactNode
    content: string; 
    textForHistory?: string;
    timestamp: string; // Store as ISO string
}

const STORAGE_KEY = 'chatHistories';

// Helper to get all histories
function getAllHistories(): Record<string, StorableChatMessage[]> {
    if (typeof window === 'undefined') {
        return {};
    }
    try {
        const histories = window.localStorage.getItem(STORAGE_KEY);
        return histories ? JSON.parse(histories) : {};
    } catch (error) {
        console.error('Error reading chat histories from localStorage', error);
        return {};
    }
}

// Helper to set all histories
function setAllHistories(histories: Record<string, StorableChatMessage[]>): void {
    if (typeof window === 'undefined') {
        return;
    }
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(histories));
    } catch (error) {
        console.error('Error writing chat histories to localStorage', error);
    }
}

/**
 * Retrieves the chat history for a specific user.
 * @param userEmail The email of the user whose history is to be retrieved.
 * @returns An array of ChatMessage objects.
 */
export function getChatHistory(userEmail: string): ChatMessage[] {
    const allHistories = getAllHistories();
    const storedHistory = allHistories[userEmail] || [];
    
    // Convert storable format back to renderable format
    return storedHistory.map(msg => ({
        ...msg,
        content: msg.content, // We'll just render the string content
        timestamp: new Date(msg.timestamp),
    }));
}

/**
 * Saves the chat history for a specific user.
 * @param userEmail The email of the user whose history is to be saved.
 * @param messages The array of ChatMessage objects to save.
 */
export function saveChatHistory(userEmail: string, messages: ChatMessage[]): void {
    const allHistories = getAllHistories();

    // Convert renderable format to storable format
    const storableMessages = messages
        .filter(msg => msg.sender !== 'system') // Don't store ephemeral system messages
        .map(msg => ({
            id: msg.id,
            sender: msg.sender,
            content: msg.textForHistory || (typeof msg.content === 'string' ? msg.content : "Complex message content"),
            textForHistory: msg.textForHistory,
            timestamp: msg.timestamp.toISOString(),
        }));

    allHistories[userEmail] = storableMessages;
    setAllHistories(allHistories);
}
