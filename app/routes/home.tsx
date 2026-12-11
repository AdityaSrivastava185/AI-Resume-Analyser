import Navbar from "~/components/Navbar";
import type { Route } from "./+types/home";
import { resumes } from "~/constants";
import ResumeCard from "~/components/ResumeCard";
import { Link, useLocation } from "react-router";
import { useEffect, useState, type FormEvent } from "react";
import FileUploader from "~/components/FileUploader";
import { usePuterStore } from "~/lib/puter";
import { useNavigate } from "react-router";
import { convertPdfToImage } from "~/lib/pdf2img";
import { generateUUID } from "~/lib/utils";
import { prepareInstructions } from "~/constants";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Analyse my resume" },
    {
      name: "description",
      content:
        "Smart suggestion and analysis of resume based on your dream job",
    },
  ];
}

const parseFeedbackResponse = (text: string) => {
  const trimmedText = text.trim();
  const fencedJsonMatch = trimmedText.match(
    /^```(?:json)?\s*([\s\S]*?)\s*```$/i,
  );
  const jsonText = fencedJsonMatch?.[1]?.trim() ?? trimmedText;

  try {
    return JSON.parse(jsonText);
  } catch {
    const firstBrace = jsonText.indexOf("{");
    const lastBrace = jsonText.lastIndexOf("}");

    if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
      throw new Error("AI response did not contain valid JSON");
    }

    return JSON.parse(jsonText.slice(firstBrace, lastBrace + 1));
  }
};

export default function Home() {
  // const { auth } = usePuterStore();
  // const navigate = useNavigate();
  const { auth, isLoading, fs, ai, kv } = usePuterStore();
  const navigate = useNavigate();
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusText, setStatusText] = useState("");
  const [file, setFile] = useState<File | null>(null);

  useEffect(() => {
    if (!auth.isAuthenticated) navigate("/auth?next=/");
  }, [auth.isAuthenticated]);

  const handleFileSelect = (file: File | null) => {
    setFile(file);
  };

  const handleAnalyze = async ({
    companyName,
    jobTitle,
    jobDescription,
    file,
  }: {
    companyName: string;
    jobTitle: string;
    jobDescription: string;
    file: File;
  }) => {
    setIsProcessing(true);

    setStatusText("Uploading the file...");
    const uploadedFile = await fs.upload([file]);
    if (!uploadedFile) return setStatusText("Error: Failed to upload file");

    setStatusText("Converting to image...");
    const imageFile = await convertPdfToImage(file);
    if (!imageFile.file)
      return setStatusText(
        `Error: ${imageFile.error || "Failed to convert PDF to image"}`,
      );

    setStatusText("Uploading the image...");
    const uploadedImage = await fs.upload([imageFile.file]);
    if (!uploadedImage) return setStatusText("Error: Failed to upload image");

    setStatusText("Preparing data...");
    const uuid = generateUUID();
    const data = {
      id: uuid,
      resumePath: uploadedFile.path,
      imagePath: uploadedImage.path,
      companyName,
      jobTitle,
      jobDescription,
      feedback: "",
    };
    await kv.set(`resume:${uuid}`, JSON.stringify(data));

    setStatusText("Analyzing...");

    const feedback = await ai.feedback(
      uploadedFile.path,
      prepareInstructions({ jobTitle, jobDescription }),
    );
    if (!feedback) return setStatusText("Error: Failed to analyze resume");

    const feedbackText =
      typeof feedback.message.content === "string"
        ? feedback.message.content
        : feedback.message.content[0].text;

    try {
      data.feedback = parseFeedbackResponse(feedbackText);
    } catch (error) {
      console.error(
        "Failed to parse AI feedback response:",
        error,
        feedbackText,
      );
      return setStatusText("Error: Failed to parse AI feedback");
    }

    await kv.set(`resume:${uuid}`, JSON.stringify(data));
    setStatusText("Analysis complete, redirecting...");
    console.log(data);
    navigate(`/resume/${uuid}`);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget.closest("form");
    if (!form) return;
    const formData = new FormData(form);

    const companyName = formData.get("company-name") as string;
    const jobTitle = formData.get("job-title") as string;
    const jobDescription = formData.get("job-description") as string;

    if (!file) return;

    handleAnalyze({ companyName, jobTitle, jobDescription, file });
  };

  return (
    // <main className="bg-[url('/images/bg-main.svg')] bg-cover">
    <main className="my-10 max-w-7xl mx-auto px-4">
      <section className="flex flex-col items-center justify-center">
        {/* <Navbar /> */}
        <div className="flex flex-col items-center justify-center space-y-2">
          <h1 className="text-4xl font-semibold tracking-tight">
            Track and Analyse your Resume
          </h1>
          <h2 className="text-xl text-muted-foreground max-w-2xl mx-auto text-center">
            Review your submissons and check your AI-powered suggestions, Drop
            your resume for an ATS score and improvement tips
          </h2>
        </div>
        {/* <div className="resumes-section">
          {resumes.map((resume) => (
            <ResumeCard key={resume.id} resume={resume} />
          ))}
        </div> */}
        {/* <Link
          to={"/upload"}
          className="bg-foreground text-background px-4 py-2 rounded-lg w-fit"
        >
          Upload Resume
        </Link> */}
        <main className="w-full max-w-2xl">
          <section className="main-section">
            <div className="page-heading pb-16">
              {isProcessing ? (
                <>
                  <h2 className="mt-2 text-lg text-muted-foreground">
                    {statusText}
                  </h2>
                </>
              ) : (
                <h2 className="mt-2 text-lg text-muted-foreground"></h2>
              )}
              {!isProcessing && (
                <form
                  id="upload-form"
                  onSubmit={handleSubmit}
                  className="flex flex-col gap-5 mt-8 rounded-xl bg-sidebar/60 p-6 shadow-sm"
                >
                  <div className="flex flex-col gap-2">
                    <label
                      htmlFor="company-name"
                      className="text-sm font-medium leading-none"
                    >
                      Company Name
                    </label>
                    <input
                      type="text"
                      name="company-name"
                      placeholder="Company Name"
                      id="company-name"
                      className="flex h-9 w-full rounded-md border border-muted px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label
                      htmlFor="job-title"
                      className="text-sm font-medium leading-none"
                    >
                      Job Title
                    </label>
                    <input
                      type="text"
                      name="job-title"
                      placeholder="Job Title"
                      id="job-title"
                      className="flex h-9 w-full rounded-md border border-muted bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label
                      htmlFor="job-description"
                      className="text-sm font-medium leading-none"
                    >
                      Job Description
                    </label>
                    <textarea
                      rows={5}
                      name="job-description"
                      placeholder="Job Description"
                      id="job-description"
                      className="flex min-h-[60px] w-full rounded-md border border-muted bg-transparent px-3 py-2 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <label
                      htmlFor="uploader"
                      className="text-sm font-medium leading-none"
                    >
                      Upload Resume
                    </label>
                    <FileUploader onFileSelect={handleFileSelect} />
                  </div>

                  <button
                    type="submit"
                    className="inline-flex h-9 items-center justify-center gap-2 whitespace-nowrap rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 cursor-pointer"
                  >
                    Analyze Resume
                  </button>
                </form>
              )}
            </div>
          </section>
        </main>
      </section>
    </main>
  );
}
