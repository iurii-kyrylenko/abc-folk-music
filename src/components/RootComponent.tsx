import { Outlet } from "@tanstack/react-router";
import { Appbar } from "./Appbar";
import { Drawer } from "./Drawer";
import { useState } from "react";
import { NotificationSink } from "./notifications";

export function RootComponent() {
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

    const handleDrawerOpen = () => setIsDrawerOpen(true);
    const handleDrawerClose = () => setIsDrawerOpen(false);

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
        if (e.key === "Escape" && isDrawerOpen) {
            setIsDrawerOpen(false)
        }
    };

    const handleUserMenuToggle = () => setIsUserMenuOpen(!isUserMenuOpen);
    const handleUserMenuClose = () => setIsUserMenuOpen(false);

    return (
        <div
            id="app"
            className={`min-h-screen flex flex-col ${isDrawerOpen ? 'overflow-hidden' : ''}`}
            onKeyDown={handleKeyDown}
        >

            <Appbar
                isDrawerOpen={isDrawerOpen}
                isUserMenuOpen={isUserMenuOpen}
                onDrawerOpen={handleDrawerOpen}
                onUserMenuToggle={handleUserMenuToggle}
                onUserMenuClose={handleUserMenuClose}
            />

            <Drawer isOpen={isDrawerOpen} onClose={handleDrawerClose} />

            {/* Main content */}
            <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
                <div id="main-content" className="space-y-6 transition-opacity duration-200">
                    <Outlet />
                </div>
            </main>

            <NotificationSink />
        </div>
    );
}
