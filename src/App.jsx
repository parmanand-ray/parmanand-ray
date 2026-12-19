/**
 * ============================================================
 *  App.jsx — Public portfolio website ka main layout
 * ============================================================
 *  Saare sections yahan order me lagte hain. Kisi section ko hatana ho
 *  to bas uski line comment kar do. Data PortfolioProvider (main.jsx) se aata hai.
 * ============================================================
 */
import Navbar from "@/layout/Navbar";
import { Footer } from "@/layout/Footer";
import Hero from "@/sections/Hero";
import About from "@/sections/About";
import Skills from "@/sections/Skills";
import CodePlayground from "@/sections/CodePlayground";
import Project from "@/sections/Project";
import ProfessionalProjects from "@/sections/ProfessionalProjects";
import GithubActivity from "@/sections/GithubActivity";
import Experience from "@/sections/Experience";
import Education from "@/sections/Education";
import Testimonials from "@/sections/Testimonials";
import Contact from "@/sections/Contact";
import { BackToTop, ScrollProgress } from "@/components/ScrollExtras";
import CommandPalette from "@/components/CommandPalette";
import ChatAssistant from "@/components/chat/ChatAssistant";

function App() {
  return (
    <div className="min-h-screen overflow-x-clip">
      <ScrollProgress /> {/* Upar ki progress line */}
      <Navbar />
      <main>
        <Hero />
        <About />
        <CodePlayground /> {/* Editor + interactive terminal */}
        <Skills />
        <Project />
        <ProfessionalProjects />
        <GithubActivity /> {/* Live GitHub stats, graph, commits */}
        <Experience />
        <Education />
        <Testimonials />
        <Contact />
      </main>
      <Footer />
      <BackToTop /> {/* Neeche right me "upar jao" button */}
      <CommandPalette /> {/* Ctrl+K menu (khud chhupa rehta hai) */}
      <ChatAssistant /> {/* ✨ AI assistant (neeche-right button) */}
    </div>
  );
}

export default App;
