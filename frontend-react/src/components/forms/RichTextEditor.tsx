import {
  Bold,
  Heading3,
  Italic,
  List,
  ListOrdered,
  Quote,
  RemoveFormatting,
  Strikethrough,
  type LucideIcon,
} from "lucide-react"
import {
  type ClipboardEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react"

import { Button } from "@/components/ui/button"
import { splitRichTextSections } from "@/lib/rich-text-sections"
import { cn } from "@/lib/utils"

interface RichTextEditorProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
  toolbarLabel?: string
}

interface ToolbarAction {
  command: string
  value?: string
  label: string
  icon: LucideIcon
}

const toolbarActions: ToolbarAction[] = [
  { command: "bold", label: "Gras", icon: Bold },
  { command: "italic", label: "Italique", icon: Italic },
  { command: "strikeThrough", label: "Barré", icon: Strikethrough },
  { command: "formatBlock", value: "h3", label: "Titre", icon: Heading3 },
  { command: "formatBlock", value: "blockquote", label: "Citation", icon: Quote },
  { command: "insertUnorderedList", label: "Liste à puces", icon: List },
  { command: "insertOrderedList", label: "Liste numérotée", icon: ListOrdered },
  {
    command: "removeFormat",
    label: "Effacer la mise en forme",
    icon: RemoveFormatting,
  },
]

/**
 * Lightweight editor that persists semantic HTML in the existing description
 * string, so no schema or migration is needed.
 */
export function RichTextEditor({
  value,
  onChange,
  placeholder,
  className,
  toolbarLabel = "Mise en forme du texte",
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const editor = editorRef.current
    if (editor && editor.innerHTML !== value) {
      editor.innerHTML = value
    }
  }, [value])

  const emitValue = () => {
    const nextValue = editorRef.current?.innerHTML ?? ""
    onChange(nextValue)
  }

  const runCommand = (command: string, commandValue?: string) => {
    editorRef.current?.focus()
    document.execCommand(command, false, commandValue)
    emitValue()
  }

  const handlePaste = (event: ClipboardEvent<HTMLDivElement>) => {
    event.preventDefault()
    const text = event.clipboardData.getData("text/plain")
    document.execCommand("insertText", false, text)
    emitValue()
  }

  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border bg-background shadow-xs transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/30",
        className
      )}
    >
      <div
        className="z-10 flex shrink-0 flex-wrap items-center gap-1 border-b bg-muted/40 p-1.5"
        role="toolbar"
        aria-label={toolbarLabel}
      >
        {toolbarActions.map(({ command, value: commandValue, label, icon: Icon }) => (
          <Button
            key={`${command}-${commandValue ?? ""}`}
            type="button"
            variant="ghost"
            size="icon-xs"
            title={label}
            aria-label={label}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => runCommand(command, commandValue)}
          >
            <Icon className="size-3.5" />
          </Button>
        ))}
      </div>
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        data-placeholder={placeholder}
        className="min-h-36 max-h-72 overflow-y-auto overscroll-contain px-3 py-2.5 text-sm leading-relaxed outline-none empty:before:pointer-events-none empty:before:content-[attr(data-placeholder)] empty:before:text-muted-foreground [&_blockquote]:my-2 [&_blockquote]:border-l-2 [&_blockquote]:border-primary/50 [&_blockquote]:pl-3 [&_blockquote]:italic [&_h3]:my-2 [&_h3]:text-base [&_h3]:font-semibold [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-5"
        onInput={emitValue}
        onPaste={handlePaste}
      />
    </div>
  )
}

const supportedTags = new Set([
  "P",
  "DIV",
  "BR",
  "STRONG",
  "B",
  "EM",
  "I",
  "S",
  "STRIKE",
  "H3",
  "BLOCKQUOTE",
  "UL",
  "OL",
  "LI",
])

function renderNode(node: ChildNode, key: string): ReactNode {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent
  if (node.nodeType !== Node.ELEMENT_NODE) return null

  const element = node as HTMLElement
  const children = Array.from(element.childNodes).map((child, index) =>
    renderNode(child, `${key}-${index}`)
  )

  if (!supportedTags.has(element.tagName)) return <span key={key}>{children}</span>

  switch (element.tagName) {
    case "P":
    case "DIV":
      // Existing descriptions can contain a list nested in a paragraph. A div
      // keeps that legacy HTML valid while still preserving its line grouping.
      return <div key={key}>{children}</div>
    case "BR":
      return <br key={key} />
    case "STRONG":
    case "B":
      return <strong key={key}>{children}</strong>
    case "EM":
    case "I":
      return <em key={key}>{children}</em>
    case "S":
    case "STRIKE":
      return <s key={key}>{children}</s>
    case "H3":
      return <h3 key={key}>{children}</h3>
    case "BLOCKQUOTE":
      return <blockquote key={key}>{children}</blockquote>
    case "UL":
      return <ul key={key}>{children}</ul>
    case "OL":
      return <ol key={key}>{children}</ol>
    case "LI":
      return <li key={key}>{children}</li>
    default:
      return null
  }
}

interface RichTextContentProps {
  value: string
  className?: string
}

/** Safely renders the small HTML subset emitted by RichTextEditor. */
export function RichTextContent({ value, className }: RichTextContentProps) {
  const isRichText = /<\/?(?:p|div|br|strong|b|em|i|s|strike|h3|blockquote|ul|ol|li)(?:\s[^>]*)?>/i.test(
    value
  )

  if (!isRichText) {
    return <p className={cn("whitespace-pre-line", className)}>{value}</p>
  }

  const document = new DOMParser().parseFromString(value, "text/html")
  const children = Array.from(document.body.childNodes).map((node, index) =>
    renderNode(node, `description-${index}`)
  )

  return (
    <div
      className={cn(
        "space-y-2 [&_blockquote]:border-l-2 [&_blockquote]:border-primary/50 [&_blockquote]:pl-3 [&_blockquote]:italic [&_h3]:text-base [&_h3]:font-semibold [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5",
        className
      )}
    >
      {children}
    </div>
  )
}

interface ExpandableRichTextContentProps extends RichTextContentProps {
  id: string
}

/** Displays a compact preview for lengthy descriptions without altering data. */
export function ExpandableRichTextContent({
  value,
  className,
  id,
}: ExpandableRichTextContentProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const plainText = value.replace(/<[^>]*>/g, "")
  const canExpand = plainText.length > 420

  return (
    <>
      <div
        id={id}
        className={
          canExpand && !isExpanded
            ? "relative max-h-52 overflow-hidden after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-16 after:bg-linear-to-t after:from-card after:to-transparent"
            : undefined
        }
      >
        <RichTextContent value={value} className={className} />
      </div>
      {canExpand && (
        <Button
          type="button"
          variant="link"
          size="sm"
          className="mb-3 h-auto w-fit px-0 text-xs"
          aria-expanded={isExpanded}
          aria-controls={id}
          onClick={() => setIsExpanded((current) => !current)}
        >
          {isExpanded ? "Voir moins" : "Voir plus"}
        </Button>
      )}
    </>
  )
}

/**
 * Gives achievements containing several h3 project headings a compact,
 * individually expandable presentation. Existing one-block achievements keep
 * the regular expandable preview.
 */
export function CollapsibleAchievementContent({
  value,
  className,
  id,
}: ExpandableRichTextContentProps) {
  const sections = splitRichTextSections(value)

  if (!sections.length) {
    return <ExpandableRichTextContent id={id} value={value} className={className} />
  }

  return (
    <div className="mt-2 divide-y rounded-lg border bg-background/50">
      {sections.map((section, index) => (
        <details key={`${section.title}-${index}`} open={index === 0} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-3 py-2 text-sm font-medium marker:hidden hover:bg-muted/50 [&::-webkit-details-marker]:hidden">
            <span className="truncate">{section.title}</span>
            <span className="shrink-0 text-xs font-normal text-muted-foreground group-open:hidden">
              Voir
            </span>
            <span className="hidden shrink-0 text-xs font-normal text-muted-foreground group-open:inline">
              Réduire
            </span>
          </summary>
          <RichTextContent
            value={section.content}
            className={cn("px-3 pb-3 text-sm", className)}
          />
        </details>
      ))}
    </div>
  )
}
