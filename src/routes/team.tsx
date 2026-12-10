import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/team')({
    loader: () => ({ pageName: "Team Members" }),
    component: RouteComponent,
})

function RouteComponent() {
    return (
        <div>
            <h1 className="text-3xl font-bold">Team Members</h1>
            {Array(5).fill(0).map((_, index) =>
                <p key={index} className="mt-4 text-lg">
                    <code>Fusce ultricies, quam eget posuere bibendum, neque magna pulvinar urna, sit amet porttitor nibh ante vitae elit. Duis consequat posuere sem, eu tristique erat ullamcorper ac. Vestibulum ante ipsum primis in faucibus orci luctus et ultrices posuere cubilia curae; Proin blandit finibus metus, vel sollicitudin elit condimentum eget. Maecenas euismod, nunc non imperdiet accumsan, leo dui placerat tellus, ac interdum metus ex a lacus. Praesent auctor sodales diam vitae ultricies. Aliquam facilisis libero arcu, sit amet dignissim odio placerat eget. Morbi consectetur magna mauris, a porttitor libero ornare a.</code>.
                </p>)}
        </div>
    )
}
