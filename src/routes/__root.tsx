import {
    HeadContent,
    Scripts,
    createRootRouteWithContext,
} from "@tanstack/react-router"
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools"
import { TanStackDevtools } from "@tanstack/react-devtools"

import TanStackQueryDevtools from "../integrations/tanstack-query/devtools"

import appCss from "../styles.css?url"

import type { QueryClient } from "@tanstack/react-query"
import { RootComponent } from "#/components/RootComponent"
import { getThemeServerFn } from "#/server/theme"
import { ThemeProvider } from "#/components/theme_provider"

interface MyRouterContext {
    queryClient: QueryClient
}

export const Route = createRootRouteWithContext<MyRouterContext>()({
    head: () => ({
        meta: [
            {
                charSet: "utf-8",
            },
            {
                name: "viewport",
                content: "width=device-width, initial-scale=1",
            },
            {
                title: "ABC Folk Model Explorer",
            },
        ],
        links: [
            {
                rel: "stylesheet",
                href: appCss,
            },
        ],
    }),
    shellComponent: RootDocument,
    loader: async () => ({ theme: await getThemeServerFn() }),
})

function RootDocument() {
    const { theme } = Route.useLoaderData();

    return (
        <html className={theme} lang="en">
            <head>
                <HeadContent />
            </head>
            <body className="bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 font-sans antialiased transition-colors duration-200 selection:bg-primary-500 selection:text-white">
                <ThemeProvider theme={theme}>
                    <RootComponent />
                </ThemeProvider>
        
                <TanStackDevtools
                    config={{
                        position: "bottom-right",
                    }}
                    plugins={[
                        {
                            name: "Tanstack Router",
                            render: <TanStackRouterDevtoolsPanel />,
                        },
                        TanStackQueryDevtools,
                    ]}
                />
                <Scripts />
            </body>
        </html>
    )
}
