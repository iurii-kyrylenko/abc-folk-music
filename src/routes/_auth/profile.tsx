import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_auth/profile')({
    loader: () => ({ pageName: "Account Profile" }),
    component: RouteComponent,
})

function RouteComponent() {
    return (
        <div>
            <h1 className="text-3xl font-bold">Account Profile</h1>
			<p className="mt-4 text-lg">
				<code>Not Implemented</code>
			</p>
        </div>
    )
}
