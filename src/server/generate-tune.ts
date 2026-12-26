import type { GenerateInput } from '#/types'
import { createServerFn } from '@tanstack/react-start'

interface GenerateResponse {
    abc_notation: string
    tokens_generated: number
}

interface ValidationErrorDetail {
    loc: (string | number)[]
    msg: string
    type: string
}

interface ApiErrorResponse {
    detail?: string | ValidationErrorDetail[]
}

export async function generateTune(data: GenerateInput): Promise<string> {
    const apiUrl = process.env.RENDER_API_URL
    if (!apiUrl) {
        throw new Error('RENDER_API_URL is not configured')
    }

    const payload = {
        prompt: data.prompt,
        max_new_tokens: data.max_new_tokens ?? 1000,
        temperature: data.temperature ?? 0.8,
        top_k: data.top_k ?? 15,
        seed: data.seed,
    }

    const response = await fetch(`${apiUrl}/generate`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-API-Key': process.env.RENDER_API_KEY ?? '',
        },
        body: JSON.stringify(payload),
    })

    if (!response.ok) {
        const errorText = await response.text()
        let errorMessage = `API error (${response.status}): ${response.statusText}`

        try {
            const parsed: ApiErrorResponse = JSON.parse(errorText)
            if (typeof parsed.detail === 'string') {
                errorMessage = parsed.detail
            } else if (Array.isArray(parsed.detail)) {
                errorMessage = parsed.detail
                    .map((err) => `${err.loc.join('.')}: ${err.msg}`)
                    .join('; ')
            }
        } catch {
            if (errorText) {
                errorMessage = `${errorMessage} - ${errorText}`
            }
        }

        throw new Error(errorMessage)
    }

    const result = (await response.json()) as GenerateResponse

    if (typeof result.abc_notation !== 'string') {
        throw new Error('Invalid response format: missing abc_notation')
    }

    return result.abc_notation
}

export const generateTuneFn = createServerFn({ method: 'POST' })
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
    .handler(async ({ data }): Promise<string> => {
        return generateTune(data)
    })
