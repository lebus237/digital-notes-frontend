import { Button, Group, Paper, Skeleton, Text, Title } from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { getStudentProfile } from "@/shared/api/endpoints";
import { useSession } from "@/shared/auth/use-session";
import type { PublicNote, StudentProfile } from "@/shared/api/types";
import styles from "./library-page.module.scss";

const PUBLIC_URL =
  (import.meta as { env?: Record<string, string> }).env?.VITE_PUBLIC_URL ??
  "http://localhost:3000";

type LibraryTab = "saved" | "history";

export function LibraryPage() {
  const navigate = useNavigate();
  const session = useSession();
  const [tab, setTab] = useState<LibraryTab>("saved");

  useEffect(() => {
    if (session.ready && !session.authenticated) {
      void navigate({ to: "/login", search: { redirect: "/" } as never });
    }
  }, [navigate, session.authenticated, session.ready]);

  // /student/favorites* and /student/history* backend routes do not exist yet,
  // so favorites and history queries stay disabled until those routes ship.
  const profileQuery = useQuery({
    queryKey: ["student-profile"],
    queryFn: () => getStudentProfile(),
    select: (payload) => payload?.data as StudentProfile,
    enabled: session.authenticated,
  });

  const profile = profileQuery.data;
  const favorites: PublicNote[] = [];
  const history: PublicNote[] = [];
  const documents = tab === "saved" ? favorites : history;
  const loading = false;

  // if (!session.ready) {
  //   return <Skeleton height={260} radius="lg" />;
  // }

  // if (!session.authenticated) {
  //   return (
  //     <EmptyCard
  //       title="Sign in first"
  //       text="Your saved documents and reading history are waiting in your library."
  //       action={
  //         <Button component={Link} to="/login" color="brand">
  //           Sign in
  //         </Button>
  //       }
  //     />
  //   );
  // }

  return <>OKAY</>;
}

function NoteCard({
  note,
  variant,
}: Readonly<{
  note: PublicNote;
  variant: LibraryTab;
}>) {
  return (
    <Link
      to="/notes/$noteId"
      params={{ noteId: note.id }}
      className={styles.card}
    >
      <div className={styles.cover}>
        {note.coverUrl ? (
          <img src={note.coverUrl} alt="" loading="lazy" />
        ) : (
          <span>{note.courseCode}</span>
        )}
      </div>
      <div className={styles.cardBody}>
        <div className={styles.cardKicker}>
          <span>{note.courseCode}</span>
          <span className={styles.price}>
            {note.price ? undefined : "Free"}
          </span>
        </div>
        <Text className={styles.cardTitle} lineClamp={2}>
          {note.title}
        </Text>
        <div className={styles.cardMeta}>
          <span>{note.pageCount} pages</span>
          <span>
            {variant === "saved" ? "Saved" : "Read"}
            {" · "}
            {new Date(note.updatedAt).toLocaleDateString("fr-FR", {
              dateStyle: "medium",
            })}
          </span>
        </div>
      </div>
    </Link>
  );
}

function EmptyCard({
  title,
  text,
  action,
}: Readonly<{
  title: string;
  text: string;
  action?: React.ReactNode;
}>) {
  return (
    <Paper className={styles.empty} radius="lg">
      <Text size="lg" fw={700}>
        {title}
      </Text>
      <Text size="sm" c="dimmed" mt={6} lh={1.6}>
        {text}
      </Text>
      <Group mt="lg">{action}</Group>
    </Paper>
  );
}
