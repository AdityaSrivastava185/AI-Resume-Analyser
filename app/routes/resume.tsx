import {Link, useNavigate, useParams} from "react-router";
import {useEffect, useState} from "react";
import {usePuterStore} from "~/lib/puter";
import Summary from "~/components/Summary";
import ATS from "~/components/ATS";
import Details from "~/components/Details";

export const meta = () => ([
    { title: 'Resumind | Review ' },
    { name: 'description', content: 'Detailed overview of your resume' },
])

const Resume = () => {
    const { auth, isLoading, fs, kv } = usePuterStore();
    const { id } = useParams();
    const [imageUrl, setImageUrl] = useState('');
    const [resumeUrl, setResumeUrl] = useState('');
    const [feedback, setFeedback] = useState<Feedback | null>(null);
    const navigate = useNavigate();

    useEffect(() => {
        if(!isLoading && !auth.isAuthenticated) navigate(`/auth?next=/resume/${id}`);
    }, [isLoading])

    useEffect(() => {
        const loadResume = async () => {
            const resume = await kv.get(`resume:${id}`);

            if(!resume) return;

            const data = JSON.parse(resume);

            const resumeBlob = await fs.read(data.resumePath);
            if(!resumeBlob) return;

            const pdfBlob = new Blob([resumeBlob], { type: 'application/pdf' });
            const resumeUrl = URL.createObjectURL(pdfBlob);
            setResumeUrl(resumeUrl);

            const imageBlob = await fs.read(data.imagePath);
            if(!imageBlob) return;
            const imageUrl = URL.createObjectURL(imageBlob);
            setImageUrl(imageUrl);

            setFeedback(data.feedback);
            console.log({resumeUrl, imageUrl, feedback: data.feedback });
        }

        loadResume();
    }, [id]);

    return (
        <main className="min-h-screen bg-background text-foreground">
            <nav className="sticky top-0 z-10 flex items-center border-b border-border bg-background/80 px-6 py-3 backdrop-blur">
                <Link
                    to="/"
                    className="inline-flex items-center gap-2 rounded-md text-sm font-medium text-foreground transition-colors hover:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                >
                    <img src="/icons/back.svg" alt="logo" className="w-2.5 h-2.5" />
                    <span>Back to Homepage</span>
                </Link>
            </nav>
            <div className="flex flex-row w-full max-lg:flex-col-reverse">
                <section className="flex w-full lg:w-1/2 h-[100vh] lg:sticky lg:top-14 items-center justify-center border-border p-6 max-lg:p-4 max-lg:h-auto bg-sidebar/40">
                    {imageUrl && resumeUrl && (
                        <div className="animate-in fade-in duration-1000 rounded-xl border border-border bg-card p-2 h-[90%] max-lg:h-[60vh] w-fit shadow-sm">
                            <a href={resumeUrl} target="_blank" rel="noopener noreferrer">
                                <img
                                    src={imageUrl}
                                    className="w-full h-full object-contain rounded-lg"
                                    title="resume"
                                />
                            </a>
                        </div>
                    )}
                </section>
                <section className="flex-1 px-6 md:px-12 py-10">
                    <h2 className="text-4xl font-bold tracking-tight">Resume Review</h2>
                    {feedback ? (
                        <div className="flex flex-col gap-8 mt-8 animate-in fade-in duration-1000">
                            <Summary feedback={feedback} />
                            <ATS score={feedback.ATS.score || 0} suggestions={feedback.ATS.tips || []} />
                            <Details feedback={feedback} />
                        </div>
                    ) : (
                        <></>
                    )}
                </section>
            </div>
        </main>
    )
}
export default Resume