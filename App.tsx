import { DataProvider } from './context/DataContext';
import { StoreProvider } from './context/StoreContext';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { Toast } from './components/Toast';
import { useRoute } from './lib/router';
import { Home } from './pages/Home';
import { Shop } from './pages/Shop';
import { ProductDetail } from './pages/ProductDetail';
import { Cart } from './pages/Cart';
import { Checkout } from './pages/Checkout';
import { Wishlist } from './pages/Wishlist';
import { Orders } from './pages/Orders';
import { Gifts } from './pages/Gifts';
import { Help } from './pages/Help';
import { Admin } from './pages/Admin';

function NotFound() {
  return (
    <div className="container-fluid py-20 text-center">
      <p className="font-title text-[3rem] font-black text-clay-main">404</p>
      <h1 className="fs-heading font-black text-ink-main">الصفحة غير موجودة</h1>
      <p className="mt-2 text-body-muted">تأكد من الرابط أو ابدأ من الصفحة الرئيسية.</p>
      <a href="#/" className="btn btn-primary mt-5">العودة للرئيسية</a>
    </div>
  );
}

function Routes() {
  const route = useRoute();
  const [first] = route.segments;

  switch (first) {
    case undefined:
      return <Home />;
    case 'shop':
      return <Shop />;
    case 'product':
      return <ProductDetail />;
    case 'cart':
      return <Cart />;
    case 'checkout':
      return <Checkout />;
    case 'wishlist':
      return <Wishlist />;
    case 'orders':
      return <Orders />;
    case 'gifts':
      return <Gifts />;
    case 'help':
      return <Help />;
    default:
      return <NotFound />;
  }
}

function Shell() {
  const route = useRoute();
  const isAdmin = route.segments[0] === 'admin-hazem';

  if (isAdmin) {
    return (
      <>
        <Admin />
        <Toast />
      </>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-cream-base">
      <Header />
      <main className="flex-1">
        <Routes />
      </main>
      <Footer />
      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <DataProvider>
      <StoreProvider>
        <Shell />
      </StoreProvider>
    </DataProvider>
  );
}
