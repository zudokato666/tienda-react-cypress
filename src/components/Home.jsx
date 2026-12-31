import { useProductsContext } from '../context/ProductsContext';
import Hero from './Hero/Hero';
import About from './About/About';
import CategoryGrid from './Categories/CategoryGrid';
import Location from './Location/Location';
import Footer from './Footer/Footer';

export default function Home() {
  const { products } = useProductsContext();

  return (
    <>
      <Hero total={products.length} />
      <CategoryGrid products={products} />
      <About />
      <Location />
      <Footer />
    </>
  );
}
