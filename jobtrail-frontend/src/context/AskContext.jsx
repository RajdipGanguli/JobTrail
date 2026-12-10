import { useCallback, useState } from "react";
import { AskContext } from "./askContextValue";

export function AskProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  const [pillHandlesAsk, setPillHandlesAsk] = useState(false);

  const openAsk = useCallback(() => setIsOpen(true), []);
  const closeAsk = useCallback(() => setIsOpen(false), []);
  const toggleAsk = useCallback(() => setIsOpen((prev) => !prev), []);

  return (
    <AskContext.Provider
      value={{
        isOpen,
        openAsk,
        closeAsk,
        toggleAsk,
        pillHandlesAsk,
        setPillHandlesAsk,
      }}
    >
      {children}
    </AskContext.Provider>
  );
}
