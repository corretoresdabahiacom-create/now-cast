/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { LegalFooter } from './components/LegalFooter';
import { CookieNotice } from './components/CookieNotice';

export default function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex-1" />
      <LegalFooter />
      <CookieNotice />
    </div>
  );
}
