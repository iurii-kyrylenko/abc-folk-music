import { SaveIcon } from '#/components/icons'
import { createFileRoute, Link } from '@tanstack/react-router'

export const Route = createFileRoute('/')({
    loader: () => ({ pageName: 'Dashboard' }),
    component: Home,
})

function Home() {
    return (
        <div className="space-y-8">
            {/* Hero / Overview */}
            <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 p-6 sm:p-8 shadow-sm">
                <div className="flex flex-wrap items-center gap-3 mb-3">
                    <span className="inline-flex items-center rounded-full bg-indigo-50 dark:bg-indigo-950/80 px-3 py-1 text-xs font-medium text-indigo-700 dark:text-indigo-300 ring-1 ring-inset ring-indigo-600/20 dark:ring-indigo-400/30">
                        Minimal Preview
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                        ABC Notation • PyTorch Transformer
                    </span>
                </div>

                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                    Welcome to Folk Music Generator
                </h1>
                <p className="mt-3 text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
                    An AI-assisted composition tool that generates traditional Irish and Celtic folk tunes directly in{' '}
                    <span className="font-medium text-slate-900 dark:text-slate-100">ABC notation</span>. Seed the model
                    with musical metadata or an opening phrase, generate new melodies, audition them in your browser, and
                    publish your favorites to the community collection.
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                    <Link
                        to="/generate"
                        className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 transition-colors"
                    >
                        Generate a Tune
                    </Link>
                    <Link
                        to="/play"
                        className="inline-flex items-center justify-center rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/80 transition-colors"
                    >
                        Open Player
                    </Link>
                    <Link
                        to="/shared"
                        className="inline-flex items-center justify-center rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/80 transition-colors"
                    >
                        Browse Shared Tunes
                    </Link>
                </div>
            </section>

            {/* 1. What It Does & Architecture */}
            <section className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                    <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
                        1. What It Does &amp; System Architecture
                    </h2>
                    <a
                        href="https://github.com/iurii-kyrylenko/abc_folk_music_transformer/blob/main/README.md"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                        View Backend README on GitHub →
                    </a>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 p-5">
                        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                            Autoregressive Transformer
                        </h3>
                        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                            Powered by a GPT-style causal self-attention Transformer trained on traditional ABC tune corpora.
                            It predicts subsequent ABC tokens while preserving tune headers, meter, key signatures, and phrase structure.
                        </p>
                    </div>

                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 p-5">
                        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                            Inference Backend API
                        </h3>
                        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                            A Python backend serving the trained PyTorch model checkpoints. It accepts conditioning prompts
                            and sampling parameters (such as temperature and sequence length) to stream or return raw ABC notation.
                        </p>
                    </div>

                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 p-5">
                        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                            Client Rendering &amp; Sharing
                        </h3>
                        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                            The web frontend parses ABC text in real time, engraving standard sheet music notation and
                            synthesizing audio playback directly in the browser without external DAW software. Tunes can be
                            persisted in a database across sessions and published to the public <strong>Shared Tunes</strong> library.
                        </p>
                    </div>
                </div>
            </section>

            {/* 2. How to Use It */}
            <section className="space-y-4">
                <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
                    2. How to Use It
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 p-5">
                        <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                            Step 01
                        </span>
                        <h3 className="mt-1 text-base font-semibold text-slate-900 dark:text-slate-100">
                            Prompt
                        </h3>
                        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                            After logging in, navigate to <strong>Generate Tune</strong> and provide a custom ABC header and opening bars to guide the motif.
                        </p>
                    </div>

                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 p-5">
                        <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                            Step 02
                        </span>
                        <h3 className="mt-1 text-base font-semibold text-slate-900 dark:text-slate-100">
                            Seed &amp; Sampling Parameters (Optional)
                        </h3>
                        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                            Provide a seed (a non-negative number in base-36 format, e.g. "myseed1" or "3fkw5") if you want to reproduce the exact result later; otherwise, leave it blank.
                        </p>
                    </div>

                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 p-5">
                        <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                            Step 03
                        </span>
                        <h3 className="mt-1 text-base font-semibold text-slate-900 dark:text-slate-100">
                            Generate, Inspect &amp; Open Player
                        </h3>
                        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                            Run inference to produce the ABC score, inspect the generated notation, and optionally copy it to the clipboard. Then click the <strong>Play Tune</strong> button that appears on the right.
                        </p>
                    </div>

                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 p-5">
                        <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                            Step 04
                        </span>
                        <h3 className="mt-1 text-base font-semibold text-slate-900 dark:text-slate-100">
                            Play, Save &amp; Share
                        </h3>
                        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                            Listen to and edit the melody in <strong>Play Tune</strong>, or share the URL directly from your address bar. Save parameters <div className="inline-block align-text-bottom"><SaveIcon /></div> to <strong>My Tunes</strong> collection to revisit later. Click <strong>Share</strong> on any tune to give it a name and publish it to <strong>Shared Tunes</strong> (you can rename or unshare it anytime).
                        </p>
                    </div>
                </div>
            </section>

            {/* 3. Current Scope & Roadmap */}
            <section className="rounded-2xl border border-amber-200/80 dark:border-amber-900/50 bg-amber-50/50 dark:bg-amber-950/20 p-6">
                <div className="max-w-3xl">
                    <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                        3. Minimal Version, Limitations &amp; Upcoming Roadmap
                    </h2>
                    <p className="mt-2 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                        This release is a <strong>minimal functional version</strong> focused on core model inference,
                        in-browser ABC playback, and community tune sharing.
                    </p>
                    <p className="mt-2 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                        Because the underlying Transformer is compact (only <strong>4.8M parameters</strong>), it can
                        occasionally behave unpredictably—falling into repetitive loops, producing inaccurate bar lengths,
                        or losing structural coherence on longer continuations.
                    </p>
                    <div className="mt-4">
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            Planned Features
                        </h3>
                        <ul className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm text-slate-700 dark:text-slate-300">
                            {/* <li className="flex items-start gap-2">
                                <span className="text-indigo-600 dark:text-indigo-400 font-bold">•</span>
                                <span><strong>User Accounts &amp; Authentication:</strong> Personal profiles to manage your compositions.</span>
                            </li> */}
                            {/* <li className="flex items-start gap-2">
                                <span className="text-indigo-600 dark:text-indigo-400 font-bold">•</span>
                                <span><strong>Tune Library Persistence:</strong> Save, organize, and edit generated ABC tunes in a database.</span>
                            </li> */}
                            {/* <li className="flex items-start gap-2">
                                <span className="text-indigo-600 dark:text-indigo-400 font-bold">•</span>
                                <span><strong>Community Sharing:</strong> Publish tunes with shareable links and browse public collections.</span>
                            </li> */}
                            <li className="flex items-start gap-2">
                                <span className="text-indigo-600 dark:text-indigo-400 font-bold">•</span>
                                <span><strong>Diversity:</strong> Select models pre-trained on different dataset.</span>
                            </li>
                        </ul>
                    </div>
                </div>
            </section>
        </div>
    )
}
