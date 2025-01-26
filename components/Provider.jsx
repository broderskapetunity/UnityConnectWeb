'use client'; // Denne må være en klientkomponent

import React from 'react';
import { SessionProvider } from 'next-auth/react'; // Importere SessionProvider

const Provider = ({ children }) => {
  return (
    <SessionProvider>
      {children}
    </SessionProvider>
  );
};

export default Provider;
