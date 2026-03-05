"use client";

import { useState, useRef, useEffect } from "react";
import { useUser, UserButton } from "@clerk/nextjs";
import { generateRoadmap } from "@/app/actions/generateRoadmap";
import { generateCourse } from "@/app/actions/generateCourse";
import { CourseViewer } from "@/components/course-viewer";
import { useAssistant } from "@/contexts/AssistantContext";
import ReactMarkdown from "react-markdown";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Loader2, Sparkles, BookOpen, Download, PlayCircle, ArrowLeft } from "lucide-react";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";

export function RoadmapForm() {
    const { user, isLoaded } = useUser();
    const { setRoadmap: setAssistantRoadmap, setCourseData } = useAssistant();
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    const [courseName, setCourseName] = useState("");
    const [level, setLevel] = useState("Beginner");
    const [hoursPerDay, setHoursPerDay] = useState("");

    const [isLoading, setIsLoading] = useState(false);
    const [roadmap, setRoadmap] = useState<string | null>(null);

    const [isDownloading, setIsDownloading] = useState(false);
    const pdfRef = useRef<HTMLDivElement>(null);

    const [isGeneratingCourse, setIsGeneratingCourse] = useState(false);
    const [courseContent, setCourseContent] = useState<string | null>(null);

    const handleGenerateCourse = async () => {
        if (!roadmap) return;
        setIsGeneratingCourse(true);
        try {
            const result = await generateCourse(roadmap);
            setCourseContent(result || "Failed to generate course content.");
            setCourseData(result);
        } catch (error) {
            console.error(error);
            alert("Failed to generate course.");
        } finally {
            setIsGeneratingCourse(false);
        }
    };

    const handleDownloadPdf = async () => {
        if (!pdfRef.current) return;
        setIsDownloading(true);
        try {
            const canvas = await html2canvas(pdfRef.current, { scale: 2 } as any);
            const imgData = canvas.toDataURL("image/png");
            const pdf = new jsPDF("p", "mm", "a4");
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

            pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
            pdf.save(`${courseName.replace(/\s+/g, '_')}_Roadmap.pdf`);
        } catch (error) {
            console.error("Error generating PDF:", error);
            alert("Failed to download PDF.");
        } finally {
            setIsDownloading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!courseName || !level || !hoursPerDay) return;

        setIsLoading(true);
        try {
            const result = await generateRoadmap(courseName, level, hoursPerDay);
            setRoadmap(result || "Failed to generate roadmap.");
            setAssistantRoadmap(result || null);
        } catch (error) {
            console.error(error);
            alert("Failed to generate roadmap.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleReset = () => {
        setRoadmap(null);
        setAssistantRoadmap(null);
        setCourseData(null);
        setCourseName("");
        setLevel("Beginner");
        setHoursPerDay("");
    };

    if (!isMounted || !isLoaded) {
        return (
            <div className="w-full max-w-2xl mx-auto flex items-center justify-center min-h-[400px]">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        );
    }

    if (courseContent) {
        return (
            <div className="w-full max-w-5xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-purple-600/20 rounded-lg">
                            <Sparkles className="w-6 h-6 text-purple-400" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-slate-100">{courseName} Course</h2>
                            <p className="text-slate-400 text-sm">Interactive Course Material</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <Button onClick={() => setCourseContent(null)} variant="outline" className="border-slate-700 hover:bg-slate-800 hover:text-white">
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Back to Roadmap
                        </Button>
                        <UserButton />
                    </div>
                </div>

                <CourseViewer courseContentJson={courseContent} />
            </div>
        );
    }

    if (roadmap) {
        return (
            <div className="w-full max-w-5xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-600/20 rounded-lg">
                            <BookOpen className="w-6 h-6 text-blue-400" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-slate-100">{courseName} Roadmap</h2>
                            <p className="text-slate-400 text-sm">Level: {level} • {hoursPerDay}h/day</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <Button
                            onClick={handleDownloadPdf}
                            disabled={isDownloading}
                            variant="outline"
                            className="bg-slate-900 border-blue-500/50 text-blue-400 hover:bg-blue-900/20 hover:text-blue-300 transition-colors"
                        >
                            {isDownloading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Download className="w-4 h-4 mr-2" />}
                            Download PDF
                        </Button>
                        <Button onClick={handleReset} variant="outline" className="border-slate-700 hover:bg-slate-800 hover:text-white">
                            Generate New
                        </Button>
                        <UserButton />
                    </div>
                </div>

                <div className="flex justify-center pb-2">
                    <Button
                        size="lg"
                        onClick={handleGenerateCourse}
                        disabled={isGeneratingCourse}
                        className="bg-purple-600 hover:bg-purple-700 text-white font-semibold px-8 shadow-lg shadow-purple-600/20"
                    >
                        {isGeneratingCourse ? (
                            <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Cooking Course...</>
                        ) : (
                            <><PlayCircle className="w-5 h-5 mr-2" /> Start Course</>
                        )}
                    </Button>
                </div>

                <Card className="bg-slate-900 border-slate-800" ref={pdfRef}>
                    <CardContent className="p-6 md:p-10 prose prose-invert prose-blue max-w-none prose-headings:text-slate-200 prose-a:text-blue-400">
                        <ReactMarkdown>{roadmap}</ReactMarkdown>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="w-full max-w-2xl mx-auto animate-in zoom-in-95 fade-in duration-500">
            <div className="absolute top-4 right-4 sm:top-8 sm:right-8">
                <UserButton />
            </div>

            <Card className="bg-slate-900/50 backdrop-blur-xl border-slate-800 shadow-2xl">
                <CardHeader className="text-center pb-8">
                    <div className="mx-auto w-12 h-12 bg-blue-600/20 rounded-full flex items-center justify-center mb-4">
                        <Sparkles className="w-6 h-6 text-blue-400" />
                    </div>
                    <CardTitle className="text-3xl font-bold text-slate-100 mb-2">
                        Welcome, {user?.firstName || 'Learner'}!
                    </CardTitle>
                    <CardDescription className="text-slate-400 text-base">
                        Tell us your goals and we'll craft the perfect learning roadmap.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-8">
                        <div className="space-y-3">
                            <Label htmlFor="courseName" className="text-slate-300">
                                1. Which course or skill do you prefer to learn?
                            </Label>
                            <Input
                                id="courseName"
                                placeholder="e.g. React.js, Python Data Science, Guitar"
                                className="bg-slate-950 border-slate-800 text-slate-100 focus-visible:ring-blue-500 h-12"
                                value={courseName}
                                onChange={(e) => setCourseName(e.target.value)}
                                required
                            />
                        </div>

                        <div className="space-y-3">
                            <Label className="text-slate-300">
                                2. What is your current level?
                            </Label>
                            <RadioGroup value={level} onValueChange={setLevel} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                {["Beginner", "Intermediate", "Advanced"].map((l) => (
                                    <div key={l}>
                                        <RadioGroupItem value={l} id={l} className="peer sr-only" />
                                        <Label
                                            htmlFor={l}
                                            className="flex flex-col items-center justify-between rounded-md border-2 border-slate-800 bg-slate-950 p-4 hover:bg-slate-800 hover:text-slate-100 peer-data-[state=checked]:border-blue-500 peer-data-[state=checked]:text-blue-400 cursor-pointer transition-all"
                                        >
                                            {l}
                                        </Label>
                                    </div>
                                ))}
                            </RadioGroup>
                        </div>

                        <div className="space-y-3">
                            <Label htmlFor="hours" className="text-slate-300">
                                3. How many hours per day can you spend?
                            </Label>
                            <Input
                                id="hours"
                                type="number"
                                min="1"
                                max="24"
                                placeholder="e.g. 2"
                                className="bg-slate-950 border-slate-800 text-slate-100 focus-visible:ring-blue-500 h-12"
                                value={hoursPerDay}
                                onChange={(e) => setHoursPerDay(e.target.value)}
                                required
                            />
                        </div>

                        <Button
                            type="submit"
                            disabled={isLoading || !courseName || !hoursPerDay}
                            className="w-full h-12 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium transition-colors"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                    Crafting your roadmap...
                                </>
                            ) : (
                                "Generate Roadmap"
                            )}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
