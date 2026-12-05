import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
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
import { Practices } from './pages/Practices';
import { Demos } from './pages/Demos';
import { About } from './pages/About';

// The style gallery is for tests and development only. `import.meta.env.MODE`
// is replaced at build time, so the production bundle does not contain it.
const showGallery = import.meta.env.MODE !== 'production';
const StyleGallery = showGallery
  ? lazy(() => import('./pages/StyleGallery').then((m) => ({ default: m.StyleGallery })))
  : null;

/**
 * GitHub Pages serves each page from a directory, so a reader can land on /tls/ as well as
 * /tls. The nav and the routes use the form without the slash, so send the slash form there.
 */
function RemoveTrailingSlash() {
  const { pathname, search, hash } = useLocation();
  if (pathname.length > 1 && pathname.endsWith('/')) {
    return <Navigate to={{ pathname: pathname.replace(/\/+$/, ''), search, hash }} replace />;
  }
  return null;
}

export function App() {
  return (
    <>
      <RemoveTrailingSlash />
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
          <Route path="/practices" element={<Practices />} />
          <Route path="/demos" element={<Demos />} />
          <Route path="/about" element={<About />} />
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
    </>
  );
}
