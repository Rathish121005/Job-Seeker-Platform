import Navbar from './Navbar';
import Footer from './Footer';
import { PageTransition } from './motion/MotionPrimitives';

/**
 * Shared PageContainer providing consistent Navbar, ambient cream/lavender backdrop,
 * smooth page transition, responsive max-width container, and Footer.
 */
const PageContainer = ({ children, className = '' }) => {
  return (
    <div className="min-h-screen flex flex-col bg-[#FDFBF7] relative overflow-x-hidden">
      {/* Subtle decorative ambient blobs */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-16 -left-32 w-96 h-96 rounded-full bg-[#EDE9FE]/70 blur-3xl -z-0"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-20 -right-32 w-96 h-96 rounded-full bg-[#FFEDD5]/70 blur-3xl -z-0"
      />

      <Navbar />
      <main className="relative z-10 flex-1 w-full section-container py-8 sm:py-10">
        <PageTransition className={className}>{children}</PageTransition>
      </main>
      <Footer />
    </div>
  );
};

export default PageContainer;
