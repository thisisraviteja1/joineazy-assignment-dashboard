import { useState } from 'react'
import ConfirmDialog from '../common/ConfirmDialog'

// Two-step confirmation required by the brief:
//   Step 1: "Yes, I have submitted"  ->  Step 2: final confirmation  ->  status becomes Submitted.
export default function SubmitConfirmation({ assignment, onConfirm, onCancel }) {
  const [step, setStep] = useState(1)

  if (!assignment) return null

  const close = () => {
    setStep(1)
    onCancel()
  }

  if (step === 1) {
    return (
      <ConfirmDialog
        open
        title="Have you submitted your work?"
        message={
          <>
            <p>
              Please make sure you have uploaded your work for <strong>{assignment.title}</strong> to the Drive folder.
            </p>
            <a
              href={assignment.driveLink}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-block font-medium text-brand-600 hover:underline dark:text-brand-400"
            >
              Open the Drive folder ↗
            </a>
          </>
        }
        confirmLabel="Yes, I have submitted"
        cancelLabel="Not yet"
        onConfirm={() => setStep(2)}
        onCancel={close}
      />
    )
  }

  return (
    <ConfirmDialog
      open
      title="Final confirmation"
      message={
        <p>
          You are about to mark <strong>{assignment.title}</strong> as submitted. This can’t be undone and your
          professor will see it as submitted. Continue?
        </p>
      }
      confirmLabel="Confirm submission"
      cancelLabel="Go back"
      onConfirm={() => {
        setStep(1)
        onConfirm(assignment)
      }}
      onCancel={() => setStep(1)}
    />
  )
}
