import { createFileRoute } from '@tanstack/react-router'
import abcjs, { type MidiBuffer, type TuneObject } from 'abcjs'
import { useEffect, useRef, useState } from 'react'
import { Severity, useNotification } from '../components/notifications'
import { z } from 'zod'

const DEFAULT_ABC = `X:1
T:Cooley's Reel
M:4/4
L:1/8
R:reel
K:Edor
|:D2|EB{c}BA B2 EB|~B2 AB dBAG|FDAD BDAD|FDAD dAFD|
EBBA B2 EB|B2 AB defg|afec dBAF|DEFD E2:|
|:gf|eB B2 efge|eB B2 gedB|A2 FA DAFA|A2 FA defg|
eB B2 eBgB|eB B2 defg|afec dBAF|DEFD E2:|`

export const Route = createFileRoute('/play')({
    validateSearch: z.object({ abc: z.string().optional() }),
    loader: () => ({ pageName: 'Play Tune' }),
    component: RouteComponent,
})

function RouteComponent() {
    const { abc } = Route.useSearch()
    const [abcInput, setAbcInput] = useState<string>(abc ?? DEFAULT_ABC)
    const [isPlaying, setIsPlaying] = useState<boolean>(false)
    const [isAudioReady, setIsAudioReady] = useState<boolean>(false)
    const [tempoPercent, setTempoPercent] = useState<number>(100)

    const paperRef = useRef<HTMLDivElement | null>(null)
    const visualObjRef = useRef<TuneObject | null>(null)
    const synthRef = useRef<MidiBuffer | null>(null)
    const audioCtxRef = useRef<AudioContext | null>(null)
    const isPausedRef = useRef<boolean>(false)

    const notify = useNotification()

    // Render sheet music whenever abcInput changes
    useEffect(() => {
        if (!paperRef.current) return

        if (synthRef.current) {
            isPausedRef.current = true
            synthRef.current.stop()
            setIsPlaying(false)
            setIsAudioReady(false)
        }

        if (!abcInput.trim()) {
            paperRef.current.innerHTML = ''
            visualObjRef.current = null
            return
        }

        const tunes = abcjs.renderAbc(paperRef.current, abcInput, {
            responsive: 'resize',
            add_classes: true,
            staffwidth: 740,
        })

        visualObjRef.current = tunes[0] ?? null
    }, [abcInput])

    // Cleanup AudioContext & synth on unmount
    useEffect(() => {
        return () => {
            if (synthRef.current) {
                isPausedRef.current = true
                synthRef.current.stop()
            }
            if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
                audioCtxRef.current.close()
            }
        }
    }, [])

    const handlePlayPause = async () => {
        const visualObj = visualObjRef.current

        if (!abcInput.trim() || !visualObj || !visualObj.lines || visualObj.lines.length === 0) {
            notify({
                message: 'Enter valid ABC notation before playing.',
                severity: Severity.ERR,
            })
            return
        }

        if (!abcjs.synth.supportsAudio()) {
            notify({
                message: 'Web Audio API is not supported in this browser.',
                severity: Severity.ERR,
            })
            return
        }

        try {
            if (!audioCtxRef.current) {
                const AudioContextClass =
                    window.AudioContext ||
                    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
                audioCtxRef.current = new AudioContextClass()
            }

            if (audioCtxRef.current.state === 'suspended') {
                await audioCtxRef.current.resume()
            }

            if (isPlaying && synthRef.current) {
                isPausedRef.current = true
                synthRef.current.pause()
                setIsPlaying(false)
                return
            }

            if (isAudioReady && synthRef.current) {
                isPausedRef.current = false
                synthRef.current.resume()
                setIsPlaying(true)
                return
            }

            const synth = new abcjs.synth.CreateSynth()
            synthRef.current = synth

            const baseBpm = visualObj.metaText?.tempo?.bpm || 120

            await synth.init({
                audioContext: audioCtxRef.current,
                visualObj,
                options: {
                    qpm: Math.round(baseBpm * (tempoPercent / 100)),
                    onEnded: () => {
                        if (isPausedRef.current) return
                        setIsPlaying(false)
                        setIsAudioReady(false)
                        notify({ message: 'Tune ended', severity: Severity.MSG })
                    },
                },
            })

            isPausedRef.current = false
            await synth.prime()
            synth.start()
            setIsAudioReady(true)
            setIsPlaying(true)
        } catch (error) {
            console.error('ABCJS Synth Error:', error)
            setIsPlaying(false)
            setIsAudioReady(false)
            const detail = error instanceof Error ? error.message : String(error)
            notify({
                message: `Audio error: ${detail}`,
                severity: Severity.ERR,
            })
        }
    }

    const handleStop = () => {
        isPausedRef.current = true
        if (synthRef.current) {
            synthRef.current.stop()
        }
        setIsPlaying(false)
        setIsAudioReady(false)
    }

    const handleTempoChange = (newPercent: number) => {
        setTempoPercent(newPercent)
        if (isPlaying || isAudioReady) {
            handleStop()
        }
    }

    return (
        <div className="max-w-6xl mx-auto p-6 flex flex-col gap-6 text-slate-900 dark:text-slate-100">
            {/* Player Controls Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={handlePlayPause}
                        className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white text-sm font-medium transition-colors flex items-center gap-2 cursor-pointer"
                    >
                        {isPlaying ? (
                            <>
                                <span className="inline-block w-2.5 h-2.5 bg-white rounded-xs" />
                                Pause
                            </>
                        ) : (
                            <>
                                <span className="inline-block w-0 h-0 border-y-[5px] border-y-transparent border-l-[9px] border-l-white" />
                                Play
                            </>
                        )}
                    </button>

                    <button
                        type="button"
                        onClick={handleStop}
                        disabled={!isPlaying && !isAudioReady}
                        className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 disabled:pointer-events-none text-slate-700 dark:text-slate-200 text-sm font-medium transition-colors cursor-pointer"
                    >
                        Stop
                    </button>
                </div>

                {/* Tempo Control */}
                <div className="flex items-center gap-3 text-sm">
                    <label htmlFor="tempo-slider" className="text-slate-500 dark:text-slate-400 font-medium">
                        Tempo:
                    </label>
                    <input
                        id="tempo-slider"
                        type="range"
                        min={50}
                        max={150}
                        step={5}
                        value={tempoPercent}
                        onChange={(e) => handleTempoChange(Number(e.target.value))}
                        className="w-32 accent-indigo-600 cursor-pointer"
                    />
                    <span className="w-12 text-right font-mono text-xs text-slate-600 dark:text-slate-300">
                        {tempoPercent}%
                    </span>
                </div>
            </div>

            {/* Main Workspace: Editor & Sheet Music */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* ABC Notation Input */}
                <div className="lg:col-span-5 flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                        <label
                            htmlFor="abc-input"
                            className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                        >
                            ABC Notation
                        </label>
                        <button
                            type="button"
                            onClick={() => {
                                handleStop()
                                setAbcInput('')
                            }}
                            className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
                        >
                            Clear
                        </button>
                    </div>

                    <textarea
                        id="abc-input"
                        value={abcInput}
                        onChange={(e) => setAbcInput(e.target.value)}
                        rows={16}
                        spellCheck={false}
                        placeholder="Enter ABC notation here (e.g. X:1, T:Title, M:4/4, K:C)..."
                        className="w-full p-4 rounded-2xl font-mono text-sm leading-relaxed bg-white dark:bg-slate-900/90 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 resize-y shadow-sm"
                    />
                </div>

                {/* Rendered Music Sheet */}
                <div className="lg:col-span-7 flex flex-col gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Sheet Music
                    </span>
                    <div className="w-full min-h-[380px] p-4 rounded-2xl bg-white text-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-x-auto">
                        <div ref={paperRef} className="w-full" />
                    </div>
                </div>
            </div>
        </div>
    )
}
