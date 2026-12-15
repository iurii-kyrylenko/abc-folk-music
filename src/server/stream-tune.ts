import { createServerFn } from '@tanstack/react-start'
import { getRequest } from '@tanstack/react-start/server'

export interface GenerateInput {
    prompt: string;
    max_new_tokens?: number;
    temperature?: number;
    top_k?: number;
    seed?: number;
}

export const streamTuneFn = createServerFn({ method: 'POST' })
    .validator((data: GenerateInput) => {
        if (typeof data.prompt !== 'string') {
            throw new Error('Invalid prompt')
        }
        return {
            prompt: data.prompt,
            max_new_tokens: data.max_new_tokens ?? 1000,
            temperature: data.temperature ?? 0.8,
            top_k: data.top_k ?? 15,
            seed: data.seed,
        }
    })
    .handler(async function* ({ data }) {
        const request = getRequest()

        const upstream = await fetch(`${process.env.RENDER_API_URL}/generate-stream`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-API-Key': process.env.RENDER_API_KEY ?? '',
            },
            body: JSON.stringify(data),
            signal: request.signal,
        })

        if (!upstream.ok || !upstream.body) {
            const errText = await upstream.text()
            throw new Error(errText || `Upstream error (${upstream.status})`)
        }

        const reader = upstream.body.getReader()
        const decoder = new TextDecoder()

        try {
            while (true) {
                const { done, value } = await reader.read()
                if (done) break
                const chunk = decoder.decode(value, { stream: true })
                if (chunk) {
                    yield chunk
                }
            }
        } finally {
            reader.releaseLock()
        }
    })
