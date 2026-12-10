import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/profile')({
    loader: () => ({ pageName: "Account Profile" }),
    component: RouteComponent,
})

function RouteComponent() {
    return (
        <div>
            <h1 className="text-3xl font-bold">Account Profile</h1>
            {Array(1).fill(0).map((_, index) =>
                <p key={index} className="mt-4 text-lg">
                    <code>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Cras lacus neque, ultrices ut risus id, pretium commodo metus. Aliquam ultricies.</code>.
                </p>)}
        </div>
    )
}
