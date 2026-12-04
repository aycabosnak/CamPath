/**
 * Teacher Layout — same Navbar/Footer as the learner pages. Access is
 * checked per page by <TeacherGate> (client-side session) and, for real,
 * by the API on every request.
 */
import { Navbar } from "@/components/nav/Navbar";
import { Footer } from "@/components/nav/Footer";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      {children}
      <Footer />
    </>
  );
}
