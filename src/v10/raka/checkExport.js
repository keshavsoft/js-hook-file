export function checkExport(knowledge, rakaFile) {
    const exportsInfo = knowledge?.exports ?? null;
    if (!exportsInfo || exportsInfo.count === 0) {
        return { ok: false, ready: false, exports: exportsInfo, error: `No export found in raka: ${rakaFile}.` };
    }
    return { ok: true, ready: true, exports: exportsInfo };
}
