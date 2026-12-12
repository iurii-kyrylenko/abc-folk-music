import { streamTuneFn, type GenerateInput } from '#/server/stream-tune'
import { useCallback, useRef, useState } from 'react'

export function useTuneStream() {
    const [abcText, setAbcText] = useState('')
    const [isStreaming, setIsStreaming] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const abortRef = useRef<AbortController | null>(null)

    const stop = useCallback(() => {
        abortRef.current?.abort()
        abortRef.current = null
        setIsStreaming(false)
    }, [])

    const generate = useCallback(
        async (input: GenerateInput) => {
            stop()
            setAbcText('')
            setError(null)
            setIsStreaming(true)

            const controller = new AbortController()
            abortRef.current = controller

            try {
                const stream = await streamTuneFn({
                    data: input,
                    signal: controller.signal,
                })

                for await (const chunk of stream) {
                    setAbcText((prev) => prev + chunk)
                }
            } catch (err) {
                if ((err as Error).name !== 'AbortError') {
                    setError((err as Error).message || 'Generation failed')
                }
            } finally {
                setIsStreaming(false)
            }
        },
        [stop],
    )

    return { abcText, isStreaming, error, generate, stop }
}
