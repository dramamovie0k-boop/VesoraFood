import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  const location = useLocation();
  useEffect(() => { console.error("404:", location.pathname); }, [location.pathname]);
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 flex items-center justify-center bg-muted px-4 py-16">
        <div className="text-center">
          <h1 className="mb-4 text-4xl font-bold">404</h1>
          <p className="mb-6 text-xl text-muted-foreground">দুঃখিত! আপনি যে পেজটি খুঁজছেন তা পাওয়া যায়নি।</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button asChild><Link to="/">হোমপেজে যান</Link></Button>
            <Button asChild variant="outline"><Link to="/products">সব পণ্য দেখুন</Link></Button>
            <Button asChild variant="outline"><Link to="/page/contact">যোগাযোগ</Link></Button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};
export default NotFound;
