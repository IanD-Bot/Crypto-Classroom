import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { HowEncryptionWorks } from './pages/HowEncryptionWorks';
import { TypesAndUses } from './pages/TypesAndUses';
import { PublicAndPrivateKeys } from './pages/PublicAndPrivateKeys';
import { RsaKeySizes } from './pages/RsaKeySizes';
import { Certificates } from './pages/Certificates';
import { TlsHistory } from './pages/TlsHistory';
import { PostQuantum } from './pages/PostQuantum';
import { MlDsa } from './pages/MlDsa';
import { NotFound } from './pages/NotFound';
import { StubPage } from './pages/StubPage';
import { SITE_ROUTES } from './routes';

// The style gallery is for tests and development only. `import.meta.env.MODE`
// is replaced at build time, so the production bundle does not contain it.
const showGallery = import.meta.env.MODE !== 'production';
const StyleGallery = showGallery
  ? lazy(() => import('./pages/StyleGallery').then((m) => ({ default: m.StyleGallery })))
  : null;

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="/how-encryption-works" element={<HowEncryptionWorks />} />
        <Route path="/types-and-uses" element={<TypesAndUses />} />
        <Route path="/public-and-private-keys" element={<PublicAndPrivateKeys />} />
        <Route path="/rsa-key-sizes" element={<RsaKeySizes />} />
        <Route path="/certificates" element={<Certificates />} />
        <Route path="/tls" element={<TlsHistory />} />
        <Route path="/post-quantum" element={<PostQuantum />} />
        <Route path="/ml-dsa" element={<MlDsa />} />
        {SITE_ROUTES.filter(
          (route) =>
            route.path !== '/' &&
            route.path !== '/how-encryption-works' &&
            route.path !== '/types-and-uses' &&
            route.path !== '/public-and-private-keys' &&
            route.path !== '/rsa-key-sizes' &&
            route.path !== '/certificates' &&
            route.path !== '/tls' &&
            route.path !== '/post-quantum' &&
            route.path !== '/ml-dsa',
        ).map((route) => (
          <Route key={route.path} path={route.path} element={<StubPage route={route} />} />
        ))}
        {StyleGallery ? (
          <Route
            path="/_gallery"
            element={
              <Suspense fallback={null}>
                <StyleGallery />
              </Suspense>
            }
          />
        ) : null}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
