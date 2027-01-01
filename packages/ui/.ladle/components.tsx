import { useEffect } from 'react';
import type { GlobalProvider } from '@ladle/react';
import '../src/styles/styles.css';
import './workbench.css';

export const Provider: GlobalProvider = ({ children }) => {
  useEffect(() => {
    const root = document.documentElement;
    const previousStyle = root.dataset.componentStyle;
    root.dataset.componentStyle = 'glass';

    return () => {
      if (previousStyle === undefined) {
        delete root.dataset.componentStyle;
      } else {
        root.dataset.componentStyle = previousStyle;
      }
    };
  }, []);

  return <div className="bb-workbench-canvas">{children}</div>;
};
