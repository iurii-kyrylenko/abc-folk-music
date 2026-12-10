import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/analytics')({
    loader: () => ({ pageName: "Analitics" }),
    component: RouteComponent,
})

function RouteComponent() {
    return (
        <div>
            <h1 className="text-3xl font-bold">Analitics</h1>
            {Array(5).fill(0).map((_, index) =>
                <p key={index} className="mt-4 text-lg">
                    <code>Ut maximus, sapien ac consequat sollicitudin, tellus dui rhoncus libero, et interdum diam metus sed arcu. Morbi feugiat augue nisi, sed suscipit eros mollis sed. Nunc feugiat varius urna, eget feugiat ante blandit ac. Vivamus enim ex, blandit vel mi id, pharetra rhoncus mauris. Suspendisse potenti. Sed ut ligula tincidunt justo malesuada facilisis. Phasellus ornare nibh vel sem euismod, vitae euismod sem aliquet. Nullam a lacus sed libero gravida volutpat. Etiam quis feugiat dolor. Nunc enim ipsum, vestibulum id molestie et, pellentesque non diam. Praesent vitae lacus odio. Interdum et malesuada fames ac ante ipsum primis in faucibus. Pellentesque habitant morbi tristique senectus et netus et malesuada fames ac turpis egestas. Morbi et neque tincidunt diam dictum volutpat at volutpat eros. In posuere dolor et nunc tincidunt, in egestas sapien ultricies. Sed sit amet laoreet odio.</code>.
                </p>)}
        </div>
    )
}
