import ScoreBadge from "./ScoreBadge";
import ScoreGauge from "./ScoreGauge";

const Category = ({ title, score }: { title: string, score: number }) => {
    const textColor = score > 70 ? 'text-green-500'
            : score > 49
        ? 'text-yellow-500' : 'text-red-500';

    return (
        <div className="flex flex-row items-center justify-between px-6 py-4 border-t border-border">
            <div className="flex flex-row gap-2 items-center">
                <p className="text-lg font-medium">{title}</p>
                <ScoreBadge score={score} />
            </div>
            <p className="text-lg text-muted-foreground">
                <span className={textColor}>{score}</span>/100
            </p>
        </div>
    )
}

const Summary = ({ feedback }: { feedback: Feedback }) => {
    return (
        <div className="rounded-xl border border-border bg-card shadow-sm w-full">
            <div className="flex flex-row items-center p-6 gap-8">
                <ScoreGauge score={feedback.overallScore} />

                <div className="flex flex-col gap-2">
                    <h2 className="text-2xl font-semibold tracking-tight">Your Resume Score</h2>
                    <p className="text-sm text-muted-foreground">
                        This score is calculated based on the variables listed below.
                    </p>
                </div>
            </div>

            <Category title="Tone & Style" score={feedback.toneAndStyle.score} />
            <Category title="Content" score={feedback.content.score} />
            <Category title="Structure" score={feedback.structure.score} />
            <Category title="Skills" score={feedback.skills.score} />
        </div>
    )
}
export default Summary
