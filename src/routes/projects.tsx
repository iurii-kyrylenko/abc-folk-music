import { createFileRoute } from "@tanstack/react-router";
;
export const Route = createFileRoute('/projects')({
    loader: () => ({ pageName: "Projects" }),
    component: RouteComponent,
})

function RouteComponent() {
    return (
        <div>
            <h1 className="text-3xl font-bold">Projects</h1>
            {Array(5).fill(0).map((_, index) =>
                <p key={index} className="mt-4 text-lg">
                    <code>Sed ut convallis metus. Praesent id egestas est, elementum finibus justo. Etiam pharetra ultricies lorem et imperdiet. Integer scelerisque tempus porttitor. Quisque eleifend pharetra magna ac porttitor. Vivamus sit amet purus ipsum. Nulla facilisi. Cras quis nunc a leo vulputate suscipit. Nunc risus ante, porttitor non aliquam eu, consectetur et orci.</code>.
                </p>)}
        </div>
    )
}
