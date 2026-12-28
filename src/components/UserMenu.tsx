import { Link, useRouteContext, useRouter } from "@tanstack/react-router";
import clsx from "clsx";
import { Severity, useNotification } from "./notifications";
import { AddUserIcon, SettingsIcon, SignInIcon, SignOutIcon, UserIcon } from "./icons";
import { logoutFn } from "#/server/users";

export function UserMenu({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
    const notify = useNotification();
    const router = useRouter();
    const { user } = useRouteContext({ strict: false });

    const handleLogout = async () => {
        await logoutFn();
        await router.invalidate();
        router.navigate({ to: "/" });
        notify({ message: "You were logged out", severity: Severity.MSG });
        onClose();
    };

    return (
        <div
            id="user-dropdown"
            className={clsx(
                "absolute right-0 mt-2 w-56 rounded-2xl bg-white dark:bg-slate-900 shadow-xl border border-slate-200 dark:border-slate-800 py-2 z-50 transform origin-top-right transition-all",
                { "hidden": !isOpen }
            )}
        >
            {user && <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800">
                <p className="text-sm font-semibold">{user.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user.email}</p>
            </div>}
            <div className="py-1">
                {user && <>
                    {false && <>
                        <Link
                            to="/profile"
                            data-nav="profile"
                            className="nav-trigger flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            onClick={onClose}
                        >
                            <UserIcon className="w-4 h-4 text-slate-400" />
                            Account Profile
                        </Link>
                        <Link
                            to="/preferences"
                            data-nav="preferences"
                            className="nav-trigger flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            onClick={onClose}
                        >
                            <SettingsIcon className="w-4 h-4 text-slate-400" />
                            Preferences
                        </Link></>}
                    <button
                        id="logout-btn"
                        type="button"
                        className="w-full text-left flex items-center gap-2.5 px-4 py-2 text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors"
                        onClick={handleLogout}
                    >
                        <SignOutIcon />
                        Sign Out
                    </button>
                </>}
                {!user && <>
                    <Link
                        to="/login"
                        data-nav="login"
                        className="nav-trigger flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        onClick={onClose}
                    >
                        <SignInIcon className="w-4 h-4 text-slate-400" />
                        Login
                    </Link>
                    <Link
                        to="/register"
                        data-nav="register"
                        className="nav-trigger flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        onClick={onClose}
                    >
                        <AddUserIcon className="w-4 h-4 text-slate-400" />
                        Register
                    </Link>
                </>}
            </div>
        </div>
    );
}
