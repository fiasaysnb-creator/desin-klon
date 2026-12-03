import { cloneElement, useId } from 'react'

export default function FormField({ label, hint, children }) {
  const id = useId()
  const hintId = `${id}-hint`

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="font-sans text-[12px] font-medium text-[#2b2b2b] uppercase tracking-wider">
        {label}
      </label>
      {hint && <p id={hintId} className="font-sans text-[12px] text-[#2b2b2bcc]">{hint}</p>}
      {cloneElement(children, {
        id,
        ...(hint ? { 'aria-describedby': hintId } : {}),
      })}
    </div>
  )
}
