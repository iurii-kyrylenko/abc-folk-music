import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/settings')({
    loader: () => ({ pageName: "Settings" }),
    component: RouteComponent,
})

function RouteComponent() {
    return (
        <div>
            <h1 className="text-3xl font-bold">Settings</h1>
            {Array(5).fill(0).map((_, index) =>
                <p key={index} className="mt-4 text-lg">
                    <code>Nunc tristique mattis lorem, ac convallis dui eleifend sed. Pellentesque habitant morbi tristique senectus et netus et malesuada fames ac turpis egestas. Fusce commodo lectus ex, eu volutpat ex consectetur vitae. In non magna velit. Phasellus tellus urna, hendrerit eu convallis at, semper vitae nunc. Aliquam in ultricies mauris. Nullam porttitor ex vel maximus vulputate.</code>.
                </p>)}
        </div>
    )
}
