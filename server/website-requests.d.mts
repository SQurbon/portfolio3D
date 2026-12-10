import type { IncomingMessage, ServerResponse } from 'node:http'

export const inboxDirectory: string
export function websiteRequests(request: IncomingMessage, response: ServerResponse, next: () => void): Promise<void>
