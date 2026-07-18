import Head from "next/head";
import { useSession } from "../lib/useSession";
import AuthForm from "../components/AuthForm";
import NotesBoard from "../components/NotesBoard";

export default function Home() {
  const { session, loading } = useSession();

  return (
    <>
      <Head>
        <title>Catatan — Notes App</title>
        <meta name="description" content="Notes app sederhana dengan Supabase Auth & Postgres RLS" />
      </Head>
      <div className="page">
        {loading ? (
          <p className="muted center">Memuat...</p>
        ) : session ? (
          <NotesBoard session={session} />
        ) : (
          <AuthForm />
        )}
      </div>
    </>
  );
}
