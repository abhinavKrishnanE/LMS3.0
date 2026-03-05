import { RoadmapForm } from "@/components/roadmap-form";

export default function DashboardPage() {
    return (
        <div className="min-h-screen bg-slate-950 p-4 md:p-8 flex flex-col justify-center relative overflow-hidden">
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-900/10 rounded-full blur-[120px] pointer-events-none" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-900/10 rounded-full blur-[120px] pointer-events-none" />

            <main className="z-10 w-full relative">
                <RoadmapForm />
            </main>
        </div>
    );
}
