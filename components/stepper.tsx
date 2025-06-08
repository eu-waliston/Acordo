import { cn } from "@/lib/utils"

interface StepperProps {
  steps: string[]
  currentStep: number
}

export function Stepper({ steps, currentStep }: StepperProps) {
  return (
    <div className="w-full py-4">
      <div className="flex justify-between">
        {steps.map((step, index) => (
          <div key={index} className="flex flex-col items-center">
            <div
              className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium border",
                index + 1 === currentStep
                  ? "bg-primary text-primary-foreground border-primary"
                  : index + 1 < currentStep
                    ? "bg-primary/20 text-primary border-primary/50"
                    : "bg-muted text-muted-foreground border-muted-foreground/30",
              )}
            >
              {index + 1 < currentStep ? "✓" : index + 1}
            </div>
            <span
              className={cn(
                "text-xs mt-1 text-center",
                index + 1 === currentStep
                  ? "text-primary font-medium"
                  : index + 1 < currentStep
                    ? "text-primary/80"
                    : "text-muted-foreground",
              )}
            >
              {step}
            </span>
          </div>
        ))}
      </div>

      <div className="relative mt-2">
        <div className="absolute top-0 h-1 w-full bg-muted"></div>
        <div
          className="absolute top-0 h-1 bg-primary transition-all duration-300 ease-in-out"
          style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
        ></div>
      </div>
    </div>
  )
}
