import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/')(
    {
        loader: () => ({ pageName: "Dashboard" }),
        component: Home
    }
)

function Home() {
    return (
        <div>
            <h1 className="text-3xl font-bold">Welcome to ABC Folk Model Explorer</h1>
            {Array(5).fill(0).map((_, index) =>
                <p key={index} className="mt-4 text-lg">
                    <code>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Phasellus non hendrerit ipsum. Aenean eu neque neque. Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nam bibendum sem nec eros malesuada volutpat. Sed pellentesque volutpat ex vel euismod. Phasellus risus arcu, laoreet id odio ut, convallis feugiat libero. Mauris mauris ante, lacinia eget iaculis sodales, dignissim a orci. Nunc diam elit, accumsan quis felis a, efficitur aliquam nunc. Nulla eu nunc at risus semper efficitur.</code>
                </p>)}
        </div>
    )
}
