import Navbar from './Navbar';
import Footer from './Footer';

/**
 * Shared PageContainer providing consistent Navbar, responsive max-width container,
 * #F8FAFC background, and Footer across all platform pages.
 */
const PageContainer = ({ children, className = '' }) => {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />
      <main className={`flex-1 w-full section-container py-8 sm:py-10 ${className}`}>
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default PageContainer;
