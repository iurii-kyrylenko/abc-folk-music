import { ThemeSwitcher } from "./ThemeSwitcher";

export function Appbar({ isDrawerOpen, onDrawerOpen }: { isDrawerOpen: boolean, onDrawerOpen: () => void }) {
    return (
        <header className="sticky top-0 z-30 h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors duration-200">
            <div className="h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">

                {/* Left Section: Drawer Toggle, Brand Logo & Dynamic Context Title */}
                <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                    {/* Menu Drawer Open Button */}
                    <button
                        id="drawer-open-btn"
                        type="button"
                        aria-label="Open navigation menu"
                        aria-expanded={isDrawerOpen}
                        aria-controls="nav-drawer"
                        className="p-2.5 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors"
                        onClick={onDrawerOpen}
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16"></path>
                        </svg>
                    </button>

                    {/* Brand Logo */}
                    <a href="#dashboard" data-nav="dashboard" className="nav-trigger flex items-center gap-2.5 shrink-0 group focus:outline-none">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary-600 to-indigo-400 flex items-center justify-center text-white shadow-sm group-hover:shadow-md transition-all">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
                            </svg>
                        </div>
                        <span className="font-bold text-lg tracking-tight hidden sm:inline-block">ABC Folk Model</span>
                    </a>

                    {/* Vertical Divider */}
                    <div className="h-6 w-px bg-slate-200 dark:bg-slate-700 hidden sm:block"></div>

                    {/* Dynamic Context Title */}
                    <h1 id="context-title" className="text-base sm:text-lg font-semibold text-slate-800 dark:text-slate-100 truncate">
                        Dashboard
                    </h1>
                </div>

                {/* Right Section: Theme Switcher & User Profile Dropdown */}
                <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                    <ThemeSwitcher />

                    {/* User Profile Button & Dropdown Container */}
                    <div className="relative">
                        <button
                            id="user-menu-btn"
                            type="button"
                            aria-label="User menu"
                            aria-expanded="false"
                            className="flex items-center gap-2.5 p-1.5 pr-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent hover:border-slate-200 dark:hover:border-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all">
                            <img
                                src="https://placehold.co/100x100/4f46e5/ffffff?text=JD"
                                alt="User Avatar"
                                className="w-8 h-8 rounded-lg object-cover shadow-sm" />
                            <span className="text-sm font-medium hidden md:inline-block">Jane Doe</span>
                            <svg className="w-4 h-4 text-slate-400 hidden sm:block" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7"></path>
                            </svg>
                        </button>

                        {/* User Profile Dropdown Menu */}
                        <div
                            id="user-dropdown"
                            className="hidden absolute right-0 mt-2 w-56 rounded-2xl bg-white dark:bg-slate-900 shadow-xl border border-slate-200 dark:border-slate-800 py-2 z-50 transform origin-top-right transition-all">
                            <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800">
                                <p className="text-sm font-semibold">Jane Doe</p>
                                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">jane.doe@nexus.app</p>
                            </div>
                            <div className="py-1">
                                <a href="#settings" data-nav="settings" className="nav-trigger flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                                    <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                                    </svg>
                                    Account Profile
                                </a>
                                <a href="#settings" data-nav="settings" className="nav-trigger flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                                    <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                                    </svg>
                                    Preferences
                                </a>
                            </div>
                            <div className="border-t border-slate-100 dark:border-slate-800 pt-1">
                                <button id="logout-btn" type="button" className="w-full text-left flex items-center gap-2.5 px-4 py-2 text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path>
                                    </svg>
                                    Sign Out
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
}