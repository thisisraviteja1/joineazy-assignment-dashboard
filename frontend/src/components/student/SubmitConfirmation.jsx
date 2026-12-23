import ConfirmDialog from '../common/ConfirmDialog'

// Keep the Drive link available until the student confirms.
export default function SubmitConfirmation({ assignment, onConfirm, onCancel }) {
  if (!assignment) return null

  return (
    <ConfirmDialog
      open
      title="Confirm submission"
      message={
        <>
          <p>
            Have you uploaded your work for <strong>{assignment.title}</strong>? Confirming marks it as submitted
            for your professor. This cannot be undone.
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
      confirmLabel="Confirm submission"
      cancelLabel="Cancel"
      onConfirm={() => onConfirm(assignment)}
      onCancel={onCancel}
    />
  )
}
