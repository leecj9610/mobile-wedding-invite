export function getOurPhotoUrls(): string[] {
    const modules = import.meta.glob('../src/assets/ourPhoto/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}', {
        eager: true,
        import: 'default',
    }) as Record<string, string>;

    return Object.entries(modules)
        .sort(([pathA], [pathB]) =>
            pathA.localeCompare(pathB, undefined, { numeric: true, sensitivity: 'base' })
        )
        .map(([, url]) => url);
}