"use client";

import * as React from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import TaskList from "@tiptap/extension-task-list";
import TaskItem from "@tiptap/extension-task-item";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import { Bold, Code, Heading1, Heading2, Italic, Link as LinkIcon, List, ListChecks, ListOrdered, Quote, Strikethrough } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

export type RichTextEditorHandle = {
  getJSON: () => unknown;
  getText: () => string;
};

export const RichTextEditor = React.forwardRef<
  RichTextEditorHandle,
  {
    initialContent?: unknown;
    placeholder?: string;
    onChange?: (data: { json: unknown; text: string }) => void;
    className?: string;
  }
>(function RichTextEditor(
  { initialContent, placeholder = "Start writing…", onChange, className },
  ref
) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ codeBlock: { HTMLAttributes: { class: "rounded-lg bg-muted p-3 font-mono text-sm" } } }),
      TaskList,
      TaskItem.configure({ nested: true }),
      Link.configure({ openOnClick: false, autolink: true }),
      Placeholder.configure({ placeholder }),
    ],
    content: initialContent ?? "",
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class:
          "tiptap prose prose-neutral dark:prose-invert max-w-none min-h-[300px] focus:outline-none px-1 py-2",
      },
    },
    onUpdate: ({ editor: e }) => {
      onChange?.({ json: e.getJSON(), text: e.getText() });
    },
  });

  React.useImperativeHandle(ref, () => ({
    getJSON: () => editor?.getJSON(),
    getText: () => editor?.getText() ?? "",
  }));

  if (!editor) return null;

  return (
    <div className={cn("rounded-xl border bg-background", className)}>
      <Toolbar editor={editor} />
      <Separator />
      <EditorContent editor={editor} />
    </div>
  );
});

function ToolbarItem({
  onClick,
  active,
  children,
  title,
}: {
  onClick: () => void;
  active?: boolean;
  children: React.ReactNode;
  title: string;
}) {
  return (
    <Button
      variant={active ? "secondary" : "ghost"}
      size="icon-sm"
      type="button"
      title={title}
      onClick={onClick}
    >
      {children}
    </Button>
  );
}

function Toolbar({ editor }: { editor: ReturnType<typeof useEditor> }) {
  if (!editor) return null;
  const Item = ToolbarItem;

  return (
    <div className="flex flex-wrap items-center gap-1 px-2 py-1.5">
      <Item title="Heading 1" onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} active={editor.isActive("heading", { level: 1 })}>
        <Heading1 className="size-4" />
      </Item>
      <Item title="Heading 2" onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} active={editor.isActive("heading", { level: 2 })}>
        <Heading2 className="size-4" />
      </Item>
      <Separator orientation="vertical" className="mx-1 h-6" />
      <Item title="Bold" onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive("bold")}>
        <Bold className="size-4" />
      </Item>
      <Item title="Italic" onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive("italic")}>
        <Italic className="size-4" />
      </Item>
      <Item title="Strikethrough" onClick={() => editor.chain().focus().toggleStrike().run()} active={editor.isActive("strike")}>
        <Strikethrough className="size-4" />
      </Item>
      <Separator orientation="vertical" className="mx-1 h-6" />
      <Item title="Bullet list" onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive("bulletList")}>
        <List className="size-4" />
      </Item>
      <Item title="Numbered list" onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive("orderedList")}>
        <ListOrdered className="size-4" />
      </Item>
      <Item title="Checklist" onClick={() => editor.chain().focus().toggleTaskList().run()} active={editor.isActive("taskList")}>
        <ListChecks className="size-4" />
      </Item>
      <Item title="Quote" onClick={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive("blockquote")}>
        <Quote className="size-4" />
      </Item>
      <Item title="Code block" onClick={() => editor.chain().focus().toggleCodeBlock().run()} active={editor.isActive("codeBlock")}>
        <Code className="size-4" />
      </Item>
      <Item
        title="Link"
        onClick={() => {
          const url = window.prompt("URL");
          if (!url) return;
          editor.chain().focus().setLink({ href: url }).run();
        }}
        active={editor.isActive("link")}
      >
        <LinkIcon className="size-4" />
      </Item>
    </div>
  );
}
