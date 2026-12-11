import { Link } from "@tanstack/react-router";
import clsx from "clsx";
import { useDismiss } from "./useDismiss";

export function Drawer({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
    useDismiss({
        isOpen,
        onDismiss: onClose,
    });

    return (
        <>
            <div
                id="drawer-backdrop"
                className={clsx(
                    "fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm transition-opacity duration-300 ease-in-out",
                    {
                        "opacity-0 pointer-events-none": !isOpen,
                        "": isOpen,
                    }
                )}
                aria-hidden="true"
                onClick={onClose}
            />

            <aside
                id="nav-drawer"
                aria-label="Sidebar Navigation"
                className={`fixed top-0 left-0 bottom-0 z-50 w-72 max-w-[85vw] bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 shadow-2xl transform ${isOpen ? '' : '-translate-x-full'} transition-transform duration-300 ease-in-out flex flex-col`}>

                {/* Drawer Header */}
                <div className="h-16 px-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
                    <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-primary-600 to-indigo-400 flex items-center justify-center text-white shadow-sm">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
                            </svg>
                        </div>
                        <span className="font-bold text-lg tracking-tight">FMG</span>
                    </div>

                    {/* Close Drawer Button */}
                    <button
                        id="drawer-close-btn"
                        type="button"
                        aria-label="Close navigation menu"
                        className="p-2 rounded-xl text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors"
                        onClick={onClose}
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"></path>
                        </svg>
                    </button>
                </div>

                {/* Drawer Navigation Links */}
                <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1.5">
                    <p className="px-3 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
                        Main Menu
                    </p>

                    <Link
                        to="/"
                        type="button"
                        data-nav="dashboard"
                        className="drawer-link w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium"
                        activeProps={{ className: "transition-all bg-primary-50 dark:bg-primary-500/10 text-primary-600 dark:text-primary-400" }}
                        inactiveProps={{ className: "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all" }}
                        onClick={onClose}
                    >
                        <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path>
                        </svg>
                        <span>Dashboard</span>
                    </Link>

                    <Link
                        to={"/projects"}
                        type="button"
                        data-nav="projects"
                        className="drawer-link w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium"
                        activeProps={{ className: "transition-all bg-primary-50 dark:bg-primary-500/10 text-primary-600 dark:text-primary-400" }}
                        inactiveProps={{ className: "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all" }}
                        onClick={onClose}
                    >
                        <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"></path>
                        </svg>
                        <span>Projects</span>
                        <span className="ml-auto text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">12</span>
                    </Link>

                    <Link
                        to={"/analytics"}
                        type="button"
                        data-nav="analytics"
                        className="drawer-link w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium"
                        activeProps={{ className: "transition-all bg-primary-50 dark:bg-primary-500/10 text-primary-600 dark:text-primary-400" }}
                        inactiveProps={{ className: "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all" }}
                        onClick={onClose}
                    >
                        <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
                        </svg>
                        <span>Analytics</span>
                    </Link>

                    <Link
                        to="/team"
                        type="button"
                        data-nav="team"
                        className="drawer-link w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium"
                        activeProps={{ className: "transition-all bg-primary-50 dark:bg-primary-500/10 text-primary-600 dark:text-primary-400" }}
                        inactiveProps={{ className: "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all" }}
                        onClick={onClose}
                    >
                        <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path>
                        </svg>
                        <span>Team Members</span>
                    </Link>

                    <div className="pt-4 mt-4 border-t border-slate-200 dark:border-slate-800">
                        <p className="px-3 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
                            System
                        </p>
                        <Link
                            to="/settings"
                            type="button"
                            data-nav="settings"
                            className="drawer-link w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium"
                            activeProps={{ className: "transition-all bg-primary-50 dark:bg-primary-500/10 text-primary-600 dark:text-primary-400" }}
                            inactiveProps={{ className: "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all" }}
                            onClick={onClose}
                        >
                            <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                            </svg>
                            <span>Settings</span>
                        </Link>
                    </div>
                </nav>

                {/* Drawer Footer */}
                <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                        <span>Version 2.4.0</span>
                        <span className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                            Operational
                        </span>
                    </div>
                </div>
            </aside>
        </>
    )
}
