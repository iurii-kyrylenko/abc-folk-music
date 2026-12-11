import { Link } from "@tanstack/react-router";
import clsx from "clsx";
import { Severity, useNotification } from "./notifications";
import { SettingsIcon, SignOutIcon, UserIcon } from "./icons";

export function UserMenu({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
    const notify = useNotification();

    return (
        <div
            id="user-dropdown"
            className={clsx(
                "absolute right-0 mt-2 w-56 rounded-2xl bg-white dark:bg-slate-900 shadow-xl border border-slate-200 dark:border-slate-800 py-2 z-50 transform origin-top-right transition-all",
                { "hidden": !isOpen }
            )}
        >
            <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800">
                <p className="text-sm font-semibold">Jane Doe</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">jane.doe@nexus.app</p>
            </div>
            <div className="py-1">
                <Link
                    to="/profile"
                    data-nav="settings"
                    className="nav-trigger flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    onClick={onClose}
                >
                    <UserIcon className="w-4 h-4 text-slate-400" />
                    Account Profile
                </Link>
                <Link
                    to="/preferences"
                    data-nav="settings"
                    className="nav-trigger flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    onClick={onClose}
                >
                    <SettingsIcon className="w-4 h-4 text-slate-400" />
                    Preferences
                </Link>
            </div>
            <div className="border-t border-slate-100 dark:border-slate-800 pt-1">
                <button
                    id="logout-btn"
                    type="button"
                    className="w-full text-left flex items-center gap-2.5 px-4 py-2 text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors"
                    onClick={() => {
                        notify({ message: "Signed out successfully", severity: Severity.MSG });
                        onClose();
                    }}
                >
                    <SignOutIcon />
                    Sign Out
                </button>
            </div>
        </div>
    );
}
