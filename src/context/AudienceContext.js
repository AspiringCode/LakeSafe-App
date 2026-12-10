import React, { createContext, useContext, useMemo, useState } from 'react';

const AudienceContext = createContext({ audience: 'Families', setAudience: () => {} });

export function AudienceProvider({ children }) {
  const [audience, setAudience] = useState('Families');
  const value = useMemo(() => ({ audience, setAudience }), [audience]);
  return <AudienceContext.Provider value={value}>{children}</AudienceContext.Provider>;
}

export const useAudience = () => useContext(AudienceContext);
