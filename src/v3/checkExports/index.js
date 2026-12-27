/**
 * Step 5: Verify `raka` exposes an export so it is ready to be imported/consumed.
 */
export function checkExports(knowledge, rakaFile) {
    const exportsInfo = knowledge?.exports;

    if (!exportsInfo || exportsInfo.count === 0) {
        return {
            ok: false,
            ready: false,
            exports: exportsInfo ?? null,
            error: `No export found in raka: ${rakaFile}.`
        };
    }

    return {
        ok: true,
        ready: true,
        exports: exportsInfo
    };
}
