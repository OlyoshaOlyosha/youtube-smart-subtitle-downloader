// Shared mutable state. Modules import this object instead of talking to each
// other, which keeps the import graph acyclic.
export const state = {
    nativeCaptions: [],
    votCaptions: [],
    uiContainer: null
};
