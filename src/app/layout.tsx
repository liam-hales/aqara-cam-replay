import './globals.css';

import { FunctionComponent, ReactElement, ReactNode } from 'react';
import { ThemeProvider } from '../providers';
import { newsreader, jetbrainsMono } from '../fonts';
import { BaseProps } from '../types';
import { viewport, metadata } from './metadata';

/**
 * The `AppLayout` component props
 */
interface Props extends BaseProps {
  children: ReactNode;
}

/**
 * The top level component for the app, used to define the HTML document
 * structure, initialise React context providers and render the page content
 *
 * @param props The component props
 * @returns The `AppLayout` component
 */
const AppLayout: FunctionComponent<Props> = ({ children }): ReactElement<Props> => {
  return (
    <html
      lang="en"
      suppressHydrationWarning={true}
      className={`h-full ${newsreader.variable} ${jetbrainsMono.variable} overscroll-none`}
    >
      <body className="h-full bg-base">
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
};

export default AppLayout;
export {
  viewport,
  metadata,
};
