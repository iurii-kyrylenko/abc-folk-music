import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/register')({
	loader: () => ({ pageName: "Register" }),
	component: RouteComponent,
})

function RouteComponent() {
	return (
		<div>
			<h1 className="text-3xl font-bold">Sign Up</h1>
			<p className="mt-4 text-lg">
				<code>Not Implemented</code>
			</p>
		</div>
	)
}
