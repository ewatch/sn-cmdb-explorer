// handles importing scss as modules
declare module '*.scss' {
    const content: string
    export default content
}

// Extend Window interface to include g_ck property
declare global {
    interface Window {
        g_ck: string
    }
}

export {};
