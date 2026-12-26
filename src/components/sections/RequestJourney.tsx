import { requestSteps } from "@/data/requestSteps";
import CodeBlock from "@/components/ui/CodeBlock";
import JourneyStage from "./JourneyStage";

/** Server side: highlights the code, then hands it to the interactive stage. */
export default function RequestJourney() {
  return (
    <JourneyStage
      steps={requestSteps.map(({ id, layer, title, body }) => ({ id, layer, title, body }))}
      code={requestSteps.map((step) => (
        <CodeBlock key={step.id} step={step} />
      ))}
    />
  );
}
