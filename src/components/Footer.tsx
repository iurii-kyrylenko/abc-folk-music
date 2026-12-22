import { GitHubIcon } from "./icons";

export function Footer() {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="border-t border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-600 dark:text-slate-400">
                    {/* Copyright & Credits */}
                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-2 gap-y-1 text-center sm:text-left">
                        <span>© {currentYear} Folk Music Generator. All rights reserved.</span>
                        <span className="hidden sm:inline text-slate-300 dark:text-slate-700">•</span>
                        <span>
                            Built with tunes from{" "}
                            <a
                                href="https://huggingface.co/datasets/sander-wood/irishman"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-medium text-slate-900 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                            >
                                sander-wood/irishman
                            </a>
                            {" "}and{" "}
                            <a
                                href="https://www.abcjs.net/"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-medium text-slate-900 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                            >
                                abcjs
                            </a>
                        </span>
                    </div>

                    {/* Contact & GitHub Links */}
                    <div className="flex items-center gap-6 shrink-0">
                        <a
                            href="mailto:yuriproject@gmail.com"
                            className="hover:text-slate-900 dark:hover:text-slate-200 transition-colors"
                        >
                            Contact
                        </a>
                        <a
                            href="https://github.com/iurii-kyrylenko/abc-folk-music"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="GitHub Repository"
                            className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-slate-200 transition-colors"
                        >
                            <GitHubIcon />
                            <span>GitHub</span>
                        </a>
                    </div>
                </div>

                {/* reCAPTCHA Attribution */}
                <p className="mt-4 pt-4 border-t border-slate-200/70 dark:border-slate-800/70 text-center text-xs text-slate-500 dark:text-slate-500">
                    This site is protected by reCAPTCHA and the Google{" "}
                    <a
                        href="https://policies.google.com/privacy"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
                    >
                        Privacy Policy
                    </a>{" "}
                    and{" "}
                    <a
                        href="https://policies.google.com/terms"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
                    >
                        Terms of Service
                    </a>{" "}
                    apply.
                </p>

            </div>
        </footer>
    );
}
