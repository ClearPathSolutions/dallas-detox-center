import { cn } from "@/lib/cn";

/**
 * Electronic communications & formal correspondence disclaimer.
 * The copy lives here once: the contact page renders the full notice and the
 * Terms of Service renders it as a section (#electronic-communications-disclaimer),
 * which the footer links to. Text is legal copy: do not reword.
 */
export const DISCLAIMER_HEADING =
  "Electronic Communications & Formal Correspondence Disclaimer";

export const DISCLAIMER_PARAGRAPHS = [
  "General email addresses, website contact forms, and electronic inquiry submissions are provided as a convenience for general informational purposes. Submission of an inquiry, question, complaint, or other correspondence through these channels does not guarantee acknowledgment, a response, or resolution, nor does it independently establish an obligation for the organization to respond.",
  "Individuals wishing to submit a formal complaint, grievance, request, or other official correspondence are encouraged to submit written documentation via U.S. mail, preferably certified mail, to the physical address of the respective facility or its designated corporate office, addressed to Administration with attention to Michael Zornberg.",
  "Electronic communication channels are not intended for emergencies, urgent clinical concerns, or the transmission of confidential or sensitive patient information.",
  "Nothing in this disclaimer is intended to limit or waive any patient rights, employment rights, established grievance procedures, or obligations of the organization under applicable state or federal laws and regulations.",
];

export function CorrespondenceDisclaimer({
  className,
}: {
  /** Only the full notice remains; the footer now links to the ToS section. */
  variant?: "full";
  className?: string;
}) {
  const id = "correspondence-disclaimer-full";

  return (
    <section
      aria-labelledby={id}
      className={cn(
        "rounded-2xl border border-sand-200 border-l-4 border-l-brand-600 bg-sand-50 p-7 lg:p-9",
        className,
      )}
    >
      <h2 id={id} className="font-display text-2xl text-navy-800">
        {DISCLAIMER_HEADING}
      </h2>
      <div className="mt-4 space-y-4 text-navy-700 leading-relaxed">
        {DISCLAIMER_PARAGRAPHS.map((p) => (
          <p key={p.slice(0, 24)}>{p}</p>
        ))}
      </div>
    </section>
  );
}
