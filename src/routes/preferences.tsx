import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/preferences')({
    loader: () => ({ pageName: "User Preferences" }),
    component: RouteComponent,
})

function RouteComponent() {
    return (
        <div>
            <h1 className="text-3xl font-bold">User Preferences</h1>
            {Array(1).fill(0).map((_, index) =>
                <p key={index} className="mt-4 text-lg">
                    <code>Neque porro quisquam est qui dolorem ipsum quia dolor sit amet, consectetur, adipisci velit...</code>.
                </p>)}
        </div>
    )
}
