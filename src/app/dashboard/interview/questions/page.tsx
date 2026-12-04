import { Suspense } from "react";
import { QuestionsBrowser } from "./questions-browser";

export default function QuestionsPage() {
  return (
    <Suspense>
      <QuestionsBrowser />
    </Suspense>
  );
}
