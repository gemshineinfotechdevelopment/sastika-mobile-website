import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import App from './App';
import { StoreProvider } from './store';
import GlobalStyles from './components/GlobalStyles';
import { FlyToCartProvider } from './components/FlyToCart';

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <MotionConfig reducedMotion="user">
      <GlobalStyles />
      <StoreProvider>
        <FlyToCartProvider>
          <HashRouter>
            <App />
          </HashRouter>
        </FlyToCartProvider>
      </StoreProvider>
    </MotionConfig>
  </React.StrictMode>,
);
