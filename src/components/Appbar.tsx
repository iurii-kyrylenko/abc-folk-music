import { useRef } from "react";
import { Link, useMatches, useRouteContext } from "@tanstack/react-router";
import { ThemeSwitcher } from "./ThemeSwitcher";
import { UserMenu } from "./UserMenu";
import { useDismiss } from "./useDismiss";
import { BrandIcon, ChevronDownIcon, MenuIcon, UserIcon } from "./icons";
import { getEmailInitials } from "#/utils";

export function Appbar({ isDrawerOpen, isUserMenuOpen, onDrawerOpen, onUserMenuToggle, onUserMenuClose }:
    { isDrawerOpen: boolean, isUserMenuOpen: boolean, onDrawerOpen: () => void, onUserMenuToggle: () => void, onUserMenuClose: () => void }) {
    interface PageInfo {
        pageName?: string;
    }

    const matches = useMatches();
    const { pageName } = matches[matches.length - 1].loaderData as PageInfo ?? {};
    const userMenuContainerRef = useRef<HTMLDivElement>(null);

    useDismiss({
        isOpen: isUserMenuOpen,
        onDismiss: onUserMenuClose,
        ref: userMenuContainerRef,
    });

    const { user } = useRouteContext({ strict: false });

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
                        <MenuIcon />
                    </button>

                    {/* Brand Logo */}
                    <Link
                        to="/"
                        data-nav="dashboard"
                        className="nav-trigger flex items-center gap-2.5 shrink-0 group focus:outline-none"
                    >
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary-600 to-indigo-400 flex items-center justify-center text-white shadow-sm group-hover:shadow-md transition-all">
                            <BrandIcon />
                        </div>
                        <span className="font-bold text-lg tracking-tight hidden sm:inline-block">FMG</span>
                    </Link>

                    {/* Vertical Divider */}
                    <div className="h-6 w-px bg-slate-200 dark:bg-slate-700 hidden sm:block"></div>

                    {/* Dynamic Context Title */}
                    <h1 id="context-title" className="text-base sm:text-lg font-semibold text-slate-800 dark:text-slate-100 truncate">
                        {pageName}
                    </h1>
                </div>

                {/* Right Section: Theme Switcher & User Profile Dropdown */}
                <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                    <ThemeSwitcher />

                    {true && <div ref={userMenuContainerRef} className="relative">
                        {/* User Profile Button */}
                        <button
                            id="user-menu-btn"
                            type="button"
                            aria-label="User menu"
                            aria-expanded={isUserMenuOpen}
                            className="flex items-center gap-2.5 p-1.5 pr-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent hover:border-slate-200 dark:hover:border-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
                            onClick={onUserMenuToggle}
                        >
                            {user && <>
                            <img
                                src={`https://placehold.co/100x100/4f46e5/ffffff?text=${getEmailInitials(user.email)}`}
                                alt="User Avatar"
                                className="w-8 h-8 rounded-lg object-cover shadow-sm" />
                            <span className="text-sm font-medium hidden md:inline-block">{user.name}</span>
                            </>}
                            {!user && <UserIcon className="w-5 h-5 text-slate-400" />}
                            <ChevronDownIcon className="w-4 h-4 text-slate-400 hidden sm:block" />
                        </button>

                        <UserMenu isOpen={isUserMenuOpen} onClose={onUserMenuClose} />
                    </div>}
                </div>
            </div>
        </header>
    );
}
