"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { m } from "framer-motion";
import { samplePosts, type Post } from "@/data/projects";
import Button from "@/components/ui/Button";
import styles from "./BlogEditorDemo.module.scss";

const SPRING = { type: "spring", stiffness: 420, damping: 38 } as const;

export default function BlogEditorDemo() {
  const id = useId();
  const titleRef = useRef<HTMLInputElement>(null);
  const [posts, setPosts] = useState<readonly Post[]>(samplePosts);
  const [currentId, setCurrentId] = useState(samplePosts[0].id);
  const [missingTitle, setMissingTitle] = useState(false);
  const [message, setMessage] = useState("");

  const current = posts.find((post) => post.id === currentId) ?? posts[0];
  const published = current.status === "Published";

  const change = (patch: Partial<Post>) =>
    setPosts((all) => all.map((post) => (post.id === current.id ? { ...post, ...patch } : post)));

  const publish = (event: FormEvent) => {
    event.preventDefault();
    if (!current.title.trim()) {
      setMissingTitle(true);
      titleRef.current?.focus();
      return;
    }
    change({ status: "Published" });
    setMessage(`${current.title} is published.`);
  };

  const edit = (post: Post) => {
    setPosts((all) => all.map((item) => (item.id === post.id ? { ...item, status: "Draft" } : item)));
    setCurrentId(post.id);
    setMissingTitle(false);
    setMessage(`${post.title || "Untitled"} is a draft again.`);
  };

  const create = () => {
    const post: Post = { id: crypto.randomUUID(), title: "", body: "", status: "Draft" };
    setPosts((all) => [...all, post]);
    setCurrentId(post.id);
    setMissingTitle(false);
    setMessage("New draft.");
  };

  return (
    <div className={styles.demo}>
      <form className={styles.editor} onSubmit={publish} noValidate>
        <p className={styles.state} data-status={current.status}>
          {current.status}
        </p>
        <label htmlFor={`${id}-title`}>Title</label>
        <input
          ref={titleRef}
          id={`${id}-title`}
          value={current.title}
          maxLength={80}
          readOnly={published}
          aria-invalid={missingTitle || undefined}
          aria-describedby={missingTitle ? `${id}-error` : undefined}
          onChange={(event) => {
            change({ title: event.target.value });
            setMissingTitle(false);
          }}
        />
        {missingTitle && (
          <p id={`${id}-error`} className={styles.error}>
            Add a title before you publish.
          </p>
        )}
        <label htmlFor={`${id}-body`}>Body</label>
        <textarea
          id={`${id}-body`}
          rows={7}
          maxLength={600}
          value={current.body}
          readOnly={published}
          onChange={(event) => change({ body: event.target.value })}
        />
        <div className={styles.actions}>
          {/* Separate keys, so a click on one never submits through the other. */}
          {published ? (
            <Button key="new" variant="quiet" onClick={create}>
              New post
            </Button>
          ) : (
            <Button key="publish" type="submit">
              Publish
            </Button>
          )}
        </div>
      </form>

      <section className={styles.preview} aria-label="Live preview">
        <p className={styles.previewLabel}>Preview</p>
        <p className={styles.previewTitle}>{current.title || "Untitled"}</p>
        {current.body
          .split(/\n{2,}/)
          .filter((paragraph) => paragraph.trim())
          .map((paragraph, i) => (
            <p key={i} className={styles.paragraph}>
              {paragraph}
            </p>
          ))}
      </section>

      <div className={styles.posts}>
        <p className={styles.previewLabel}>Posts</p>
        <ul>
          {posts
            .filter((post) => post.status === "Published" || post.id !== current.id)
            .map((post) => (
              <m.li
                key={post.id}
                layout="position"
                className={styles.post}
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={SPRING}
              >
                <span className={styles.postTitle}>{post.title || "Untitled"}</span>
                <span className={styles.postStatus} data-status={post.status}>
                  {post.status}
                </span>
                <button type="button" onClick={() => edit(post)}>
                  Edit<span className="visually-hidden"> {post.title || "Untitled"}</span>
                </button>
              </m.li>
            ))}
        </ul>
        {!posts.some((post) => post.status === "Published") && (
          <p className={styles.none}>Nothing yet. Publish the draft to see it here.</p>
        )}
      </div>
      <p className="visually-hidden" role="status">
        {message}
      </p>
    </div>
  );
}
