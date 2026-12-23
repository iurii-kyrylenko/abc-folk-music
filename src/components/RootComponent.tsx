import { Outlet } from "@tanstack/react-router";
import { Appbar } from "./Appbar";
import { Drawer } from "./Drawer";
import { useCallback, useState } from "react";
import { NotificationSink } from "./notifications";
import { Footer } from "./Footer";
import { GoogleReCaptchaProvider } from "react-google-recaptcha-v3";
import { PushButton } from "./PushButton";

export function RootComponent() {
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

    const handleDrawerOpen = useCallback(() => setIsDrawerOpen(true), []);
    const handleDrawerClose = useCallback(() => setIsDrawerOpen(false), []);

    const handleUserMenuToggle = useCallback(() => setIsUserMenuOpen((prev) => !prev), []);
    const handleUserMenuClose = useCallback(() => setIsUserMenuOpen(false), []);

    return (
        <div
            id="app"
            className={`min-h-screen flex flex-col ${isDrawerOpen ? 'overflow-hidden' : ''}`}
        >
            <Appbar
                isDrawerOpen={isDrawerOpen}
                isUserMenuOpen={isUserMenuOpen}
                onDrawerOpen={handleDrawerOpen}
                onUserMenuToggle={handleUserMenuToggle}
                onUserMenuClose={handleUserMenuClose}
            />

            <PushButton />

            <Drawer isOpen={isDrawerOpen} onClose={handleDrawerClose} />

            {/* Main content */}
            <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
                <div id="main-content" className="space-y-6 transition-opacity duration-200">
                    <GoogleReCaptchaProvider reCaptchaKey={import.meta.env.VITE_RECAPTCHA_SITE_KEY}>
                        <Outlet />
                    </GoogleReCaptchaProvider>
                </div>
            </main>

            <Footer />

            <NotificationSink />
        </div>
    );
}
