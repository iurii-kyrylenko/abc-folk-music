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
import { ThemeProvider } from "#/components/theme-provider"
import z from "zod"
import { getCurrentUserFn } from "#/server/users"

interface MyRouterContext {
    queryClient: QueryClient
}

const searchParamsSchema = z.object({
    abc_notation: z.string().optional(),
    generate_input: z
        .object({
            prompt: z.string(),
            max_new_tokens: z.number().optional(),
            temperature: z.number().optional(),
            top_k: z.number().optional(),
            seed: z.string().optional(),
        })
        .optional(),
});

export const Route = createRootRouteWithContext<MyRouterContext>()({
    validateSearch: searchParamsSchema,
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
                title: "Folk Music Generator",
            },
        ],
        links: [
            {
                rel: "stylesheet",
                href: appCss,
            },
            { rel: "icon", href: "/favicon.ico", sizes: "any" },
            { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
            { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
        ],
    }),
    shellComponent: RootDocument,
    beforeLoad: async () => ({ user: await getCurrentUserFn() }),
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
