"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireUser } from "@/lib/auth";
import { isAuthDisabled } from "@/lib/auth-mode";

// --- Classes ---------------------------------------------------------------

export async function createClass(formData: FormData) {
  const { supabase, user } = await requireUser();
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return;
  const insert = {
    user_id: user.id,
    name,
    teacher: (formData.get("teacher") as string) || null,
    room: (formData.get("room") as string) || null,
    color: ((formData.get("color") as string) || "#6366f1") as string,
    semester: (formData.get("semester") as string) || null,
    notes: (formData.get("notes") as string) || null,
  };
  const { error } = await supabase.from("classes").insert(insert);
  if (error) throw error;
  revalidatePath("/classes");
  revalidatePath("/dashboard");
}

export async function updateClass(id: string, formData: FormData) {
  const { supabase } = await requireUser();
  const update = {
    name: String(formData.get("name") ?? "").trim() || undefined,
    teacher: (formData.get("teacher") as string) || null,
    room: (formData.get("room") as string) || null,
    color: ((formData.get("color") as string) || undefined) as string | undefined,
    semester: (formData.get("semester") as string) || null,
    notes: (formData.get("notes") as string) || null,
  };
  const { error } = await supabase.from("classes").update(update).eq("id", id);
  if (error) throw error;
  revalidatePath(`/classes/${id}`);
  revalidatePath("/classes");
}

export async function deleteClass(id: string) {
  const { supabase } = await requireUser();
  const { error } = await supabase.from("classes").delete().eq("id", id);
  if (error) throw error;
  revalidatePath("/classes");
}

// --- Notes -----------------------------------------------------------------

export async function createNote(formData: FormData) {
  const { supabase, user } = await requireUser();
  const insert = {
    user_id: user.id,
    title: String(formData.get("title") ?? "Untitled note"),
    class_id: (formData.get("class_id") as string) || null,
    template: (formData.get("template") as string) || null,
    plain_text: "",
    content: { type: "doc", content: [{ type: "paragraph" }] },
  };
  const { data, error } = await supabase
    .from("notes")
    .insert(insert)
    .select("id")
    .single();
  if (error) throw error;
  revalidatePath("/notes");
  redirect(`/notes/${data.id}`);
}

export async function updateNote(
  id: string,
  payload: {
    title?: string;
    content?: unknown;
    plain_text?: string;
    class_id?: string | null;
    pinned?: boolean;
    favorite?: boolean;
    topic?: string | null;
    unit?: string | null;
    note_date?: string | null;
    template?: string | null;
  }
) {
  const { supabase } = await requireUser();
  const { error } = await supabase
    .from("notes")
    .update(payload as never)
    .eq("id", id);
  if (error) throw error;
  revalidatePath("/notes");
  revalidatePath(`/notes/${id}`);
}

export async function deleteNote(id: string) {
  const { supabase } = await requireUser();
  const { error } = await supabase.from("notes").delete().eq("id", id);
  if (error) throw error;
  revalidatePath("/notes");
}

// --- Tasks -----------------------------------------------------------------

export async function createTask(formData: FormData) {
  const { supabase, user } = await requireUser();
  const insert = {
    user_id: user.id,
    title: String(formData.get("title") ?? "").trim(),
    description: (formData.get("description") as string) || null,
    class_id: (formData.get("class_id") as string) || null,
    due_date: (formData.get("due_date") as string) || null,
    priority: ((formData.get("priority") as string) || "medium") as never,
    status: "not_started" as never,
    position: 0,
  };
  if (!insert.title) return;
  const { error } = await supabase.from("tasks").insert(insert);
  if (error) throw error;
  revalidatePath("/tasks");
  revalidatePath("/dashboard");
}

export async function updateTaskStatus(id: string, status: string) {
  const { supabase } = await requireUser();
  const { error } = await supabase
    .from("tasks")
    .update({ status: status as never })
    .eq("id", id);
  if (error) throw error;
  revalidatePath("/tasks");
  revalidatePath("/dashboard");
}

export async function updateTask(
  id: string,
  payload: Record<string, unknown>
) {
  const { supabase } = await requireUser();
  const { error } = await supabase.from("tasks").update(payload as never).eq("id", id);
  if (error) throw error;
  revalidatePath("/tasks");
  revalidatePath("/dashboard");
}

export async function deleteTask(id: string) {
  const { supabase } = await requireUser();
  const { error } = await supabase.from("tasks").delete().eq("id", id);
  if (error) throw error;
  revalidatePath("/tasks");
  revalidatePath("/dashboard");
}

export async function breakdownTask(id: string, subtasks: string[]) {
  const { supabase, user } = await requireUser();
  const inserts = subtasks
    .filter((t) => t.trim())
    .map((title, i) => ({
      user_id: user.id,
      parent_task_id: id,
      title: title.trim(),
      priority: "medium" as never,
      status: "not_started" as never,
      position: i,
    }));
  if (!inserts.length) return;
  const { error } = await supabase.from("tasks").insert(inserts);
  if (error) throw error;
  revalidatePath("/tasks");
}

// --- Calendar --------------------------------------------------------------

export async function createCalendarEvent(formData: FormData) {
  const { supabase, user } = await requireUser();
  const insert = {
    user_id: user.id,
    title: String(formData.get("title") ?? ""),
    description: (formData.get("description") as string) || null,
    start_at: (formData.get("start_at") as string) || new Date().toISOString(),
    end_at: (formData.get("end_at") as string) || new Date().toISOString(),
    all_day: formData.get("all_day") === "on",
    type: ((formData.get("type") as string) || "assignment") as never,
    rrule: (formData.get("rrule") as string) || null,
    color: (formData.get("color") as string) || null,
    class_id: (formData.get("class_id") as string) || null,
    linked_task_id: null,
    linked_note_id: null,
  };
  if (!insert.title) return;
  const { error } = await supabase.from("calendar_events").insert(insert);
  if (error) throw error;
  revalidatePath("/calendar");
  revalidatePath("/dashboard");
}

export async function deleteCalendarEvent(id: string) {
  const { supabase } = await requireUser();
  const { error } = await supabase.from("calendar_events").delete().eq("id", id);
  if (error) throw error;
  revalidatePath("/calendar");
}

// --- Flashcards ------------------------------------------------------------

export async function createDeck(formData: FormData) {
  const { supabase, user } = await requireUser();
  const insert = {
    user_id: user.id,
    name: String(formData.get("name") ?? "").trim(),
    description: (formData.get("description") as string) || null,
    class_id: (formData.get("class_id") as string) || null,
  };
  if (!insert.name) return;
  const { error } = await supabase.from("flashcard_decks").insert(insert);
  if (error) throw error;
  revalidatePath("/flashcards");
}

export async function deleteDeck(id: string) {
  const { supabase } = await requireUser();
  const { error } = await supabase.from("flashcard_decks").delete().eq("id", id);
  if (error) throw error;
  revalidatePath("/flashcards");
}

export async function createFlashcard(
  deckId: string,
  front: string,
  back: string
) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase.from("flashcards").insert({
    user_id: user.id,
    deck_id: deckId,
    front,
    back,
    due_at: new Date().toISOString(),
  });
  if (error) throw error;
  revalidatePath(`/flashcards/${deckId}`);
}

export async function deleteFlashcard(id: string) {
  const { supabase } = await requireUser();
  const { error } = await supabase.from("flashcards").delete().eq("id", id);
  if (error) throw error;
  revalidatePath(`/flashcards`);
}

export async function reviewFlashcard(
  id: string,
  payload: { confidence: string; ease: number; interval_days: number; due_at: string; starred?: boolean }
) {
  const { supabase } = await requireUser();
  const { error } = await supabase
    .from("flashcards")
    .update({
      confidence: payload.confidence as never,
      ease: payload.ease,
      interval_days: payload.interval_days,
      due_at: payload.due_at,
      last_reviewed_at: new Date().toISOString(),
      ...(payload.starred !== undefined ? { starred: payload.starred } : {}),
    })
    .eq("id", id);
  if (error) throw error;
}

// --- Books -----------------------------------------------------------------

export async function createBook(formData: FormData) {
  const { supabase, user } = await requireUser();
  const insert = {
    user_id: user.id,
    title: String(formData.get("title") ?? "").trim(),
    author: (formData.get("author") as string) || null,
    class_id: (formData.get("class_id") as string) || null,
    pages_total: Number(formData.get("pages_total")) || null,
    pages_read: 0,
    due_date: (formData.get("due_date") as string) || null,
    notes: null,
    pages_assigned: (formData.get("pages_assigned") as string) || null,
    status: "not_started" as never,
    quotes: [],
    linked_note_id: null,
    linked_task_id: null,
  };
  if (!insert.title) return;
  const { error } = await supabase.from("books").insert(insert);
  if (error) throw error;
  revalidatePath("/books");
}

export async function updateBook(id: string, payload: Record<string, unknown>) {
  const { supabase } = await requireUser();
  const { error } = await supabase.from("books").update(payload as never).eq("id", id);
  if (error) throw error;
  revalidatePath("/books");
}

export async function deleteBook(id: string) {
  const { supabase } = await requireUser();
  const { error } = await supabase.from("books").delete().eq("id", id);
  if (error) throw error;
  revalidatePath("/books");
}

// --- Research --------------------------------------------------------------

export async function createResearchProject(formData: FormData) {
  const { supabase, user } = await requireUser();
  const insert = {
    user_id: user.id,
    title: String(formData.get("title") ?? "").trim(),
    description: (formData.get("description") as string) || null,
    class_id: (formData.get("class_id") as string) || null,
    questions: [],
  };
  if (!insert.title) return;
  const { data, error } = await supabase
    .from("research_projects")
    .insert(insert)
    .select("id")
    .single();
  if (error) throw error;
  revalidatePath("/research");
  redirect(`/research/${data.id}`);
}

export async function deleteResearchProject(id: string) {
  const { supabase } = await requireUser();
  const { error } = await supabase
    .from("research_projects")
    .delete()
    .eq("id", id);
  if (error) throw error;
  revalidatePath("/research");
}

export async function createResearchSource(
  projectId: string,
  payload: Record<string, unknown>
) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase.from("research_sources").insert({
    user_id: user.id,
    project_id: projectId,
    bucket: "maybe" as never,
    ...payload,
  });
  if (error) throw error;
  revalidatePath(`/research/${projectId}`);
}

export async function updateResearchSource(
  id: string,
  payload: Record<string, unknown>
) {
  const { supabase } = await requireUser();
  const { error } = await supabase
    .from("research_sources")
    .update(payload as never)
    .eq("id", id);
  if (error) throw error;
}

export async function deleteResearchSource(id: string, projectId: string) {
  const { supabase } = await requireUser();
  const { error } = await supabase
    .from("research_sources")
    .delete()
    .eq("id", id);
  if (error) throw error;
  revalidatePath(`/research/${projectId}`);
}

// --- Timelines -------------------------------------------------------------

export async function createTimeline(formData: FormData) {
  const { supabase, user } = await requireUser();
  const insert = {
    user_id: user.id,
    title: String(formData.get("title") ?? "").trim(),
    description: (formData.get("description") as string) || null,
    mode: ((formData.get("mode") as string) || "history") as never,
    exam_date: (formData.get("exam_date") as string) || null,
    class_id: (formData.get("class_id") as string) || null,
  };
  if (!insert.title) return;
  const { data, error } = await supabase
    .from("timelines")
    .insert(insert)
    .select("id")
    .single();
  if (error) throw error;
  revalidatePath("/timelines");
  redirect(`/timelines/${data.id}`);
}

export async function deleteTimeline(id: string) {
  const { supabase } = await requireUser();
  const { error } = await supabase.from("timelines").delete().eq("id", id);
  if (error) throw error;
  revalidatePath("/timelines");
}

export async function createTimelineItem(
  timelineId: string,
  payload: Record<string, unknown>
) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase.from("timeline_items").insert({
    user_id: user.id,
    timeline_id: timelineId,
    ...payload,
  });
  if (error) throw error;
  revalidatePath(`/timelines/${timelineId}`);
}

export async function deleteTimelineItem(id: string, timelineId: string) {
  const { supabase } = await requireUser();
  const { error } = await supabase.from("timeline_items").delete().eq("id", id);
  if (error) throw error;
  revalidatePath(`/timelines/${timelineId}`);
}

// --- Saved links -----------------------------------------------------------

export async function createSavedLink(formData: FormData) {
  const { supabase, user } = await requireUser();
  const url = String(formData.get("url") ?? "").trim();
  if (!url) return;
  let title = (formData.get("title") as string) || null;
  const description: string | null = null;
  let favicon: string | null = null;
  try {
    const u = new URL(url);
    favicon = `https://www.google.com/s2/favicons?domain=${u.hostname}&sz=64`;
    if (!title) title = u.hostname;
  } catch {
    /* ignore */
  }
  const { error } = await supabase.from("saved_links").insert({
    user_id: user.id,
    url,
    title,
    description,
    favicon,
    class_id: (formData.get("class_id") as string) || null,
    tags: [],
  });
  if (error) throw error;
  revalidatePath("/saved-links");
}

export async function deleteSavedLink(id: string) {
  const { supabase } = await requireUser();
  const { error } = await supabase.from("saved_links").delete().eq("id", id);
  if (error) throw error;
  revalidatePath("/saved-links");
}

// --- Brain dump -------------------------------------------------------------

export async function createBrainDumpItem(formData: FormData) {
  const { supabase, user } = await requireUser();
  const body = String(formData.get("body") ?? "").trim();
  if (!body) return;
  const { error } = await supabase.from("brain_dump_items").insert({
    user_id: user.id,
    body,
    processed: false,
  });
  if (error) throw error;
  revalidatePath("/brain-dump");
}

export async function deleteBrainDumpItem(id: string) {
  const { supabase } = await requireUser();
  const { error } = await supabase.from("brain_dump_items").delete().eq("id", id);
  if (error) throw error;
  revalidatePath("/brain-dump");
}

export async function convertBrainDumpToTask(id: string, body: string) {
  const { supabase, user } = await requireUser();
  const { error: insertErr } = await supabase.from("tasks").insert({
    user_id: user.id,
    title: body,
    priority: "medium" as never,
    status: "not_started" as never,
    position: 0,
  });
  if (insertErr) throw insertErr;
  await supabase
    .from("brain_dump_items")
    .update({ processed: true, converted_entity_type: "task" })
    .eq("id", id);
  revalidatePath("/brain-dump");
  revalidatePath("/tasks");
}

// --- Study guides ----------------------------------------------------------

export async function createStudyGuide(formData: FormData) {
  const { supabase, user } = await requireUser();
  const insert = {
    user_id: user.id,
    title: String(formData.get("title") ?? "").trim(),
    class_id: (formData.get("class_id") as string) || null,
    exam_date: (formData.get("exam_date") as string) || null,
    content: {
      keyTerms: [],
      mainIdeas: [],
      dates: [],
      questions: [],
      problems: [],
      summary: "",
    },
  };
  if (!insert.title) return;
  const { data, error } = await supabase
    .from("study_guides")
    .insert(insert)
    .select("id")
    .single();
  if (error) throw error;
  revalidatePath("/study-guides");
  redirect(`/study-guides/${data.id}`);
}

export async function updateStudyGuide(
  id: string,
  payload: Record<string, unknown>
) {
  const { supabase } = await requireUser();
  const { error } = await supabase
    .from("study_guides")
    .update(payload as never)
    .eq("id", id);
  if (error) throw error;
  revalidatePath(`/study-guides/${id}`);
}

export async function deleteStudyGuide(id: string) {
  const { supabase } = await requireUser();
  const { error } = await supabase.from("study_guides").delete().eq("id", id);
  if (error) throw error;
  revalidatePath("/study-guides");
}

// --- Word search -----------------------------------------------------------

export async function saveWordSearch(payload: {
  title: string;
  words: string[];
  grid: unknown;
  include_answer_key: boolean;
}) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase.from("word_searches").insert({
    user_id: user.id,
    title: payload.title,
    words: payload.words,
    grid: payload.grid as never,
    include_answer_key: payload.include_answer_key,
  });
  if (error) throw error;
  revalidatePath("/word-search");
}

export async function deleteWordSearch(id: string) {
  const { supabase } = await requireUser();
  const { error } = await supabase.from("word_searches").delete().eq("id", id);
  if (error) throw error;
  revalidatePath("/word-search");
}

// --- Focus -----------------------------------------------------------------

export async function logFocusSession(payload: {
  startedAt: string;
  endedAt: string;
  durationMin: number;
  label?: string | null;
  taskId?: string | null;
  noteId?: string | null;
}) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase.from("focus_sessions").insert({
    user_id: user.id,
    started_at: payload.startedAt,
    ended_at: payload.endedAt,
    duration_min: payload.durationMin,
    label: payload.label ?? null,
    task_id: payload.taskId ?? null,
    note_id: payload.noteId ?? null,
  });
  if (error) throw error;
  revalidatePath("/focus");
  revalidatePath("/dashboard");
}

// --- Files (server — works with normal sessions and AUTH_DISABLED + admin client) ---

export async function uploadSchoolFiles(formData: FormData) {
  const { supabase, user } = await requireUser();
  const folder = String(formData.get("folder") ?? "").trim() || "/";
  const classRaw = formData.get("class_id");
  const class_id =
    classRaw && String(classRaw).trim() !== "" ? String(classRaw) : null;
  const entries = formData.getAll("files") as File[];

  type Row = {
    id: string;
    name: string;
    mime: string | null;
    size: number | null;
    path: string;
    folder: string | null;
    class_id: string | null;
    created_at: string;
  };
  const uploaded: Row[] = [];

  for (const file of entries) {
    if (!file?.size) continue;
    const storagePath = `${user.id}/${crypto.randomUUID()}-${file.name}`;
    const { error: upErr } = await supabase.storage
      .from("school-files")
      .upload(storagePath, file, { upsert: false });
    if (upErr) throw upErr;

    const { data, error } = await supabase
      .from("files")
      .insert({
        user_id: user.id,
        name: file.name,
        mime: file.type || null,
        size: file.size,
        path: storagePath,
        folder,
        class_id,
        tags: [],
      })
      .select()
      .single();
    if (error) throw error;
    uploaded.push(data as Row);
  }

  revalidatePath("/files");
  return uploaded;
}

export async function deleteSchoolFile(storagePath: string, rowId: string) {
  const { supabase } = await requireUser();
  const { error: e1 } = await supabase.storage
    .from("school-files")
    .remove([storagePath]);
  if (e1) throw e1;
  const { error: e2 } = await supabase.from("files").delete().eq("id", rowId);
  if (e2) throw e2;
  revalidatePath("/files");
}

export async function getSchoolFileSignedUrl(storagePath: string) {
  const { supabase } = await requireUser();
  const { data, error } = await supabase.storage
    .from("school-files")
    .createSignedUrl(storagePath, 120);
  if (error) return null;
  return data.signedUrl;
}

// --- Sign out --------------------------------------------------------------

export async function signOut() {
  if (isAuthDisabled()) {
    redirect("/dashboard");
  }
  const { supabase } = await requireUser();
  await supabase.auth.signOut();
  redirect("/login");
}
