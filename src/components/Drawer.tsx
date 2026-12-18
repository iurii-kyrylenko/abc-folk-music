import type { ReactNode } from "react";
import { Link, type LinkComponentProps } from "@tanstack/react-router";
import clsx from "clsx";
import { useDismiss } from "./useDismiss";
import {
    AnalyticsIcon,
    BrandIcon,
    CloseIcon,
    DashboardIcon,
    ProjectsIcon,
    SettingsIcon,
    TeamIcon,
} from "./icons";

type DrawerNavItemProps = LinkComponentProps & {
    dataNav?: string;
    children: ReactNode;
    onClose: () => void;
};

/**
 * Example with typed params or search if needed later:
 * <DrawerNavItem to="/projects/$projectId" params={{ projectId: "123" }} onClose={onClose}>
 */
function DrawerNavItem({ dataNav, children, onClose, ...linkProps }: DrawerNavItemProps) {
    return (
        <Link
            {...linkProps}
            type="button"
            data-nav={dataNav}
            className="drawer-link w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium"
            activeProps={{
                className: "transition-all bg-primary-50 dark:bg-primary-500/10 text-primary-600 dark:text-primary-400",
            }}
            inactiveProps={{
                className: "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all",
            }}
            onClick={(e) => {
                linkProps.onClick?.(e);
                onClose();
            }}
        >
            {children}
        </Link>
    );
}

export function Drawer({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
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
                    }
                )}
                aria-hidden="true"
                onClick={onClose}
            />

            <aside
                id="nav-drawer"
                aria-label="Sidebar Navigation"
                className={clsx(
                    "fixed top-0 left-0 bottom-0 z-50 w-72 max-w-[85vw] bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 shadow-2xl transform transition-transform duration-300 ease-in-out flex flex-col",
                    { "-translate-x-full": !isOpen }
                )}
            >
                {/* Drawer Header */}
                <div className="h-16 px-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
                    <Link to="/" onClick={onClose}>
                        <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-primary-600 to-indigo-400 flex items-center justify-center text-white shadow-sm">
                                <BrandIcon />
                            </div>
                            <span className="font-bold text-lg tracking-tight">FMG</span>
                        </div>
                    </Link>

                    {/* Close Drawer Button */}
                    <button
                        id="drawer-close-btn"
                        type="button"
                        aria-label="Close navigation menu"
                        className="p-2 rounded-xl text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors"
                        onClick={onClose}
                    >
                        <CloseIcon />
                    </button>
                </div>

                {/* Drawer Navigation Links */}
                <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1.5">
                    <p className="px-3 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
                        Main Menu
                    </p>

                    <DrawerNavItem to="/" dataNav="dashboard" onClose={onClose}>
                        <DashboardIcon className="w-5 h-5 shrink-0" />
                        <span>Dashboard</span>
                    </DrawerNavItem>

                    <DrawerNavItem to="/generate" dataNav="generate" search={true} onClose={onClose}>
                        <BrandIcon className="w-5 h-5 shrink-0" />
                        <span>Generate Tune</span>
                    </DrawerNavItem>

                    <DrawerNavItem to="/play" dataNav="play" search={true} onClose={onClose}>
                        <BrandIcon className="w-5 h-5 shrink-0" />
                        <span>Play Tune</span>
                    </DrawerNavItem>

                    {false && <>
                        <DrawerNavItem to="/projects" dataNav="projects" onClose={onClose}>
                            <ProjectsIcon className="w-5 h-5 shrink-0" />
                            <span>Projects</span>
                            <span className="ml-auto text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                                12
                            </span>
                        </DrawerNavItem>

                        <DrawerNavItem to="/analytics" dataNav="analytics" onClose={onClose}>
                            <AnalyticsIcon className="w-5 h-5 shrink-0" />
                            <span>Analytics</span>
                        </DrawerNavItem>

                        <DrawerNavItem to="/team" dataNav="team" onClose={onClose}>
                            <TeamIcon className="w-5 h-5 shrink-0" />
                            <span>Team Members</span>
                        </DrawerNavItem>

                        <div className="pt-4 mt-4 border-t border-slate-200 dark:border-slate-800">
                            <p className="px-3 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
                                System
                            </p>
                            <DrawerNavItem to="/settings" dataNav="settings" onClose={onClose}>
                                <SettingsIcon className="w-5 h-5 shrink-0" />
                                <span>Settings</span>
                            </DrawerNavItem>
                        </div>
                    </>}
                </nav>

                {/* Drawer Footer */}
                <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                        <span>Version 1.0.1</span>
                        <span className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                            Operational
                        </span>
                    </div>
                </div>
            </aside>
        </>
    );
}
